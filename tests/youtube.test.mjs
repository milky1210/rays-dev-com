import test from 'node:test';
import assert from 'node:assert/strict';
import {CHANNEL_ID,parseVideoFeed,makeVideoSnapshot,updateHistory} from '../lib/youtube.mjs';
import worker,{videoResponse} from '../worker/index.mjs';

const entry=(id,title,date,views)=>`<entry><yt:channelId>${CHANNEL_ID}</yt:channelId><yt:videoId>${id}</yt:videoId><title>${title}</title><published>${date}</published><media:statistics views="${views}"/></entry>`;
const xml=`<feed><yt:channelId>${CHANNEL_ID.slice(2)}</yt:channelId>${entry('IlYmzjjV7dc','New &amp; curious','2026-11-26T10:00:00Z',1000)}${entry('UtomkX6uAAg','Older','2026-10-22T10:00:00Z',2000)}</feed>`;

test('parses public YouTube metadata without a key, verifies channel, and preserves views',()=>{
  const videos=parseVideoFeed(xml);
  assert.equal(videos.length,2);assert.equal(videos[0].title,'New & curious');assert.equal(videos[0].views,1000);
  assert.equal(videos[0].url,'https://www.youtube.com/watch?v=IlYmzjjV7dc');
  assert.throws(()=>parseVideoFeed(xml.replaceAll(CHANNEL_ID,'UC-other-channel').replace(CHANNEL_ID.slice(2),'other-channel')));
  assert.throws(()=>parseVideoFeed(`<feed><yt:channelId>${CHANNEL_ID}</yt:channelId></feed>`));
});

test('growth uses a roughly 24h sample, does not pretend a first observation is growth, and retains 3d of history',()=>{
  const videos=parseVideoFeed(xml),now=new Date('2026-11-30T12:00:00Z');
  const history=[{at:'2026-11-29T12:00:00Z',views:{IlYmzjjV7dc:800,UtomkX6uAAg:2100}}];
  const snapshot=makeVideoSnapshot(videos,history,now);
  assert.equal(snapshot.videos[0].growth,200);assert.equal(snapshot.videos[1].growth,0);
  assert.equal(makeVideoSnapshot(videos,[],now).videos[0].growth,null);
  assert.equal(updateHistory(videos,[{at:'2026-11-20T12:00:00Z',views:{}}],now).length,1);
});

test('production API serves live data and falls back to packaged data on upstream failure',async()=>{
  const snapshot=makeVideoSnapshot(parseVideoFeed(xml));
  const request=new Request('https://rays-dev.com/api/videos');
  const env={ASSETS:{fetch:async request=>{assert.equal(new URL(request.url).pathname,'/data/videos.json');return Response.json(snapshot);}}};
  const live=await videoResponse(request,env,async()=>Response.json(snapshot));
  assert.equal((await live.json()).source,'live');
  const fallback=await videoResponse(request,env,async()=>new Response('',{status:500}));
  assert.equal((await fallback.json()).source,'snapshot');
  const invalid=await videoResponse(request,env,async()=>Response.json({channelId:'other',videos:[]}));
  assert.equal((await invalid.json()).source,'snapshot');
  assert.equal((await worker.fetch(new Request(request.url,{method:'POST'}),env)).status,405);
});
