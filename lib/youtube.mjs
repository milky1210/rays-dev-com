export const CHANNEL_ID = 'UCzcwklkG8Gjdew3mDjttRcA';
export const CHANNEL_URL = 'https://www.youtube.com/@rays-develop';
export const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;

function decodeXml(value) {
  return value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&#(x[0-9a-f]+|\d+);/gi, (_, code) => String.fromCodePoint(code[0].toLowerCase() === 'x' ? parseInt(code.slice(1), 16) : Number(code))).replace(/&(amp|lt|gt|quot|apos);/g, (_, key) => ({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"})[key]);
}

export function parseVideoFeed(xml) {
  const channel = xml.match(/<yt:channelId>([^<]+)<\/yt:channelId>/)?.[1];
  if (channel !== CHANNEL_ID && channel !== CHANNEL_ID.slice(2)) throw new Error('Unexpected YouTube channel');
  const videos = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].flatMap(([, entry]) => {
    const id = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1];
    if (entry.match(/<yt:channelId>([^<]+)<\/yt:channelId>/)?.[1] !== CHANNEL_ID) return [];
    const title = entry.match(/<title>([\s\S]*?)<\/title>/)?.[1];
    const publishedAt = entry.match(/<published>([^<]+)<\/published>/)?.[1];
    const views = entry.match(/<media:statistics\b[^>]*\bviews="(\d+)"/)?.[1];
    if (!/^[\w-]{11}$/.test(id ?? '') || !title || !Number.isFinite(Date.parse(publishedAt))) return [];
    return [{ id, title: decodeXml(title), publishedAt, views: views === undefined ? null : Number(views), thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, url: `https://www.youtube.com/watch?v=${id}` }];
  });
  if (!videos.length) throw new Error('YouTube feed contains no videos');
  return [...new Map(videos.map(v => [v.id, v])).values()].sort((a,b) => Date.parse(b.publishedAt)-Date.parse(a.publishedAt));
}

export function makeVideoSnapshot(videos, history = [], now = new Date()) {
  const timestamp = now.toISOString();
  const earlier = history.filter(point => now.getTime()-Date.parse(point.at) >= 22*3600000 && now.getTime()-Date.parse(point.at) <= 30*3600000).sort((a,b)=>Math.abs(now.getTime()-Date.parse(a.at)-86400000)-Math.abs(now.getTime()-Date.parse(b.at)-86400000))[0];
  return {
    channelId: CHANNEL_ID, channelUrl: CHANNEL_URL, updatedAt: timestamp,
    videos: videos.map(video => ({...video, growth: earlier && Number.isFinite(video.views) && Number.isFinite(earlier.views[video.id]) ? Math.max(0, video.views-earlier.views[video.id]) : null})),
  };
}

export function updateHistory(videos, history = [], now = new Date()) {
  return [...history.filter(point => now.getTime()-Date.parse(point.at) < 3*86400000), {at:now.toISOString(),views:Object.fromEntries(videos.filter(v=>Number.isFinite(v.views)).map(v=>[v.id,v.views]))}];
}
