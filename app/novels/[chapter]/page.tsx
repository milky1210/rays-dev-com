import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import chapters from '../../../content/novels/chapters.json';

export function generateStaticParams(){return chapters.map(chapter=>({chapter:chapter.slug}));}

export async function generateMetadata({params}:{params:Promise<{chapter:string}>}):Promise<Metadata>{
  const {chapter:slug}=await params;const chapter=chapters.find(item=>item.slug===slug);
  return {title:chapter?`${chapter.title} | RAYS 小説`:'小説 | RAYS',description:chapter?.excerpt,alternates:{canonical:`https://rays-dev.com/novels/${slug}/`}};
}

export default async function ChapterPage({params}:{params:Promise<{chapter:string}>}){
  const {chapter:slug}=await params;
  const index=chapters.findIndex(item=>item.slug===slug);
  if(index<0)notFound();
  const chapter=chapters[index];
  return <div className="reader"><header className="reader-header"><a className="brand" href="/#novels"><img src="/assets/rays-avatar-v2.png" alt="" width="40" height="40"/><span>RAYS<small>ORIGINAL FICTION</small></span></a><a href="/#novels">作品一覧へ ↗</a></header><main className="reader-main"><div className="reader-title"><p className="eyebrow">CHAPTER {String(chapter.number).padStart(2,'0')} / RAYS NOVELS</p><h1>{chapter.title}</h1><span>約{Math.ceil(chapter.characters/600)}分で読めます</span></div><article className="novel-prose" aria-label={chapter.title}>{chapter.paragraphs.map((paragraph,i)=><p key={i}>{paragraph}</p>)}</article><nav className="reader-pagination" aria-label="章の移動">{index>0?<a href={`/novels/${chapters[index-1].slug}/`}>← {chapters[index-1].title}</a>:<a href="/#novels">← 目次へ</a>}{index<chapters.length-1?<a href={`/novels/${chapters[index+1].slug}/`}>{chapters[index+1].title} →</a>:<a href="/#novels">目次に戻る →</a>}</nav><div className="reader-end"><img src="/assets/portal/rays-writer.webp" alt="小説を書くRAYS" width="140" height="140"/><p>読んでくださって、ありがとうございます。</p><a href="/#novels">すべての章を見る ↗</a></div></main></div>;
}
