// IndexNow submission (free, Bing/Yandex/etc). Run AFTER deploy so the
// key file is live at https://fs-ai-bd.pages.dev/<key>.txt
// Usage: node scripts/indexnow-submit.mjs
import { readFileSync, readdirSync } from 'node:fs';
const keyFile = readdirSync(new URL('../frontend', import.meta.url)).find(f => /^[0-9a-f]{32}\.txt$/.test(f));
if (!keyFile) { console.error('no IndexNow key file in frontend/'); process.exit(1); }
const key = keyFile.replace('.txt','');
const xml = readFileSync(new URL('../frontend/sitemap.xml', import.meta.url),'utf8');
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
const res = await fetch('https://api.indexnow.org/indexnow',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({host:'fs-ai-bd.pages.dev',key,keyLocation:`https://fs-ai-bd.pages.dev/${keyFile}`,urlList})});
console.log('IndexNow',res.status,'urls',urlList.length);
