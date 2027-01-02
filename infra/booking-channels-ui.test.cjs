// No external navigation, booking or message submission. Run on isolated build or approved Pages preview.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),assert=require('node:assert/strict');
const base=process.env.BRAND_URL||'http://127.0.0.1:4271';
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(base)&&!/^https:\/\/[a-z0-9-]+\.salalananh-web\.pages\.dev$/.test(base))throw Error('Use isolated build or approved preview');
const renovating=[3,1,5,6,8,11,18];
const ids=[3,10,12,16,18,1,5,6,8,11];
const expected={3:['https://www.agoda.com/vi-vn/sala-lan-anh-long-thanh/hotel/long-thanh-vn.html','https://www.booking.com/hotel/vn/sala-lan-anh-3-long-thanh.vi.html'],5:['https://www.agoda.com/vi-vn/sala-lan-anh-hotel/hotel/vung-tau-vn.html'],10:['https://www.agoda.com/vi-vn/cong-ty-tnhh-tm-dv-sala-lan-anh-luxury/hotel/ho-chi-minh-city-vn.html','https://www.booking.com/hotel/vn/sala-lan-anh-10-stc-long-thanh.vi.html'],12:['https://www.booking.com/hotel/vn/sala-lan-anh-12-stc-long-thanh.vi.html'],11:['https://www.agoda.com/vi-vn/sala-lan-anh-hotel/hotel/all/thai-thien-vn.html','https://www.booking.com/hotel/vn/sala-lan-anh-dong-nai.html','https://vn.trip.com/hotels/dong-nai-hotel-detail-135524443/sala-lan-anh-hotel/'],16:['https://www.booking.com/hotel/vn/sala-lan-anh-16-stc-long-thanh.vi.html']};
(async()=>{const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'});try{
 for(const [width,lang,pms,call,closed] of [[375,'vi','Đặt phòng trên website','Gọi lễ tân','Website chưa nhận đặt phòng trực tiếp'],[1440,'en','Book on our website','Call reception','Direct reservations on this website are not available yet.'],[360,'zh','官网预订','致电前台','官网暂未开放直接预订'],[768,'vi','Đặt phòng trên website','Gọi lễ tân','Website chưa nhận đặt phòng trực tiếp']]){
  const p=await browser.newPage({viewport:{width,height:850}}),errors=[],mutations=[];p.setDefaultTimeout(10000);
  await p.route('**/*',r=>['GET','HEAD'].includes(r.request().method())&&r.request().url().startsWith(base+'/')?r.continue():r.abort());
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))errors.push(r.url())});p.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))mutations.push(r.url())});
  const l=s=>p.locator(s);const verify=async id=>{
   const busy=renovating.includes(id),group=l('dialog[open] .bookingChannels');assert.equal(await group.count(),1);assert.equal(await group.getAttribute('data-hotel'),String(id));assert.deepEqual(await group.locator('a.otaLink').evaluateAll(a=>a.map(e=>e.getAttribute('href'))),busy?[]:expected[id]||[]);
   if(busy){assert.equal(await group.locator('.branchStatus').innerText(),id===3?(lang==='vi'?'Tạm ngừng nhận đặt phòng để sửa chữa':lang==='en'?'Temporarily closed for renovation':'暂停预订以进行维修'):(lang==='vi'?'Đang nâng cấp':lang==='en'?'Under renovation':'升级改造中'));assert.equal(await group.locator('.pmsClosed').count(),0);}else{assert(await group.locator('button.pmsClosed').isDisabled());assert.equal(await group.locator('button.pmsClosed').innerText(),pms);assert.equal(await group.locator('.bookingStatus').innerText(),closed);}assert.equal(await group.locator('a.receptionCall').getAttribute('href'),'tel:+84898682868');assert.equal(await group.locator('a.receptionCall').innerText(),call+' · 0898 682 868');assert.equal(await l('dialog[open] a[href*="searchresults.html"],dialog[open] a[href*="#stay?"],dialog[open] a[href*="pms.salalananh.com"],dialog[open] a[href*="/kamra/"]').count(),0);assert.deepEqual(await l('dialog[open] a[href*="booking.com"],dialog[open] a[href*="trip.com"]').evaluateAll(a=>a.map(e=>e.getAttribute('href'))),(busy?[]:expected[id]||[]).filter(u=>u.includes('booking.com')||u.includes('trip.com')));assert(await l('dialog').evaluate(d=>d.scrollWidth<=d.clientWidth+1));
  };
  for(const id of ids){
   await p.goto(base+'/?lang='+lang+'&hotel='+id+'#book',{waitUntil:'domcontentloaded'});
   assert((await l('#place').inputValue()).startsWith('Hotel '+id+' '));
   if(renovating.includes(id)){
    assert(await l('#book .cta').isDisabled());assert.equal(await l('#chosenStay .branchStatus').count(),1);
    await l('#book').dispatchEvent('submit');await verify(id);assert(await l('dialog .mapFirst').count()>0);assert.equal(await l('dialog .room-detail').count(),0);assert.equal(await l('dialog a[href*="?subject="]').count(),0);await l('#close').click();
   }else{
    assert(await l('#book .cta').isEnabled());await l('#book .cta').click();await verify(id);assert(await l('dialog .mapPhoto').count()>0);
    await l('dialog button.stay-action').first().click();await l('dialog .room-detail').waitFor();await verify(id);assert(await l('dialog .mapPhoto').count()>0);await l('#close').click();
   }
   await l('#quickContact').click();await verify(id);assert(await l('dialog .mapFirst').count()>0);await l('#close').click();assert(await l('body').evaluate(b=>b.scrollWidth<=innerWidth+1));
  }
  await p.close();assert.deepEqual(errors,[]);assert.deepEqual(mutations,[]);console.log('PASS 10 properties × active booking/detail or renovation guard + finder',width,lang);
 }
}finally{await browser.close()}})().catch(e=>{console.error(e.stack);process.exitCode=1});
