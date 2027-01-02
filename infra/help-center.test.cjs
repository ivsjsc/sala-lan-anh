const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {helpNormalize,helpMatches,helpRank}=require('../help-center.js');
const html=fs.readFileSync('help-center.html','utf8');
const data=JSON.parse(html.match(/<script id="helpData" type="application\/json">([\s\S]+?)<\/script>/)[1]);
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#x27;');
test('38 real FAQs, eight topics, three complete locales, no-JS visible questions and answers',()=>{
 assert.equal(data.faqs.length,38);assert.equal(data.topics.length,8);assert.equal(new Set(data.faqs.map(x=>x.id)).size,38);
 assert.equal((html.match(/<details class="hc-faq"/g)||[]).length,38);
 for(const item of data.faqs){
  assert(data.topics.some(t=>t.id===item.topic));for(const row of [item.q,item.a])assert(row.length===3&&row.every(x=>typeof x==='string'&&x.trim().length>0));
  assert(html.includes('id="'+item.id+'" data-faq="'+item.id+'"'));
  assert(html.includes(escape(item.q[0]))&&html.includes(escape(item.a[0])));
  if(item.href[0]==='/')assert(fs.existsSync(item.href.slice(1)+'.html'),item.href);
  else assert(html.includes('id="'+item.href.slice(1)+'"'));
 }
 for(const topic of data.topics)assert(data.faqs.some(x=>x.topic===topic.id));
 assert(data.popular.every(id=>data.faqs.some(x=>x.id===id)));
 assert(html.includes('Đặt phòng và thanh toán trực tiếp trên website chưa mở'));
 assert(!/<form|<iframe|<script[^>]+src="https?:/i.test(html));
});
test('Accent/case-insensitive multilingual search, multiword AND, filters and no-result cases',()=>{
 assert.equal(helpNormalize('  ĐẶT  PHÒNG  '),'dat phong');
 const find=(query,topic='all',lang='vi')=>data.faqs.filter(x=>helpMatches(x,topic,query,lang)).map(x=>x.id);
 for(const [q,id] of [['dat phong','dat-phong'],['huy phong','huy-phong'],['hoan tien','hoan-tien'],['hoa don','hoa-don'],['gio nhan phong','gio-nhan-tra'],['Booking.com','ota'],['refund','hoan-tien'],['退款','hoan-tien'],['Hotel 03','co-so']])assert(find(q).includes(id),q);
 assert.equal(find('','changes').length,data.faqs.filter(x=>x.topic==='changes').length);
 assert(!find('hoa don','booking').includes('hoa-don'));assert.deepEqual(find('zzyq-no-results'),[]);
 assert(find('REFUND','all','en').includes('hoan-tien'));assert(find('退款','all','zh').includes('hoan-tien'));
 assert.equal(find('').length,38);
});
test('All five policy documents and official support channels are connected, checkout stays locked',()=>{
 assert.equal(data.policies.length,5);
 for(const p of data.policies){assert(html.includes('href="'+p.href+'"'));assert(fs.readFileSync(p.href.slice(1)+'.html','utf8').includes('href="/help-center"'));}
 for(const link of ['tel:+84898682868','mailto:info@salalananh.com','mailto:salalananhhotel@gmail.com','https://zalo.me/1886389659070157583'])assert(html.includes('href="'+link+'"'));
 assert(fs.readFileSync('components/footer.js','utf8').includes("pageUrl('help-center')"));
 assert(fs.readFileSync('components/header.js','utf8').includes("pageUrl('help-center')"));
 const contact=fs.readFileSync('components/contact.js','utf8');assert(contact.includes('href="/help-center"')&&contact.includes('pmsClosed" disabled'));assert.match(fs.readFileSync('components/booking.js','utf8'),/^const bookingSites=\{\}\s*$/m);
 assert(fs.readFileSync('sitemap.xml','utf8').includes('<loc>https://salalananh.com/help-center</loc>'));
 assert.equal(fs.readFileSync('public-site/help-center.html','utf8'),html);
});

test('Hero search surfaces ranked relevant questions and a results jump without network',()=>{
 assert(html.includes('id="help-suggestions"')&&html.includes('id="help-show-results" href="#faq-list"'));
 for(const [query,id,language] of [['hoan tien','hoan-tien','vi'],['refund','hoan-tien','en'],['退款','hoan-tien','zh']]){
  const matches=data.faqs.filter(f=>helpMatches(f,'all',query,language)).sort((a,b)=>helpRank(b,query,language)-helpRank(a,query,language));
  assert(matches.slice(0,5).some(f=>f.id===id));
 }
});
