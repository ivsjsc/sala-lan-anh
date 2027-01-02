// User-facing booking dialog, home branch photo, picker and location modal; no external navigation or mutations.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),assert=require('node:assert/strict'),base=process.env.BRAND_URL||'http://127.0.0.1:4271';assert(/^http:\/\/127\.0\.0\.1:\d+$/.test(base));
const ids=[3,10,12,16,18,1,5,6,8,11],busy=[3,1,5,6,8,11,18];
(async()=>{const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'});try{
 for(const [width,lang,label] of [[375,'vi','Xem thông tin chi nhánh'],[1440,'en','View property details'],[360,'zh','查看分店详情'],[768,'vi','Xem thông tin chi nhánh']]){
  const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'}),errors=[],mutations=[];p.setDefaultTimeout(10000);
  p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))mutations.push(r.url())});await p.route('**/*',r=>r.request().url().startsWith(base+'/')&&['GET','HEAD'].includes(r.request().method())?r.continue():r.abort());
  const l=s=>p.locator(s),mapById={};
  async function checkChannels(id){
   const c=l('dialog .bookingChannels'),map=c.locator('.branchMapAction');
   assert.equal(await c.getAttribute('data-hotel'),String(id));assert.equal(await map.count(),1);
   const href=await map.getAttribute('href');assert(/^https:\/\/(maps.app.goo.gl\/|www.google.com\/maps\/|g.page\/)/.test(href));
   if(mapById[id])assert.equal(href,mapById[id]);else mapById[id]=href;
   assert(await map.evaluate(a=>a.previousElementSibling.matches('.receptionCall')));
   assert.equal(await c.locator('.receptionCall').getAttribute('href'),'tel:+84898682868');
   if(busy.includes(id)){assert.equal(await c.locator('.pmsClosed,a.otaLink').count(),0);assert(await c.locator('.branchStatus').isVisible());}
   else{assert(await c.locator('.pmsClosed').isDisabled());assert(await map.evaluate(a=>a.closest('.bookingDirect').nextElementSibling.matches('.otaListings')));}
   assert(await l('dialog').evaluate(d=>d.scrollWidth<=d.clientWidth+1));
  }
  async function checkDetail(id){assert.equal(await l('dialog .room-detail').getAttribute('data-property-id'),String(id));assert.equal(await l('dialog .room-detail h2').getAttribute('id'),'propertyDetailsTitle');assert.equal(await l('dialog').getAttribute('aria-labelledby'),'propertyDetailsTitle');assert.equal(await l('dialog a.mapPhoto').count(),0);assert.equal(await l('dialog .room-detail [data-property-detail]').count(),0);await checkChannels(id);if(busy.includes(id))assert.equal(await l('dialog .room-total').count(),0)}
  for(const id of ids){
   await p.goto(base+'/?lang='+lang+'&hotel='+id+'#book',{waitUntil:'domcontentloaded'});
   const chosen=l('#chosenStay button[data-property-detail]');assert.equal(await chosen.getAttribute('data-property-detail'),String(id));assert((await chosen.getAttribute('aria-label')).includes(label));assert(!(await chosen.innerText()).includes('Google Maps'));
   await chosen.focus();await p.keyboard.press('Enter');await checkDetail(id);await p.keyboard.press('Escape');assert(!(await l('dialog').evaluate(d=>d.open)));assert.equal(await chosen.evaluate(e=>document.activeElement===e),true);
   const card=l('#areaDirectory [data-property-id="'+id+'"] button[data-property-detail]');await card.click();await checkDetail(id);await l('dialog .room-detail > button').first().click();assert(!(await l('dialog').evaluate(d=>d.open)));
   await l('#pickHotel').click();await l('.areaPicker [data-region="-1"]').click();await l('.areaPicker [data-property-detail="'+id+'"]').click();await checkDetail(id);await l('dialog .room-detail > button').first().click();assert(await l('.areaPicker').isVisible());await l('#close').click();
   if(busy.includes(id)){
    assert(await l('#book .cta').isDisabled());await l('#book').dispatchEvent('submit');await checkChannels(id);assert.equal(await l('dialog .room-detail').count(),0);await l('#close').click();
   }else{
    await l('#book .cta').click();await checkChannels(id);const photo=l('dialog #content > button[data-property-detail]');assert((await photo.innerText()).includes(label));assert(!(await photo.innerText()).includes('Google Maps'));assert.equal(await photo.getAttribute('data-property-detail'),String(id));
    await photo.click();await checkDetail(id);const title=await l('dialog .room-detail h2').innerText();const summary=await l('dialog .room-detail > .stay-summary').first().innerText();await l('dialog .room-detail > button').first().click();assert(await photo.isVisible());assert(await photo.evaluate(e=>document.activeElement===e));
    await l('dialog .propertyDetailsButton').click();await checkDetail(id);assert.equal(await l('dialog .room-detail h2').innerText(),title);assert.equal(await l('dialog .room-detail > .stay-summary').first().innerText(),summary);await l('#close').click();
   }
   await l('#quickContact').click();await checkChannels(id);await l('dialog .finder [data-property-detail]').click();await checkDetail(id);await l('dialog .room-detail > button').first().click();assert(await l('dialog .finder').isVisible());await l('#close').click();
   assert(await l('body').evaluate(e=>e.scrollWidth<=innerWidth+1));
  }
  assert.equal(new Set(Object.values(mapById)).size,9);assert.equal(mapById[6],mapById[8]);assert(mapById[3].includes('search'));
  assert.deepEqual(errors,[]);assert.deepEqual(mutations,[]);await p.close();console.log('PASS photo opens exact same branch details + Maps under call for all 10 IDs, keyboard/return/closure guard',width,lang)
 }
}finally{await browser.close()}})().catch(e=>{console.error(e.stack);process.exitCode=1});
