const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{test}=require('node:test');
const base=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(base,p),'utf8');
const contact=read('components/contact.js'),footer=read('components/footer.js'),app=read('app.js'),shared=read('components/shared.js');
const social=contact.slice(0,contact.indexOf("document.body.insertAdjacentHTML"));
const renderContact=contact.slice(contact.indexOf('function renderContact()'),contact.indexOf('function updateBackTop()'));
const renderFooter=footer.slice(footer.indexOf('function renderFooter()'));
const outgoing=shared.match(/^const outgoing=.*$/m)[0];
const expected=['https://www.facebook.com/salalananh/','https://linkedin.com/company/salalananh','https://zalo.me/1886389659070157583'];
const removed=['https://m.me/salalananh','https://www.youtube.com/@salalananh3150','https://zalo.me/0898682868'];
const tel='href="tel:+84898682868"',email='href="mailto:salalananhhotel@gmail.com"',newEmail='href="mailto:info@salalananh.com"';
const socialHrefs=html=>{const chunk=html.match(/<div class="social">([\s\S]*?)<\/div>/);assert(chunk);return [...chunk[1].matchAll(/href="([^"]+)"/g)].map(x=>x[1])};
function harness(lang){
 let dialog='',type='',byId=new Map();
 const item=key=>{if(!byId.has(key))byId.set(key,{setAttribute(){},outerHTML:'<span class="brand">SaLa</span>'});return byId.get(key)};
 const $=s=>s.startsWith('#feature ')?null:item(s);
 const t=(vi,en,zh)=>lang==='en'?en:lang==='zh'?zh:vi;
 const ctx=vm.createContext({$,t,openBox:(html,c)=>{dialog=html;type=c},finderPicker:()=>'<section id="branch-finder">Maps</section>',aboutLink:()=>'<a>About</a>',partnershipLink:()=>'<a>Partnership</a>',sectionLinks:()=>'<a>Services</a>',pageUrl:key=>'/'+key,columns:()=>'<div>Branches</div>'});
 vm.runInContext([outgoing,social,renderContact,renderFooter].join('\n'),ctx);
 return {ctx,item,getDialog:()=>[dialog,type]};
}
for(const lang of ['vi','en','zh']){
 test('contact social allowlist / footer / popup '+lang,()=>{
  const h=harness(lang);const links=vm.runInContext('social()',h.ctx);
  assert.deepEqual(socialHrefs(links),expected);assert.equal((links.match(/<svg/g)||[]).length,3);
  for(const url of removed)assert(!links.includes(url));
  assert.equal((links.match(/target="_blank" rel="noopener noreferrer"/g)||[]).length,3);
  vm.runInContext('renderFooter(); renderContact();',h.ctx);
  const foot=h.item('#contact').innerHTML;assert.deepEqual(socialHrefs(foot),expected);assert(foot.includes(tel)&&foot.includes(email)&&foot.includes(newEmail)&&foot.indexOf(email)<foot.indexOf(newEmail)&&foot.includes('Branches'));
  h.item('#quickContact').onclick();const [popup,type]=h.getDialog();assert.equal(type,'contactBox');
  assert.deepEqual(socialHrefs(popup),expected);assert(popup.includes(tel)&&popup.includes(email)&&popup.includes(newEmail)&&popup.indexOf(email)<popup.indexOf(newEmail)&&popup.includes('branch-finder'));
  for(const url of removed)assert(!foot.includes(url)&&!popup.includes(url));
 });
}
test('all website HTML entries reuse same contact helper; inquiry uses same social allowlist',()=>{
 const pages=fs.readdirSync(base).filter(p=>p.endsWith('.html')&&p!=='ho-so-nhuong-quyen.html');assert(pages.length>=16);
 const policyFiles=new Set(['chinh-sach-bao-mat.html', 'giai-quyet-khieu-nai.html', 'gia-va-thanh-toan.html', 'dieu-kien-dat-phong.html', 'huy-phong-va-hoan-tien.html','help-center.html']);
 for(const p of pages){
  if(policyFiles.has(p)){const html=read(p);assert(html.includes(tel)&&html.includes(email)&&html.includes(newEmail),p);assert(html.includes('3604049691'),p);}
  else assert(read(p).includes('components/contact.js'),p);
 }
 assert(app.includes('+social()'));
 assert(read('explore.js').includes('youtube-nocookie.com/embed'));
 for(const f of ['franchise.js','resort.js','ve-chung-toi.html'])assert(read(f).includes('${hotelEmails()}'),f);
 assert(read('sala-coffee.html').includes('salacoffee2019@gmail.com'));
 assert(contact.includes('finderPicker()')&&contact.includes('Google Maps'));
});
test('production build contains exactly same allowed contacts',()=>{
 const file=path.join(base,'public-site','components','contact.js');assert(fs.existsSync(file));
 assert.equal(fs.readFileSync(file,'utf8'),contact);
 for(const url of removed)assert(!contact.includes(url));
});

// Owner-confirmed Hotel 03 address, new Booking address is verified while its Maps pin/entrance stay pending.
test('Hotel03 verified street and area, no guessed pin and no OTA room/inventory changes',()=>{
 const branchSource=shared.slice(shared.indexOf('const regions='),shared.indexOf('const nameOf='));
 const ctx=vm.createContext({});vm.runInContext(branchSource+'\nthis.hotel3=branches.find(b=>b[0]===3);this.hotel10=branches.find(b=>b[0]===10);',ctx);
 assert.equal(ctx.hotel3[2],'Nguyễn Hữu Cảnh');assert.equal(ctx.hotel3[1],0);assert.equal(ctx.hotel3[3],'');assert.equal(ctx.hotel10[2],'8.8-8.9-8.10 · STC Long Thành');
 const detail=read('components/room-detail.js');assert(!detail.includes('158 Trần Văn Ơn'));assert(detail.includes('replacement Booking.com address is verified'));assert(detail.includes('入口尚未核实'));
 assert(app.includes('Nguyễn Hữu Cảnh, Long Thành. Ghim và lối vào chưa xác minh'));assert(app.includes('Map pin and entrance are unverified'));
 assert.match(read('components/booking.js'),/^const bookingSites=\{\}\s*$/m);
 const source=fs.readFileSync(path.join(base,'public-site','app.js'),'utf8');assert(source.includes('bookingChannels(branch())')&&contact.includes('Direct reservations on this website are not available yet.'));
});
