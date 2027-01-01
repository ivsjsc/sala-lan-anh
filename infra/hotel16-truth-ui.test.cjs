const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),base=process.env.BRAND_URL||'http://127.0.0.1:4271';
assert(/^http:\/\/127\.0\.0\.1:\d+$/.test(base));
const expected='https://www.booking.com/hotel/vn/sala-lan-anh-16-stc-long-thanh.vi.html';
(async()=>{const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'});try{
for(const [width,lang,note,photo] of [[375,'vi','Hotel 16 không có cửa hàng tiện lợi trong khuôn viên.','Chưa có ảnh được xác minh riêng'],[1440,'en','Hotel 16 has no on-site convenience store.','No verified photos for this property yet.'],[360,'zh','16 号酒店内没有便利店。','暂无该分店的已核实照片。'],[768,'vi','Hotel 16 không có cửa hàng tiện lợi trong khuôn viên.','Chưa có ảnh được xác minh riêng']]){
 const compact=lang==='vi'?'Chưa có ảnh xác minh':lang==='en'?'No verified photo':'暂无核实照片';
 const p=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'}),errors=[],requests=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>requests.push(r.url()));await p.route('**/*',r=>r.request().url().startsWith(base+'/')&&['GET','HEAD'].includes(r.request().method())?r.continue():r.abort());const l=s=>p.locator(s);
 await p.goto(base+'/?lang='+lang+'&hotel=16#book',{waitUntil:'domcontentloaded'});
 for(const q of ['#chosenStay','#areaDirectory [data-property-id="16"]']){
  assert.equal(await l(q+' .mapPhoto img').count(),0);assert((await l(q+' .propertyPhotoUnavailable').innerText()).includes(compact));assert((await l(q).innerText()).includes(note));
 }
 assert(await l('#hotel16ServiceNote').isVisible());assert((await l('#hotel16ServiceNote').innerText()).includes(note));assert(!await l('#services img[data-general-reference]').isVisible());
 assert.equal(await l('#gallery img[src*="sala3.jpg"]').count(),0);assert.equal(await l('#gallery img[src="media/catalog-hotel-12-exterior.webp"]').count(),1);
 await l('#pickHotel').click();await l('.areaPicker [data-region="-1"]').click();assert.equal(await l('.areaPicker [data-property-id="16"] img').count(),0);assert((await l('.areaPicker [data-property-id="16"]').innerText()).includes(note));await l('#close').click();
 await l('#book .cta').click();assert.equal(await l('dialog .mapPhoto img').count(),0);assert.equal(await l('dialog .otaLink').getAttribute('href'),expected);await l('dialog .propertyPhoto').click();assert.equal(await l('dialog .room-detail').getAttribute('data-property-id'),'16');assert.equal(await l('dialog .room-detail img').count(),0);assert((await l('dialog .room-detail').innerText()).includes(note));assert((await l('dialog .room-gallery').innerText()).includes(photo));assert.equal(await l('dialog .otaLink').getAttribute('href'),expected);assert(await l('dialog .pmsClosed').isDisabled());await l('#close').click();
 await l('#quickContact').click();assert((await l('dialog .finder').innerText()).includes(note));assert.equal(await l('dialog .finder img').count(),0);await l('#close').click();
 await l('#areaDirectory [data-pick="10"]').click();assert(!await l('#hotel16ServiceNote').isVisible());assert.equal(await l('#services img[data-general-reference]').getAttribute('hidden'),null);assert.equal(await l('#chosenStay .mapPhoto img').getAttribute('src'),'media/catalog-hotel-10-exterior.webp');
 await p.goto(base+'/corporate-stays?lang='+lang,{waitUntil:'domcontentloaded'});await l('#area').selectOption('0');const c=l('#properties [data-property-id="16"]');assert.equal(await c.locator('img').count(),0);assert((await c.innerText()).includes(note));assert((await c.innerText()).includes(photo));assert.equal(await c.locator('a[href*="hotel=16"]').count(),1);
 await p.goto(base+'/khach-san?lang='+lang,{waitUntil:'domcontentloaded'});assert.equal(await l('.catalog .item[data-property-id="16"]').count(),0);assert(await l('.catalog .item[data-property-id="12"]').count()>0);
 await p.goto(base+'/mua-sam?lang='+lang,{waitUntil:'domcontentloaded'});assert((await l('#feature').innerText()).includes(note));assert(!((await l('#feature').innerText()).includes('24GO MART · 24/7')));
 await p.goto(base+'/nhuong-quyen?lang='+lang,{waitUntil:'domcontentloaded'});assert.equal(await l('img[src*="sala3.jpg"]').count(),0);assert.equal(await l('img[alt="Sala Lan Anh Hotel 12"]').count(),1);
 assert(!requests.some(u=>u.includes('sala3.jpg')));assert.deepEqual(errors,[]);await p.close();console.log('PASS Hotel16 accurate facts, no photo or unverified room offer, correct Booking link, other property unaffected',width,lang);
}
}finally{await browser.close()}})().catch(e=>{console.error(e.stack);process.exitCode=1});
