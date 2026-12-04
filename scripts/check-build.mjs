import { readFile, access } from 'node:fs/promises';
import assert from 'node:assert/strict';
const root = new URL('../dist/client/', import.meta.url);
for (const path of ['index.html','learn/logcal/index.html','learn/logcal/app.js','learn/logcal/core.js','learn/logcal/keypad.js','learn/logcal/style.css','apps/select-cheaper/index.html','assets/rays-welcome.png','assets/rays-thinking.png','assets/rays-celebrate.png','assets/rays-avatar-v2.png','favicon-rays-v2.png','apple-touch-icon-rays-v2.png','og-rays.png']) await access(new URL(path, root));
const home = await readFile(new URL('index.html', root), 'utf8');
assert.ok(home.includes('/learn/logcal/'), 'Portfolio must link to the learning site');
const {courses} = await import('../public/learn/logcal/core.js');
for (const file of courses.flatMap(c => c.files)) await access(new URL(`learn/logcal/data/${file}`, root));
for(const file of ['assets/portal/rays-filmmaker.webp','assets/portal/rays-developer.webp','assets/portal/rays-writer.webp','assets/portal/novel-key.webp','assets/apps/fourier.svg','assets/apps/shadow-shogi.jpg','assets/apps/fire-view.webp','assets/apps/select-cheaper.svg','assets/apps/logcal.svg','data/videos.json'])await access(new URL(file,root));
const chapters=JSON.parse(await readFile(new URL('../content/novels/chapters.json',import.meta.url),'utf8'));
for(const chapter of chapters){
  const html=await readFile(new URL(`novels/${chapter.slug}.html`,root),'utf8');
  assert.ok(html.includes(chapter.title),`Missing chapter heading ${chapter.slug}`);
  assert.ok(html.includes(chapter.paragraphs[0]),`Missing chapter text ${chapter.slug}`);
}
assert.ok(home.includes('https://fourier.rays-dev.com/'),'Fourier app URL must point to the replacement app');
assert.ok(home.includes('tab-videos')&&home.includes('tab-apps')&&home.includes('tab-novels'),'All three categories must be rendered');
console.log('Build verified: portfolio, existing app, learning site, and all course data.');
