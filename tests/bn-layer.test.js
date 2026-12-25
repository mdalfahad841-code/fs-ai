const test=require('node:test');
const assert=require('node:assert');
const fs=require('node:fs');
const read=(p)=>fs.readFileSync(p,'utf8');
test('bn layer pages exist, lang=bn, hreflang + canonical',()=>{
  for(const p of ['frontend/bn/index.html','frontend/bn/divisions.html','frontend/bn/article.html','frontend/bn/bn-data.js','frontend/styles/bn.css']) assert.ok(fs.existsSync(p),p);
  const home=read('frontend/bn/index.html');
  assert.match(home,/<html lang="bn">/);assert.match(home,/hreflang="en"/);assert.match(home,/hreflang="x-default"/);
  assert.match(home,/canonical" href="https:\/\/fs-ai-bd\.pages\.dev\/bn\/"/);
  assert.match(home,/LIVE • v1\.2\.0/);assert.match(home,/২১/);
  assert.ok(!/Topic \d/.test(home));
});
test('english home hreflang + header toggle both ways, hero identical',()=>{
  const idx=read('frontend/index.html');
  assert.match(idx,/hreflang="bn" href="https:\/\/fs-ai-bd\.pages\.dev\/bn\/"/);
  assert.match(idx,/<h1>Explore more\.<br>Know more\.<br>Do more\.<\/h1>/);
  assert.match(read('frontend/scripts/app.js'),/class="lang-toggle" href="\/bn\/"/);
  assert.match(read('frontend/bn/index.html'),/class="lang-toggle" href="\/"[^>]*>EN</);
});
test('six bangla articles, honest labelling',()=>{
  const d=read('frontend/bn/bn-data.js');
  for(const id of [2,3,4,6,7,8]) assert.ok(d.includes('"'+id+'"'),String(id));
  assert.match(read('frontend/bn/article.html'),/ছোট করে লেখা বাংলা সংস্করণ/);
  assert.match(read('frontend/bn/index.html'),/বাকি আর্টিকেল এখনো ইংরেজিতে/);
});
test('bn copy is natural colloquial (cholito), no robotic textbook words',()=>{
  const all=['frontend/bn/index.html','frontend/bn/divisions.html','frontend/bn/article.html','frontend/bn/bn-data.js'].map(read).join('\n');
  for(const w of ['বিভাগসমূহ','গোপনীয়তা-বান্ধব','শিক্ষানবিশ','পুনঃবিক্রি','অভিযোজিত','সংক্ষিপ্ত','ব্যবহারিক গাইড','সতর্কীকরণ']) assert.ok(!all.includes(w),'robotic word: '+w);
  assert.match(all,/আরও জানুন/);assert.match(all,/বিভাগগুলো/);assert.match(all,/আপনার তথ্য গোপন থাকে/);
});
test('sitemap includes bn pages (75 total)',()=>{
  const x=read('frontend/sitemap.xml');
  assert.equal((x.match(/<url>/g)||[]).length,75);
  for(const u of ['/bn/','/bn/divisions','/bn/article?id=2','/bn/article?id=8']) assert.ok(x.includes('fs-ai-bd.pages.dev'+u),u);
});
