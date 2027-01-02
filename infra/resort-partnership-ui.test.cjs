// Real built clean URLs; no network calls to external providers or write requests.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const base=process.env.BRAND_URL||'http://127.0.0.1:4287';assert(/^http:\/\/127\.0\.0\.1:\d+$/.test(base))
const output=process.env.QA_SCREENSHOTS
;(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',headless:true,args:['--no-sandbox']});try{
 for(const [width,lang,navLabel] of [[1440,'vi','Hợp tác - Thương mại'],[390,'vi','Hợp tác - Thương mại'],[768,'en','Partnerships & Trade'],[360,'zh','合作与商务']]){
  const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'}),errors=[],writes=[],external=[]
  p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>{const u=r.request();if(u.url()==='https://zalo.salalananh.com/api/public/directory'){assert.equal(u.method(),'GET');assert(!u.headers().authorization);return r.fulfill({status:503,headers:{'access-control-allow-origin':'*'},body:''})}if(!['GET','HEAD'].includes(u.method())){writes.push(u.url());return r.abort()}if(!u.url().startsWith(base+'/')){external.push(u.url());return r.abort()}return r.continue()})
  const l=s=>p.locator(s),url=(route)=>base+route+'?lang='+lang
  const overflow=()=>p.evaluate(()=>document.body.scrollWidth<=innerWidth+1)
  const assets=async()=>p.locator('main img[src]').evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>{i.loading='eager';return i.decode().catch(()=>{})}));return imgs.filter(i=>!i.naturalWidth).map(i=>i.getAttribute('src'))})
  const capture=async(name)=>{if(output){fs.mkdirSync(output,{recursive:true});await p.screenshot({path:path.join(output,name+'-'+width+'-'+lang+'.png'),fullPage:true})}}
  let r=await p.goto(url('/resort'),{waitUntil:'domcontentloaded'});assert.equal(r.status(),200)
  await l('.rHero h1').waitFor()
  assert.equal(await l('main h1').count(),1);assert.equal(await l('.rConceptGrid article').count(),3);assert.equal(await l('.rProject').count(),2)
  assert.equal(await l('.rProject .resortMockupFrame').count(),2);assert.equal(await l('#resort img[src*="-mockup.webp"]').count(),2);assert.equal(await l('.rReference img[src*="gallery-hotel-10"]').count(),1);assert.equal(await l('.rStatus strong').innerText(),'2027')
  assert.equal(await l('.airportGrowthGrid article').count(),3);assert.equal(await l('.airportGrowthStats div').count(),2)
  assert.equal(await l('.airportGrowthStats a[href^="https://caa.gov.vn"]').count(),1);assert.equal(await l('.airportGrowthStats a[href^="https://vietnamtourism.gov.vn"]').count(),1)
  assert.equal(await l('.airportGrowthCta').getAttribute('href'),'/hop-tac-thuong-mai'+(lang==='vi'?'':'?lang='+lang)+'#airport-resort-partnership')
  assert(!/Sala Lan Anh/i.test(await l('.rHero h1').innerText()))
  assert.equal(await l('#resort form').count(),0);assert.deepEqual(await assets(),[]);assert(await overflow());await capture('resort')
  assert.equal(await l('.rGallery').count(),0)
  assert.equal(await l('.rHeroStatus').count(),1)
  assert.equal(await l('.rIndex a').count(),4)
  for(const [id,name] of [['long-an','Long An Resort'],['phu-my','Phú Mỹ Resort']]){
   const button=l('[data-resort-image="'+id+'"]')
   await button.click();await l('.rImageDialog[open]').waitFor()
   assert.equal(await l('#rImageTitle').innerText(),name)
   assert.equal(await l('.rImageDialog img').getAttribute('src'),'media/resort-'+id+'-mockup.webp')
   await l('.rImageDialog img').evaluate(x=>x.decode())
   assert(await l('.rImageDialog p').isVisible())
   await p.keyboard.press('Escape');await l('.rImageDialog[open]').waitFor({state:'hidden'})
   assert(await button.evaluate(x=>x===document.activeElement))
  }
  // Global navigation replacement and old franchise route preserved.
  if(width<=1150)await l('#menu').click()
  await l('#siteNav .discover:not(.policyDiscover) summary').click()
  const nav=l('#siteNav .discover:not(.policyDiscover) a').filter({hasText:navLabel})
  assert.equal(await nav.count(),1);assert.equal(await nav.getAttribute('href'),'/hop-tac-thuong-mai'+(lang==='vi'?'':'?lang='+lang))
  await nav.click();await l('#commercialPartnership .pHero h1').waitFor()
  assert.equal(await l('.pPillar').count(),5);assert.equal(await l('.airportGrowthGrid article').count(),3)
  assert.equal(await l('#franchise a').getAttribute('href'),'/nhuong-quyen'+(lang==='vi'?'':'?lang='+lang))
  assert.equal(await l('.pContact a[href="mailto:info@salalananh.com"]').count(),1);assert.equal(await l('.pContact a[href="tel:+84898682868"]').count(),1)
  assert.equal(await l('#commercialPartnership form').count(),0)
  assert.equal(await l('#contact .footerDiscover a').filter({hasText:navLabel}).count(),1)
  assert.equal(await l('link[rel=canonical]').getAttribute('href'),'https://salalananh.com/hop-tac-thuong-mai')
  assert.deepEqual(await assets(),[]);assert(await overflow());await capture('partner')
  await l('#franchise a').click();await l('#partnership .cover h1').waitFor()
  assert.equal(await l('link[rel=canonical]').getAttribute('href'),'https://salalananh.com/nhuong-quyen')
  assert(await l('#partnership .cover a[href^="/hop-tac-thuong-mai"]').isVisible())
  assert.equal(await l('#standards').count(),1);assert.equal(await l('#profile').count(),1);assert.equal(await l('#guide').count(),1)
  const careerLink=l('#contact .footAreas a[href^="/dong-hanh"]');assert.equal(await careerLink.count(),1)
  await careerLink.click();await l('#careers h1').waitFor();assert.equal(await l('.careerGrid article').count(),6)
  assert.equal(await l('#careers form').count(),0);assert.equal(await l('.careerContact a[href^="mailto:info@salalananh.com?subject="]').count(),1)
  assert.equal(await l('link[rel=canonical]').getAttribute('href'),'https://salalananh.com/dong-hanh')
  assert.deepEqual(await assets(),[]);assert(await overflow());await capture('career')
  assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);assert.deepEqual(external,[])
  await p.close();console.log('PASS resort and partnership navigation, all claims/status, images, legacy franchise, no writes',width,lang)
 }
 const raw=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:900}})
 for(const route of ['/resort','/hop-tac-thuong-mai','/nhuong-quyen','/dong-hanh']){await raw.goto(base+route,{waitUntil:'domcontentloaded'});assert(await raw.locator('main h1').isVisible());assert(await raw.locator('.seoIntentFallback').isVisible())}
 await raw.goto(base+'/',{waitUntil:'domcontentloaded'});assert(await raw.locator('a[href="/hop-tac-thuong-mai"]').count()>0);assert.equal(await raw.locator('a[href="/nhuong-quyen"]').count(),0);await raw.close();console.log('PASS no-JavaScript fallback on all three clean routes and homepage')
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
