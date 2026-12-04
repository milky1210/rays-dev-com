import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {act} from 'react';
import {createRoot} from 'react-dom/client';
import Portfolio from '../components/portfolio';

const initial={channelId:'UCzcwklkG8Gjdew3mDjttRcA',channelUrl:'https://www.youtube.com/@rays-develop',updatedAt:'2026-11-30T00:00:00Z',videos:[
  {id:'IlYmzjjV7dc',title:'新しい動画',publishedAt:'2026-11-26T10:00:00Z',views:100,growth:null,thumbnail:'https://i.ytimg.com/vi/IlYmzjjV7dc/hqdefault.jpg',url:'https://www.youtube.com/watch?v=IlYmzjjV7dc'},
  {id:'UtomkX6uAAg',title:'人気の動画',publishedAt:'2026-10-22T10:00:00Z',views:200,growth:null,thumbnail:'https://i.ytimg.com/vi/UtomkX6uAAg/hqdefault.jpg',url:'https://www.youtube.com/watch?v=UtomkX6uAAg'},
]};
const chapters=[{slug:'chapter_01',number:1,title:'第一章　緑のボタン',excerpt:'目を開けると、すぐ上に白い板があった。',characters:3000}];

test('portfolio story: live feed → sort → tabs and horizontal swipe → matching mascot and chapter link',async()=>{
  const dom=new JSDOM('<div id="root"></div>',{url:'https://rays-dev.com/'});
  for(const key of ['window','document','HTMLElement','Element','Event','KeyboardEvent'])Object.defineProperty(globalThis,key,{value:dom.window[key],configurable:true,writable:true});
  globalThis.IS_REACT_ACT_ENVIRONMENT=true;
  globalThis.ResizeObserver=class{observe(){}disconnect(){}};
  dom.window.matchMedia=()=>({matches:true} as MediaQueryList);
  dom.window.scrollTo=()=>{};
  Object.defineProperty(dom.window.HTMLElement.prototype,'clientWidth',{get:()=>900});
  dom.window.HTMLElement.prototype.scrollTo=function(options:ScrollToOptions){this.scrollLeft=options.left??0;this.dispatchEvent(new dom.window.Event('scroll'));};
  const live={...initial,videos:initial.videos.map((v,i)=>({...v,title:i===0?'自動更新された最新動画':v.title}))};
  globalThis.fetch=async()=>Response.json(live);
  const root=createRoot(dom.window.document.getElementById('root')!);
  await act(async()=>{root.render(<Portfolio initialVideos={initial} chapters={chapters}/>);});
  const doc=dom.window.document;
  assert.equal(doc.querySelector('#tab-videos')?.getAttribute('aria-selected'),'true');
  assert.ok(doc.querySelector('#panel-videos')?.textContent?.includes('自動更新された最新動画'));
  await act(async()=>{[...doc.querySelectorAll('.sort-controls button')].find(button=>button.textContent==='人気順')?.dispatchEvent(new dom.window.MouseEvent('click',{bubbles:true}));});
  assert.equal(doc.querySelector('.video-grid h3')?.textContent,'人気の動画');
  await act(async()=>{doc.querySelector('#tab-apps')?.dispatchEvent(new dom.window.MouseEvent('click',{bubbles:true}));});
  assert.equal(doc.querySelector('#tab-apps')?.getAttribute('aria-selected'),'true');
  assert.equal(doc.querySelector('#panel-apps')?.getAttribute('aria-hidden'),'false');
  assert.ok(doc.querySelector('#panel-apps .hero-art img')?.getAttribute('src')?.includes('rays-developer'));
  assert.equal(doc.querySelector('.app-fourier')?.getAttribute('href'),'https://fourier.rays-dev.com/');
  await act(async()=>{const track=doc.querySelector('.portfolio-track') as HTMLElement;track.scrollLeft=1800;track.dispatchEvent(new dom.window.Event('scroll'));});
  assert.equal(doc.querySelector('#tab-novels')?.getAttribute('aria-selected'),'true');
  assert.ok(doc.querySelector('#panel-novels .hero-art img')?.getAttribute('src')?.includes('rays-writer'));
  assert.equal(doc.querySelector('.chapter-card')?.getAttribute('href'),'/novels/chapter_01/');
  assert.equal(dom.window.location.hash,'#novels');
  await act(async()=>{doc.querySelector('#tab-novels')?.dispatchEvent(new dom.window.KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));});
  assert.equal(doc.querySelector('#tab-apps')?.getAttribute('aria-selected'),'true');
  await act(async()=>root.unmount());dom.window.close();
});
