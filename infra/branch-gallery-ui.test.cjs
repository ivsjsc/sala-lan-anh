// Read-only QA: block all external requests and writes. Exercise the real property selector and details modal.
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),base=process.env.BRAND_URL||'http://127.0.0.1:4271';assert(/^http:\/\/127\.0\.0\.1:\d+$/.test(base));
const cover={'3':'room-overview','10':'exterior','12':'exterior'},expected={3:9,10:12,12:12};
(async()=>{const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'});try{
 for(const [width,lang,roomLabel,note] of [[375,'vi','Phòng nghỉ','Chưa gắn với hạng phòng cụ thể'],[1440,'en','Guest room','Specific room types'],[360,'zh','客房','尚未确认具体房型'],[768,'vi','Phòng nghỉ','Chưa gắn với hạng phòng cụ thể']]){
  const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'}),errors=[],bad=[],mutations=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))bad.push(r.url())});p.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))mutations.push(r.url())});await p.route('**/*',r=>r.request().url().startsWith(base+'/')&&['GET','HEAD'].includes(r.request().method())?r.continue():r.abort());
  const l=s=>p.locator(s);
  for(const id of [3,10,12]){
   const prefix='media/catalog-hotel-'+String(id).padStart(2,'0')+'-',source=prefix+cover[id]+'.webp';
   await p.goto(base+'/?lang='+lang+'&hotel='+id+'#book',{waitUntil:'domcontentloaded'});
   for(const q of ['#chosenStay .mapPhoto img','#areaDirectory [data-property-id="'+id+'"] .mapPhoto img'])assert.equal(await l(q).getAttribute('src'),source);
   assert.equal(await l('#areaDirectory [data-property-id]:not([data-property-id="3"]):not([data-property-id="10"]):not([data-property-id="12"]) img[src*="catalog-hotel-"]').count(),0);
   await l('#pickHotel').click();await l('.areaPicker [data-region="-1"]').click();
   assert.equal(await l('.areaPicker [data-property-id="'+id+'"] .mapPhoto img').getAttribute('src'),source);await l('#close').click();
   if(id===3)await l('#chosenStay [data-property-detail]').click();else{await l('#book .cta').click();await l('dialog button.stay-action').first().click()};await l('dialog .reviewed-gallery').waitFor();
   const gallery=l('dialog .reviewed-gallery'),thumbs=gallery.locator('.room-thumb'),main=gallery.locator('.room-main img'),caption=gallery.locator('.stay-summary');
   assert.equal(await thumbs.count(),expected[id]);assert((await main.getAttribute('alt')).includes(roomLabel));assert((await gallery.locator('small').innerText()).includes(note));
   const paths=await thumbs.locator('img').evaluateAll(imgs=>imgs.map(i=>i.getAttribute('src')));
   assert.equal(new Set(paths).size,expected[id]);assert(paths.every(src=>(src.startsWith(prefix)||src.startsWith(prefix.replace('catalog-','gallery-')))&&src.endsWith('.webp')));
   assert(!paths.some(x=>/mart|seating\.webp/.test(x)&&id===3||x.endsWith('-mart.webp')));
   for(let i=0;i<paths.length;i++){
    const thumb=thumbs.nth(i); await thumb.focus();await p.keyboard.press('Enter');await p.waitForFunction(({src})=>{const img=document.querySelector('dialog .room-main img');return img?.getAttribute('src')===src&&img.complete&&img.naturalWidth>0},{src:paths[i]});
    assert.equal(await thumb.getAttribute('aria-pressed'),'true');assert.equal(await main.getAttribute('alt'),await thumb.getAttribute('aria-label'));assert((await caption.innerText()).includes((i+1)+' / '+paths.length));
    assert(await l('dialog').evaluate(d=>d.scrollWidth<=d.clientWidth+1));
   }
   await gallery.locator('.room-main').click();assert(await gallery.evaluate(e=>e.classList.contains('enlarged')));await gallery.locator('.room-main').click();
   assert.equal(await l('dialog .bookingChannels [data-hotel]').count(),0);if(id===3)assert.equal(await l('dialog .pmsClosed,dialog .otaLink').count(),0);else assert(await l('dialog .pmsClosed').isDisabled());await l('#close').click();
   assert(await l('body').evaluate(e=>e.scrollWidth<=innerWidth+1));
  }
  assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);assert.deepEqual(mutations,[]);await p.close();console.log('PASS 33 exact property gallery images, keyboard selection, zoom, 3 covers, other 7 unaffected',width,lang);
 }
}finally{await browser.close()}})().catch(e=>{console.error(e.stack);process.exitCode=1});
