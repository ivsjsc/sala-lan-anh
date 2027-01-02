// Property details are descriptive only; no live availability or reservation mutation.
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const base=process.env.BRAND_URL||'http://127.0.0.1:4286';assert(/^http:\/\/127\.0\.0\.1:\d+$/.test(base))
;(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',headless:true,args:['--no-sandbox']});try{
for(const [width,lang] of [[1440,'vi'],[390,'vi'],[768,'en'],[360,'zh']]){
 const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'}),errors=[],writes=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))writes.push(r.url())});await p.route('**/*',r=>r.request().url().startsWith(base+'/')&&['GET','HEAD'].includes(r.request().method())?r.continue():r.abort())
 for(const id of [3,10,12,16]){
  await p.goto(base+'/?lang='+lang+'&hotel='+id+'#book',{waitUntil:'domcontentloaded'})
  await p.locator('#chosenStay [data-property-detail]').click()
  const d=p.locator('dialog .room-detail'),txt=await d.innerText();assert.equal(await d.getAttribute('data-property-id'),String(id))
  assert(!txt.includes('Chưa có thông tin xác minh'));assert(!txt.includes('158 Trần Văn Ơn'));if(id===3){assert.equal(await d.locator('.pmsClosed,.otaLink,a.cta[href*="#book"]').count(),0);assert(await d.locator('.receptionCall').isVisible());assert.equal(await d.locator('.room-thumb').count(),9)}else{assert(await d.locator('.pmsClosed').isDisabled());assert(await d.locator('.room-fact').count()>=12)}
  if(id===3){assert(!/1[.,]060[.,]000/.test(txt));assert(txt.includes('Nguyễn Hữu Cảnh'));assert(!txt.includes('46 m²'))}
  else{assert(txt.includes('46')&&txt.includes('50'));assert(txt.includes('14:00')&&txt.includes('12:00'));assert(/1[.,]190[.,]000/.test(txt));assert(txt.includes('Booking.com'));assert((await d.locator('.room-fact').allTextContents()).some(x=>x.includes('4')&&(lang==='vi'?x.includes(id===12?'tầng 1–4':'1 trệt và 3 lầu'):lang==='en'?x.includes(id===12?'floors 1–4':'ground floor'):x.includes('4 层'))))}
  // Home and hotels routes share one authoritative presentation.
  await p.locator('#close').click();await p.goto(base+'/khach-san?lang='+lang,{waitUntil:'domcontentloaded'});await p.locator('[data-branch-card="'+id+'"] h3 button').click();const d2=p.locator('dialog .room-detail');assert.equal(await d2.getAttribute('data-property-id'),String(id));if(id===3){assert.equal(await d2.locator('.pmsClosed,.otaLink').count(),0);assert.equal(await d2.locator('.room-thumb').count(),9)}else{assert(/46/.test(await d2.innerText()));assert(await d2.locator('.pmsClosed').isDisabled());}await p.locator('#close').click()
 }
 assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth+1));await p.close();console.log('PASS property refs both entry points, source data, closure and no mutations',width,lang)
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
