const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('ve-chung-toi.html','utf8');
const decode=s=>s.replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&#x27;',"'").replaceAll('&lt;','<').replaceAll('&gt;','>');
test('About page is a guest-first, static, multilingual editorial page with verified assets and navigation',()=>{
 assert.equal((html.match(/<h1\b/g)||[]).length,1);
 const ids=['our-story','our-values','our-hotels','our-experiences','our-future'];
 for(const id of ids){assert(html.includes('id="'+id+'"'));assert(html.includes('href="#'+id+'"'))}
 assert(html.indexOf('href="/khach-san"')<html.indexOf('href="/nhuong-quyen"'));
 assert(html.includes('3604049691')&&html.includes('href="/help-center"'));
 assert(html.includes('chưa phải cam kết khai trương hoặc công nhận hạng sao'));
 assert(!html.includes('sala3.jpg'));
 for(const path of [...html.matchAll(/<img src="\/([^"]+)"/g)].map(m=>m[1]))assert(fs.existsSync(path),path);
 const entries=[...html.matchAll(/data-vi="([^"]+)" data-en="([^"]+)" data-zh="([^"]+)"[^>]*>([^<]+)</g)];
 assert(entries.length>50);for(const [,vi,en,zh,visible] of entries){assert.equal(decode(vi),decode(visible));assert(en.trim()&&zh.trim())}
 for(const id of [10,12,16])assert(html.includes('href="/khach-san#hotel-'+id+'"'));
 assert(fs.readFileSync('hotel-gallery.js','utf8').includes('id="hotel-\'+id+\'"'));
});
test('About language switch preserves hotel fragment and localizes copy, image alt and links',()=>{
 const text={dataset:{vi:'Câu chuyện',en:'Our story',zh:'品牌故事'}};
 const photo={dataset:{altVi:'Ảnh',altEn:'Photo',altZh:'照片'}};
 const link={href:'https://salalananh.com/khach-san#hotel-12'};
 const status={dataset:{aboutStatus:'12'}},email={},nav={setAttribute:(id,value)=>nav[id]=value};
 const selectors={'#aboutPage [data-vi]':[text],'#aboutPage [data-alt-vi]':[photo],'#aboutPage a[href^="/"]':[link],'[data-about-status]':[status]};
 const ctx=vm.createContext({URL,location:{origin:'https://salalananh.com'},all:(s)=>selectors[s],$:(s)=>s.includes('aboutNav')?nav:email,document:{querySelector:()=>null},language:'vi',t:(...values)=>values[['vi','en','zh'].indexOf(ctx.language)],hotelEmails:()=>'<span>email</span>',branchStatusBadge:()=>'<span>status</span>',renderSite:()=>{}});
 const source=html.match(/<script>\s*([\s\S]*?)<\/script>/)[1];
 vm.runInContext(source,ctx);
 for(const [lang,copy,alt] of [['en','Our story','Photo'],['zh','品牌故事','照片'],['vi','Câu chuyện','Ảnh']]){
  ctx.language=lang;vm.runInContext('render()',ctx);
  assert.equal(text.textContent,copy);assert.equal(photo.alt,alt);
  assert.equal(link.href,'/khach-san'+(lang==='vi'?'':'?lang='+lang)+'#hotel-12');
  assert.equal(status.innerHTML,'<span>status</span>');assert.equal(email.innerHTML,'<span>email</span>');
 }
});
