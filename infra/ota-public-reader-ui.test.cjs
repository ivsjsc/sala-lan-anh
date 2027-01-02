const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),assert=require('node:assert/strict'),fs=require('node:fs')
const base=process.env.BRAND_URL;if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(base))throw Error('Isolated test only')
const ids=[3,10,12,16,18,1,5,6,8,11],busy=[3,1,5,6,8,11,18]
const links={3:['https://www.agoda.com/vi-vn/sala-lan-anh-long-thanh/hotel/long-thanh-vn.html','https://www.booking.com/hotel/vn/sala-lan-anh-3-long-thanh.vi.html'],10:['https://www.agoda.com/vi-vn/cong-ty-tnhh-tm-dv-sala-lan-anh-luxury/hotel/ho-chi-minh-city-vn.html','https://www.booking.com/hotel/vn/sala-lan-anh-10-stc-long-thanh.vi.html'],12:['https://www.booking.com/hotel/vn/sala-lan-anh-12-stc-long-thanh.vi.html'],16:['https://www.booking.com/hotel/vn/sala-lan-anh-16-stc-long-thanh.vi.html']}
const seed={schemaVersion:1,version:1,publishedAt:'2027-01-01T00:00:00Z',properties:ids.map(id=>({id:String(id),operationStatus:busy.includes(id)?'renovation':'unspecified',channels:(busy.includes(id)?[]:links[id]||[]).map(url=>({platform:url.includes('agoda.com')?'Agoda':'Booking.com',url,verified:true}))}))}
const actual=process.env.OTA_TEST_FIXTURE?JSON.parse(fs.readFileSync(process.env.OTA_TEST_FIXTURE,'utf8')):seed
;(async()=>{let n=0;const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'});try{
for(const [width,lang] of [[375,'vi'],[1440,'en'],[360,'zh'],[768,'vi']]){
 const p=await b.newPage({viewport:{width,height:850}}),errors=[],mutations=[]
 let mode='positive',requests=0
 const expected=id=>busy.includes(id)?[]:mode==='positive'?actual.properties.find(x=>x.id===String(id)).channels.map(c=>c.url):['wrong','offline','missing','timeout'].includes(mode)||(mode==='remove'&&id===10)?[]:links[id]||[]
 await p.route('**/*',async r=>{
 const req=r.request(),url=new URL(req.url())
 if(!['GET','HEAD'].includes(req.method())){mutations.push(req.url());return r.abort()}
 if(url.origin!==base)return r.abort()
 if(url.pathname==='/api/public/catalog')return r.fulfill({status:200,contentType:'application/json',body:'{"schemaVersion":1,"version":0,"publishedAt":null,"properties":[]}'})
 if(url.pathname==='/api/public/ota'){
  requests++;assert.equal(req.method(),'GET');assert(!req.headers().authorization);assert(!req.headers().cookie)
  let f=JSON.parse(JSON.stringify(mode==='positive'?actual:seed))
  if(mode==='offline')return r.abort();if(mode==='missing')return r.fulfill({status:404,body:'missing'});if(mode==='timeout'){await new Promise(resolve=>setTimeout(resolve,1800));return r.abort().catch(()=>{})}
  if(mode==='empty')f={schemaVersion:1,version:0,publishedAt:null,properties:[]}
  if(mode==='wrong')f.properties.find(x=>x.id==='12').channels[0].url=links[16][0]
  if(mode==='remove'){f.properties.find(x=>x.id==='10').channels=[];await new Promise(resolve=>setTimeout(resolve,150))}
  return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(f)})
 }
 return r.continue()})
 p.on('pageerror',e=>errors.push(e.message))
 const verify=async id=>{
   const group=p.locator('dialog[open] .bookingChannels');await group.waitFor();assert.equal(await group.getAttribute('data-hotel'),String(id))
   await p.waitForFunction(()=>!document.querySelector('#content .otaListingNotice')?.textContent.match(/Đang tải|Loading reviewed|正在加载/))
   assert.deepEqual(await group.locator('.otaLink').evaluateAll(a=>a.map(e=>e.getAttribute('href'))),expected(id), JSON.stringify(await p.evaluate(()=>({pending:otaLookupPending,reviewed:reviewedOtaListings&&Array.from(reviewedOtaListings)}))))
   assert.equal(await group.locator('a.receptionCall').getAttribute('href'),'tel:+84898682868');assert.equal(await group.locator('.branchMapAction').count(),1)
   if(busy.includes(id))assert.equal(await group.locator('.pmsClosed').count(),0);else assert(await group.locator('.pmsClosed').isDisabled())
   assert.equal(await group.locator('a[href*="pms.salalananh.com"],a[href*="searchresults.html"]').count(),0)
   n++
 }
 for(const id of ids){await p.goto(base+'/?lang='+lang+'&hotel='+id+'#book',{waitUntil:'domcontentloaded'});if(busy.includes(id))await p.locator('#book').dispatchEvent('submit');else await p.locator('#book .cta').click();await verify(id)
 if(!busy.includes(id)){await p.locator('dialog button.stay-action').first().click();await p.locator('dialog .room-detail').waitFor();await verify(id)}
 await p.locator('#close').click();await p.locator('#quickContact').click();await verify(id);await p.locator('#close').click()}
 for(const m of ['empty','wrong','remove','offline','missing','timeout']){mode=m;await p.goto(base+'/?lang='+lang+'&hotel=10&qa='+m+'#book',{waitUntil:'domcontentloaded'});await p.locator('#book .cta').click();await verify(10);await p.locator('#close').click()}
 // Non-home finder uses same projection and does not depend on app.js.
 mode='positive';await p.goto(base+'/khach-san?lang='+lang,{waitUntil:'domcontentloaded'});await p.locator('#quickContact').click();await p.locator('[data-location]').selectOption('12');await verify(12)
 assert(requests>=17);assert.deepEqual(errors,[]);assert.deepEqual(mutations,[]);await p.close();console.log('PASS',width,lang,'all branches + fallback + authoritative removal + secondary page')
}
console.log('PASS '+n+' dialogs; no external navigation or writes')
}finally{await b.close()}})().catch(e=>{console.error(e.stack);process.exitCode=1})
