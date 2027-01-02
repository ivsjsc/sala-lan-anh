// Exercise the public entry point, isolate network and avoid real bookings.
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const base=process.env.BRAND_URL||'http://127.0.0.1:4271';
assert(/^http:\/\/127\.0\.0\.1:\d+$/.test(base));
(async()=>{const browser=await chromium.launch(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE,args:['--no-sandbox']}:{channel:process.env.BROWSER_CHANNEL||'msedge'});try{
 for(const [width,lang] of [[1440,'vi'],[390,'vi'],[768,'en'],[360,'zh']]){
  const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'}),errors=[],bad=[],mutations=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base)&&!r.url().includes('/api/'))bad.push(r.url())});p.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))mutations.push(r.url())});
  await p.route('**/*',r=>r.request().url().startsWith(base+'/')&&['GET','HEAD'].includes(r.request().method())?r.continue():r.abort());
  await p.goto(base+'/khach-san?lang='+lang,{waitUntil:'domcontentloaded'});
  const l=s=>p.locator(s);
  await l('#hotelDirectory').waitFor();
  assert.equal(await l('#hotelDirectory .hotel-card').count(),10);
  const expected={3:9,10:12,12:12,16:3};
  for(const [id,n] of Object.entries(expected)){
   const c=l('[data-branch-card="'+id+'"]');
   assert.equal(await c.locator('.hotel-shot').count(),n);
   const imgs=await c.locator('.hotel-shot img').evaluateAll(images=>images.map(i=>i.getAttribute('src')));
   assert.equal(new Set(imgs).size,n);assert(imgs.every(src=>src.includes('-hotel-'+String(id).padStart(2,'0')+'-')));
   assert(id==='3'?(await c.locator('a.hotel-book').getAttribute('href')).startsWith('tel:'):(await c.locator('a.hotel-book').getAttribute('href')).includes('hotel='+id+'#book'));if(id==='3'){assert(await c.locator('.hotel-status').isVisible());assert(!await c.locator('a.hotel-book[href*="#book"]').count())}else assert((await c.locator('.hotel-floors').innerText()).includes('4'));
   if(n>3){await c.locator('[data-expand-hotel]').click();assert(await c.locator('.hotel-extra').isVisible());await c.locator('[data-expand-hotel]').click();assert(!await c.locator('.hotel-extra').isVisible())}
   await c.locator('.hotel-shot').first().click();await l('dialog.photo img').waitFor();assert((await l('dialog.photo img').getAttribute('src')).includes('-hotel-'+String(id).padStart(2,'0')+'-'));
   await p.waitForFunction(()=>document.querySelector('dialog.photo img')?.naturalWidth>0);
   await p.keyboard.press('ArrowRight');assert((await l('dialog.photo img').getAttribute('src'))===imgs[1]);await l('#close').click();
   await c.locator('h3 button').click();await l('dialog .room-detail').waitFor();assert.equal(await l('dialog .room-detail').getAttribute('data-property-id'),id);assert.equal(await l('dialog .room-thumb').count(),n);if(id==='3'){assert.equal(await l('dialog .pmsClosed,dialog .otaLink').count(),0);assert(await l('dialog .receptionCall').isVisible())}else assert(await l('dialog .pmsClosed').isDisabled());await l('#close').click();
   assert(!imgs.some(src=>src.includes('mart')||src.includes('sala3.jpg')));
  }
  await l('[data-expand-all=true]').click();assert.equal(await l('.hotel-extra:not([hidden])').count(),3);
  for(const img of await l('.hotel-card:not(.propertyRenovating) .hotel-shot img').all()){await img.scrollIntoViewIfNeeded();await img.evaluate(i=>i.decode());assert(await img.evaluate(i=>i.naturalWidth>0))}
  await l('[data-expand-all=false]').click();assert.equal(await l('.hotel-extra:not([hidden])').count(),0);
  await l('.hotel-renovation summary').click();assert.equal(await l('.hotel-renovation .hotel-card:visible').count(),6);
  assert.equal(await l('.hotel-renovation a.hotel-book[href^="tel:"]').count(),6);
  assert.equal(await l('.hotel-renovation [data-hotel-photo]').count(),0);
  assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth+1));
  assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);assert.deepEqual(mutations,[]);
  if(process.env.QA_SCREENSHOTS){await l('.hotel-renovation summary').click();await l('#hotelDirectory').scrollIntoViewIfNeeded();await p.screenshot({path:'/tmp/sala-gallery-'+width+'.png'})}
  console.log('PASS directory 36 images, ten branches, details, exact book links, expand/collapse, lightbox, renovation guard',width,lang);await p.close()
 }
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
