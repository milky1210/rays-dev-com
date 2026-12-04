const LIVE_DATA = 'https://raw.githubusercontent.com/milky1210/rays-dev-com/video-feed/videos.json';

export async function videoResponse(request, env, upstream = fetch) {
  try {
    const response = await upstream(LIVE_DATA, {cf:{cacheTtl:300,cacheEverything:true},signal:AbortSignal.timeout(8000)});
    if(!response.ok)throw new Error('Live feed unavailable');
    const data=await response.json();
    if(data.channelId!=='UCzcwklkG8Gjdew3mDjttRcA' || !Array.isArray(data.videos) || !data.videos.length)throw new Error('Invalid live feed');
    return Response.json({...data,source:'live'},{headers:{'Cache-Control':'public, max-age=300','X-Content-Type-Options':'nosniff'}});
  } catch {
    const fallback=await env.ASSETS.fetch(new Request(new URL('/data/videos.json',request.url)));
    if(!fallback.ok)return Response.json({error:'動画を読み込めませんでした。YouTubeチャンネルからご覧ください。'},{status:503});
    return Response.json({...await fallback.json(),source:'snapshot'},{headers:{'Cache-Control':'public, max-age=60','X-Content-Type-Options':'nosniff'}});
  }
}

export default {
  async fetch(request,env) {
    const url=new URL(request.url);
    if(url.pathname==='/api/videos') {
      if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
      const response=await videoResponse(request,env);
      return request.method==='HEAD'?new Response(null,{status:response.status,headers:response.headers}):response;
    }
    return env.ASSETS.fetch(request);
  },
};
