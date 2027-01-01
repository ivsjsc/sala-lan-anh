const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const expected={3:[['Agoda','https://www.agoda.com/vi-vn/sala-lan-anh-long-thanh/hotel/long-thanh-vn.html']],5:[['Agoda','https://www.agoda.com/vi-vn/sala-lan-anh-hotel/hotel/vung-tau-vn.html']],10:[['Agoda','https://www.agoda.com/vi-vn/cong-ty-tnhh-tm-dv-sala-lan-anh-luxury/hotel/ho-chi-minh-city-vn.html']],11:[['Agoda','https://www.agoda.com/vi-vn/sala-lan-anh-hotel/hotel/all/thai-thien-vn.html'],['Booking.com','https://www.booking.com/hotel/vn/sala-lan-anh-dong-nai.html'],['Trip.com','https://vn.trip.com/hotels/dong-nai-hotel-detail-135524443/sala-lan-anh-hotel/']],16:[['Booking.com','https://www.booking.com/hotel/vn/sala-lan-anh-16-stc-long-thanh.vi.html']]};
const ids=[3,10,12,16,18,1,5,6,8,11];
const source=read('components/contact.js'),shared=read('components/shared.js'),app=read('app.js');
const js=source.slice(source.indexOf('const verifiedOtaListings='),source.indexOf('\nlet lastLocation'));
const status=shared.slice(shared.indexOf('const renovatingBranchIds='),shared.indexOf('const nameOf='));
const renovating=[1,5,6,8,11,18];
const outgoing=shared.match(/^const outgoing=.*$/m)[0];
for(const [lang,ix,pms,call,closed] of [['vi',0,'Đặt trực tiếp (IVS PMS)','Gọi lễ tân','Chưa mở bán trực tuyến'],['en',1,'Book direct (IVS PMS)','Call reception','Online reservations are closed.'],['zh',2,'直接预订（IVS PMS）','致电前台','暂未开放在线预订']]){
 for(const id of ids)test('Exact OTA + closed PMS + reception '+id+' '+lang,()=>{
  const ctx=vm.createContext({t:(...a)=>a[ix],branchMap:()=> 'https://www.google.com/maps/search/?api=1&query=SaLa',findTitle:()=> 'SaLa',destination:()=> 'Test'});vm.runInContext(status+'\n'+outgoing+'\n'+js,ctx);
  const html=vm.runInContext('bookingChannels(['+id+',0])',ctx),finder=vm.runInContext('finderLinks(['+id+',0])',ctx);
  assert(html.includes('data-hotel="'+id+'"'));if(renovating.includes(id)){assert(html.includes('propertyRenovating'));assert(html.includes(['Sửa chữa nâng cấp','Under renovation','维修升级中'][ix]));assert(!html.includes('pmsClosed'));}else{assert(html.includes('class="cta pmsClosed" disabled>'+pms));assert(html.includes(closed));}assert(html.includes('href="tel:+84898682868">'+call+' · 0898 682 868'));
  assert.deepEqual([...html.matchAll(/class="otaLink" href="([^"]+)" target="_blank" rel="noopener noreferrer">([^<]+) ↗/g)].map(m=>[m[2],m[1]]),renovating.includes(id)?[]:expected[id]||[]);
  for(const [,link] of expected[id]||[]){const url=new URL(link);assert.equal(url.protocol,'https:');assert.equal(url.search,'');assert.equal(url.hash,'')}
  assert(!/searchresults|#stay\?|pms\.salalananh|kamra|mailto:/.test(html));assert(finder.includes(html)&&finder.includes('Google Maps'));assert.equal((html.match(/class="mapFirst branchMapAction"/g)||[]).length,1);assert(html.indexOf('receptionCall')<html.indexOf('mapFirst branchMapAction'));if(!renovating.includes(id)){assert(html.indexOf('pmsClosed')<html.indexOf('mapFirst branchMapAction'));assert(html.indexOf('mapFirst branchMapAction')<html.indexOf('otaListings'));}assert(!/searchresults/.test(finder));assert.deepEqual([...finder.matchAll(/href="(https:\/\/(?:www\.booking\.com|vn\.trip\.com)\/[^"]+)"/g)].map(m=>m[1]),(renovating.includes(id)?[]:expected[id]||[]).filter(([name])=>name!=='Agoda').map(([,url])=>url));
 });
}
test('production lock holds; shared booking widgets and direct Hotel03 wrong link absent',()=>{
 assert.match(read('components/booking.js'),/^const bookingSites=\{\}\s*$/m);assert(!app.includes('addBookingLink('));assert(app.includes('function partners(){return bookingChannels(branch())}'));assert(read('components/room-detail.js').includes('bookingChannels(b)'));assert(!read('components/room-detail.js').includes('sala-lan-anh-03-long-thanh.vi.html'));assert(!source.includes('searchresults.html'));
 const ctx=vm.createContext({});vm.runInContext(status+'\n'+source.slice(source.indexOf('const verifiedOtaListings='),source.indexOf('function bookingChannels'))+'\nthis.status=renovatingBranchIds;this.links=verifiedOtaListings',ctx);assert.deepEqual(JSON.parse(JSON.stringify(ctx.status)),renovating);assert.deepEqual(JSON.parse(JSON.stringify(ctx.links)),expected);assert.equal(read('public-site/components/contact.js'),source);assert(!read('public-site/app.js').includes('addBookingLink('));
});
