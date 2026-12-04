import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { FEED_URL, parseVideoFeed, makeVideoSnapshot, updateHistory } from '../lib/youtube.mjs';

const publish = process.argv.includes('--publish');
const repository = process.env.GITHUB_REPOSITORY || 'milky1210/rays-dev-com';
const branch = 'video-feed';
const raw = `https://raw.githubusercontent.com/${repository}/${branch}`;
const localFeed = process.argv.find(arg=>arg.startsWith('--feed='))?.slice(7);
const xml = localFeed ? await readFile(localFeed,'utf8') : await fetch(FEED_URL,{signal:AbortSignal.timeout(25000)}).then(r=>{if(!r.ok)throw new Error(`YouTube feed: ${r.status}`);return r.text();});
const videos = parseVideoFeed(xml);
let history = [];
if (publish) {
  const previous = await fetch(`${raw}/history.json`,{signal:AbortSignal.timeout(15000)});
  if (previous.ok) { history = await previous.json(); if(!Array.isArray(history))throw new Error('Invalid video history'); }
  else if (previous.status !== 404) throw new Error(`History unavailable: ${previous.status}`);
}
const snapshot = makeVideoSnapshot(videos, history);
if (!publish) {
  await mkdir(new URL('../public/data/',import.meta.url),{recursive:true});
  await writeFile(new URL('../public/data/videos.json',import.meta.url),JSON.stringify(snapshot,null,2)+'\n');
  console.log(`Saved ${videos.length} YouTube videos.`);
} else {
  if(!process.env.GITHUB_TOKEN)throw new Error('GITHUB_TOKEN is required to publish video data');
  async function api(path, method='GET', body) {
    const response=await fetch(`https://api.github.com/repos/${repository}/${path}`,{method,headers:{Authorization:`Bearer ${process.env.GITHUB_TOKEN}`,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(25000)});
    if(response.status===404 && path.startsWith('git/ref/'))return null;
    if(!response.ok)throw new Error(`GitHub ${method} ${path}: ${response.status}`);
    return response.json();
  }
  const ref=await api(`git/ref/heads/${branch}`);
  const tree=await api('git/trees','POST',{tree:[{path:'videos.json',mode:'100644',type:'blob',content:JSON.stringify(snapshot,null,2)+'\n'},{path:'history.json',mode:'100644',type:'blob',content:JSON.stringify(updateHistory(videos,history),null,2)+'\n'}]});
  const commit=await api('git/commits','POST',{message:`Refresh YouTube videos (${snapshot.updatedAt})`,tree:tree.sha,parents:ref?[ref.object.sha]:[]});
  if(ref)await api(`git/refs/heads/${branch}`,'PATCH',{sha:commit.sha,force:false});
  else await api('git/refs','POST',{ref:`refs/heads/${branch}`,sha:commit.sha});
  console.log(`Published ${videos.length} videos to ${branch}: ${commit.sha}`);
}
