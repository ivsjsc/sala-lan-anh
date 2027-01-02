// QA: real built static pages, owner-approved exact assets, localized claims, no external writes.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const base=process.env.BRAND_URL||'http://127.0.0.1:4297';assert(/^http:\/\/127\.0\.0\.1:\d+$/.test(base))
const assets=['long-an','phu-my'].map(id=>`media/resort-${id}-mockup.webp`)
const copy={vi:'Hình minh họa dự án dự kiến · Chưa mở bán, không nhận cọc',en:'Planned project illustration · No bookings or deposits',zh:'拟议项目示意图 · 尚不接受预订或订金'}
const sections=[['/','#resorts','#resorts .resortMockupCard'],['/resort','#projects','#projects .resortMockupFrame'],['/hop-tac-thuong-mai','.pProject','.pProjects .resortMockupCard']]
;(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',headless:true,args:['--no-sandbox']});try{
 for(const width of [1440,360])for(const lang of ['vi','en','zh']){
  const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'}),errors=[],writes=[]
  p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>{const u=r.request();if(u.method()!=='GET'&&u.method()!=='HEAD'){writes.push(u.url());return r.abort()}if(!u.url().startsWith(base+'/'))return r.abort();return r.continue()})
  for(const [route,section,cards] of sections){
   const response=await p.goto(base+route+'?lang='+lang,{waitUntil:'domcontentloaded'});assert.equal(response.status(),200)
   const area=p.locator(section),panels=p.locator(cards);await panels.nth(1).waitFor();assert.equal(await panels.count(),2)
   for(let i=0;i<2;i++){
    const card=panels.nth(i),img=card.locator('.resortMockupVisual img'),label=card.locator('.resortMockupLabel');assert.equal(await img.count(),1);assert.equal(await img.getAttribute('src'),assets[i]);assert.equal(await label.innerText(),copy[lang]);assert(await label.isVisible())
    await img.evaluate(async x=>{x.loading='eager';await x.decode()});assert.deepEqual(await img.evaluate(x=>[x.naturalWidth,x.naturalHeight]),[1344,1792]);assert.equal((await p.request.get(base+'/'+assets[i])).status(),200)
    assert(await card.evaluate(x=>{const image=x.querySelector('.resortMockupVisual'),label=x.querySelector('.resortMockupLabel');const a=image.getBoundingClientRect(),b=label.getBoundingClientRect(),c=x.getBoundingClientRect();return a.width>0&&a.height>0&&b.height>0&&b.width<=c.width+1&&b.bottom<=c.bottom+1&&b.top>=a.bottom-1&&c.left>=-1&&c.right<=innerWidth+1}),`${route} ${lang} ${width} visual/label bounds`)
    if(route!=='/resort')assert.equal(await card.getAttribute('href'),'/resort'+(lang==='vi'?'':'?lang='+lang)+'#'+['long-an','phu-my'][i])
   }
   if(route==='/resort'){assert.equal(await p.locator('#long-an .rTextLink[href="#interest"]').count(),1);assert.equal(await p.locator('#phu-my .rTextLink[href="#interest"]').count(),1);assert.equal(await p.locator('.rReference img[src*="gallery-hotel-10-lobby-overview"]').count(),1);assert.equal(await p.locator('#resort form').count(),0)}
   assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth+1),`${route} ${lang} ${width} horizontal overflow`)
   if(process.env.QA_SCREENSHOTS){fs.mkdirSync(process.env.QA_SCREENSHOTS,{recursive:true});await area.screenshot({path:path.join(process.env.QA_SCREENSHOTS,`${route==='/'?'home':route.slice(1)}-${lang}-${width}.png`)})}
  }
  assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);await p.close();console.log(`PASS all three localized sections, exact image decode/HTTP200, link/label bounds, no overflow or writes ${lang} ${width}`)
 }
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
