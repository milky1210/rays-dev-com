import { readdir, readFile, writeFile } from 'node:fs/promises';

const folder=new URL('../content/novels/',import.meta.url);
const files=(await readdir(folder)).filter(name=>/^chapter_\d+\.md$/.test(name)).sort();
const chapters=await Promise.all(files.map(async(file,index)=>{
  const text=(await readFile(new URL(file,folder),'utf8')).replaceAll('\r\n','\n');
  const [heading,...lines]=text.split('\n');
  const title=heading.replace(/^#\s*/, '').trim();
  const body=lines.join('\n').trim();
  return {slug:file.replace('.md',''),number:index+1,title,excerpt:body.split(/\n\s*\n/).map(s=>s.trim()).filter(Boolean).slice(0,3).join('').slice(0,140),characters:body.replace(/\s/g,'').length,paragraphs:body.split(/\n\s*\n/).filter(Boolean)};
}));
if(!chapters.length)throw new Error('No novel chapters found');
await writeFile(new URL('chapters.json',folder),JSON.stringify(chapters,null,2)+'\n');
console.log(`Prepared ${chapters.length} novel chapters.`);
