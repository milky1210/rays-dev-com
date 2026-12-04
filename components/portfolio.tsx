'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Code2, Film, Play } from 'lucide-react';
import { apps, categories } from '../lib/portfolio-data';

type VideoItem={id:string;title:string;publishedAt:string;views:number|null;growth:number|null;thumbnail:string;url:string};
type VideoFeed={channelId:string;channelUrl:string;updatedAt:string;videos:VideoItem[]};
type Chapter={slug:string;number:number;title:string;excerpt:string;characters:number};
const icons=[Film,Code2,BookOpen];
const dateFormat=new Intl.DateTimeFormat('ja-JP',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Asia/Tokyo'});
const numberFormat=new Intl.NumberFormat('ja-JP');
const ordered=(videos:VideoItem[],order:string)=>[...videos].sort((a,b)=>order==='popular'?(b.views??-1)-(a.views??-1):order==='growth'?(b.growth??-1)-(a.growth??-1):Date.parse(b.publishedAt)-Date.parse(a.publishedAt));

function Brand() {
  return <a className="brand" href="/" aria-label="RAYS ホーム"><img src="/assets/rays-avatar-v2.png" alt="" width="44" height="44" /><span>RAYS<small>CREATIVE PORTFOLIO</small></span></a>;
}

function VideoMeta({video}:{video:VideoItem}) {
  return <div className="video-meta"><time dateTime={video.publishedAt}>{dateFormat.format(new Date(video.publishedAt))}</time>{video.views!==null?<span>{numberFormat.format(video.views)} 回視聴</span>:null}</div>;
}

function Videos({feed}:{feed:VideoFeed}) {
  const [order,setOrder]=useState('latest');
  const hasGrowth=feed.videos.some(v=>v.growth!==null && v.growth>0);
  const featured=ordered(feed.videos,hasGrowth?'growth':'popular')[0];
  const videos=ordered(feed.videos,order);
  return <div className="work-content" id="works-videos">
    <div className="section-heading"><div><p className="eyebrow">WATCH & THINK</p><h2>見たあと、世界が少し違って見える。</h2></div><a className="text-link" href={feed.channelUrl} target="_blank" rel="noreferrer">YouTubeチャンネル <ArrowUpRight size={16}/></a></div>
    {featured?<a className="featured-video" href={featured.url} target="_blank" rel="noreferrer">
      <div className="featured-image"><img src={featured.thumbnail} alt="" width="480" height="360"/><span className="play-round"><Play size={24} fill="currentColor" /></span></div>
      <div className="featured-copy"><p className="eyebrow"><span className="status-dot"/> PICK UP / {hasGrowth?'最近、伸びている一本':'よく見られている一本'}</p><h3>{featured.title}</h3><VideoMeta video={featured}/><span className="text-link">動画を見る <ArrowUpRight size={18}/></span></div>
    </a>:null}
    <div className="collection-heading"><h3>動画一覧 <span>{feed.videos.length}</span></h3><div className="sort-controls" role="group" aria-label="動画の並び順">{[{id:'latest',label:'新しい順'},{id:'popular',label:'人気順'},...(hasGrowth?[{id:'growth',label:'最近の伸び'}]:[])].map(item=><button key={item.id} type="button" aria-pressed={order===item.id} onClick={()=>setOrder(item.id)}>{item.label}</button>)}</div></div>
    <div className="video-grid">{videos.map(video=><a className="video-card" key={video.id} href={video.url} target="_blank" rel="noreferrer"><div className="video-image"><img src={video.thumbnail} alt="" width="480" height="360" loading="lazy"/><span className="video-play"><Play size={15} fill="currentColor"/></span>{order==='growth' && video.growth!==null?<span className="growth-badge">+{numberFormat.format(video.growth)} / 約24時間</span>:null}</div><VideoMeta video={video}/><h3>{video.title}</h3></a>)}</div>
    <div className="collection-footer"><p>気になった一本から、どうぞ。{Number.isFinite(Date.parse(feed.updatedAt))?<small className="feed-updated">動画情報更新 {dateFormat.format(new Date(feed.updatedAt))}</small>:null}</p><a href={feed.channelUrl} target="_blank" rel="noreferrer" className="outline-button"><Film size={17}/> チャンネルでもっと見る <ArrowUpRight size={16}/></a></div>
  </div>;
}

function Apps() {
  return <div className="work-content" id="works-apps"><div className="section-heading"><div><p className="eyebrow">BUILT TO BE PLAYED</p><h2>触ってわかる。遊んでひらめく。</h2></div><span className="section-note">ブラウザですぐに遊べます。</span></div><div className="app-grid">{apps.map((app,index)=><a className={`app-card app-${app.id}`} href={app.href} key={app.id} target={app.href.startsWith('https:')?'_blank':undefined} rel={app.href.startsWith('https:')?'noreferrer':undefined}><div className="app-image"><img src={app.image} alt={app.imageAlt} width="960" height="600" loading="lazy"/></div><div className="app-copy"><p className="card-kicker">{String(index+1).padStart(2,'0')} / {app.label}</p><div className="app-title"><h3>{app.title}</h3><span className="round-arrow"><ArrowUpRight size={20}/></span></div><p>{app.description}</p><div className="tags">{app.tags.map(tag=><span key={tag}>{tag}</span>)}</div></div></a>)}</div></div>;
}

function Novels({chapters}:{chapters:Chapter[]}) {
  return <div className="work-content" id="works-novels"><div className="section-heading"><div><p className="eyebrow">BETWEEN THE LINES</p><h2>選ぶたび、物語が動く。</h2></div><span className="section-note">{chapters.length}章を公開中</span></div><div className="novel-feature"><div className="novel-cover"><img src="/assets/portal/novel-key.webp" alt="施設の参加者、81番と38番のキービジュアル" width="1536" height="1024" loading="lazy"/><span>RAYS / ORIGINAL FICTION</span></div><div className="novel-intro"><p className="eyebrow">連載小説 / 心理・ゲーム</p><h3>200ポイントで退所。<br/>0ポイントでも、退所。</h3><p>番号で呼ばれる参加者たち。名前も出口も見えない施設で、選択と駆け引きが始まる。</p><a className="solid-button" href={`/novels/${chapters[0].slug}/`}>第一章から読む <ArrowUpRight size={17}/></a></div></div><div className="collection-heading"><h3>目次 <span>{chapters.length} CHAPTERS</span></h3></div><div className="chapter-list">{chapters.map(chapter=><a className="chapter-card" key={chapter.slug} href={`/novels/${chapter.slug}/`}><span className="chapter-number">{String(chapter.number).padStart(2,'0')}</span><div><h3>{chapter.title}</h3><p>{chapter.excerpt}</p><small>約{Math.max(1,Math.ceil(chapter.characters/600))}分で読めます</small></div><ArrowUpRight size={20}/></a>)}</div></div>;
}

export default function Portfolio({initialVideos,chapters}:{initialVideos:VideoFeed;chapters:Chapter[]}) {
  const [active,setActive]=useState(0);
  const [feed,setFeed]=useState(initialVideos);
  const [height,setHeight]=useState<number>();
  const scroller=useRef<HTMLDivElement>(null);
  const panels=useRef<(HTMLElement|null)[]>([]);
  const tabs=useRef<(HTMLButtonElement|null)[]>([]);
  const activeRef=useRef(0);

  useEffect(()=>{
    const controller=new AbortController();
    fetch('/api/videos',{signal:controller.signal}).then(r=>{if(!r.ok)throw new Error('Feed unavailable');return r.json();}).then(data=>{if(data.channelId===initialVideos.channelId && Array.isArray(data.videos) && data.videos.length && data.videos.every((v:VideoItem)=>/^[\w-]{11}$/.test(v.id)&&typeof v.title==='string'&&Number.isFinite(Date.parse(v.publishedAt))&&v.url===`https://www.youtube.com/watch?v=${v.id}`&&v.thumbnail===`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`))setFeed(data);}).catch(()=>{/* Keep the verified snapshot when the live feed is unavailable. */});
    return ()=>controller.abort();
  },[initialVideos.channelId]);

  useEffect(()=>{
    const indexFromHash=()=>categories.findIndex(c=>`#${c.id}`===window.location.hash);
    const sync=()=>{const index=indexFromHash();if(index>=0){activeRef.current=index;setActive(index);scroller.current?.scrollTo({left:index*scroller.current.clientWidth,behavior:'instant'});}};
    sync();window.addEventListener('hashchange',sync);
    const observer=new ResizeObserver(()=>{const container=scroller.current;if(container)container.scrollTo({left:activeRef.current*container.clientWidth,behavior:'instant'});});
    if(scroller.current)observer.observe(scroller.current);
    return ()=>{observer.disconnect();window.removeEventListener('hashchange',sync);};
  },[]);

  useEffect(()=>{
    activeRef.current=active;
    const panel=panels.current[active];
    if(!panel)return;
    const measure=()=>setHeight(panel.getBoundingClientRect().height);
    measure();const observer=new ResizeObserver(measure);observer.observe(panel);
    return ()=>observer.disconnect();
  },[active]);

  function selectCategory(index:number,focus=false) {
    const container=scroller.current;if(!container)return;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    container.scrollTo({left:index*container.clientWidth,behavior:reduced?'instant':'smooth'});
    if(focus)tabs.current[index]?.focus();
    window.scrollTo({top:0,behavior:reduced?'instant':'smooth'});
  }

  function onScroll() {
    const container=scroller.current;if(!container)return;
    const index=Math.max(0,Math.min(2,Math.round(container.scrollLeft/container.clientWidth)));
    if(index!==activeRef.current){activeRef.current=index;setActive(index);}
    const hash=`#${categories[index].id}`;
    if(window.location.hash!==hash)window.history.replaceState(null,'',hash);
  }

  return <div className={`portfolio category-${categories[active].id}`}>
    <a className="skip-link" href={`#works-${categories[active].id}`}>作品一覧へ</a>
    <header className="portal-header"><Brand/><nav className="category-tabs" role="tablist" aria-label="作品のカテゴリ">{categories.map((category,index)=>{const Icon=icons[index];return <button ref={el=>{tabs.current[index]=el;}} key={category.id} id={`tab-${category.id}`} role="tab" type="button" aria-selected={active===index} aria-controls={`panel-${category.id}`} tabIndex={active===index?0:-1} onClick={()=>selectCategory(index)} onKeyDown={event=>{const next=event.key==='ArrowRight'?(active+1)%3:event.key==='ArrowLeft'?(active+2)%3:event.key==='Home'?0:event.key==='End'?2:-1;if(next>=0){event.preventDefault();selectCategory(next,true);}}}><Icon size={16}/><span>{category.label}</span></button>;})}</nav><a className="header-github" href="https://github.com/milky1210" target="_blank" rel="noreferrer" aria-label="RAYSのGitHub"><Code2 size={20}/></a></header>
    <main><div className="portfolio-track" ref={scroller} onScroll={onScroll} style={height?{height}:undefined} aria-label="左右にスワイプしてカテゴリを切り替え">{categories.map((category,index)=><section ref={el=>{panels.current[index]=el;}} className={`portfolio-panel panel-${category.id}`} key={category.id} id={`panel-${category.id}`} role="tabpanel" aria-labelledby={`tab-${category.id}`} aria-hidden={active!==index} inert={active!==index}>
      <div className="portal-hero"><div className="hero-copy"><p className="eyebrow">{category.eyebrow}</p><h1>{category.title[0]}<br/><em>{category.title[1]}</em></h1><p className="hero-description">{category.description}</p><a className="solid-button" href={`#works-${category.id}`}>{category.label==='動画'?'動画を見る':category.label==='アプリ'?'作品で遊ぶ':'物語を読む'} <ArrowDown size={16}/></a></div><div className="hero-art"><span className="hero-disc"/><span className="hero-art-label">{category.english}</span><img src={category.mascot} alt={category.alt} width="1280" height="1280" fetchPriority={index===0?'high':'auto'}/><small><span className="status-dot"/>{category.caption}</small></div><div className="hero-bottom"><span>つくることを、もっと自由に。</span><span className="swipe-hint"><ArrowLeft size={14}/> SWIPE TO EXPLORE <ArrowRight size={14}/></span></div></div>
      {category.id==='videos'?<Videos feed={feed}/>:category.id==='apps'?<Apps/>:<Novels chapters={chapters}/>}
    </section>)}</div></main>
    <div className="category-stepper"><button type="button" disabled={active===0} onClick={()=>selectCategory(active-1)} aria-label="前のカテゴリ"><ArrowLeft size={20}/></button><span>{String(active+1).padStart(2,'0')} <i>/ 03</i></span><button type="button" disabled={active===2} onClick={()=>selectCategory(active+1)} aria-label="次のカテゴリ"><ArrowRight size={20}/></button></div>
    <footer className="portal-footer"><div><Brand/><p>動画も、アプリも、物語も。<br/>好奇心から、つくっています。</p></div><div className="footer-links"><a href="https://www.youtube.com/@rays-develop" target="_blank" rel="noreferrer">YOUTUBE <ArrowUpRight size={13}/></a><a href="https://github.com/milky1210" target="_blank" rel="noreferrer">GITHUB <ArrowUpRight size={13}/></a><span>© {new Date().getFullYear()} RAYS</span></div></footer>
  </div>;
}
