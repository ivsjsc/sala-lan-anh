const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const base=process.env.BRAND_URL||'http://127.0.0.1:4293'
assert(/^http:\/\/127\.0\.0\.1:\d+$/.test(base),'local QA only')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']})
 try{
  for(const width of [360,390,768,1151,1280,1440]) for(const [lang,label] of [['vi','Khách sạn'],['en','Hotels'],['zh','酒店']]){
   const p=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce',hasTouch:width<=768}),errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.fulfill({status:503,headers:{'access-control-allow-origin':'*'},body:''}))
   const suffix=lang==='vi'?'':'?lang='+lang, hotelPath='/khach-san'+suffix
   await p.goto(base+'/?lang='+lang,{waitUntil:'domcontentloaded'})
   const nav=p.locator('#siteNav'), priority=nav.locator('a.hotelPriority'), menu=p.locator('#menu'), dropdown=nav.locator('.discover:not(.policyDiscover)')
   await priority.waitFor({state:'attached'})
   const direct=await nav.locator(':scope > a').evaluateAll(es=>es.map(e=>e.getAttribute('href')))
   assert.equal(direct[0],'#top');assert.equal(direct[1],hotelPath)
   assert.equal(await priority.textContent(),label)
   assert.equal(await nav.locator('a[href="'+hotelPath+'"]').count(),1)
   assert.equal(await priority.getAttribute('aria-current'),null)
   const discover=await dropdown.locator('a').evaluateAll(es=>es.map(e=>e.getAttribute('href')))
   assert.deepEqual(discover,['sala-coffee','massage','lan-anh-club-pickleball','mua-sam','corporate-stays','resort','hop-tac-thuong-mai','dong-hanh'].map(key=>'/'+key+suffix).concat('#gallery','/help-center'+suffix))
   assert.equal(await p.locator('#contact .footAreas a[href="'+hotelPath+'"]').count(),1,'footer preserved')
   assert.equal(await p.locator('#explore a[href="'+hotelPath+'"]').count(),1,'explore cards preserved')
   if(width<=1320){
    assert(await menu.isVisible());await menu.focus();await p.keyboard.press('Enter');assert.equal(await menu.getAttribute('aria-expanded'),'true')
    assert.equal(await p.evaluate(()=>document.activeElement?.getAttribute('href')),'#top')
    await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>document.activeElement?.getAttribute('href')),hotelPath)
    await p.keyboard.press('Escape');assert.equal(await menu.getAttribute('aria-expanded'),'false')
    assert(await nav.isHidden());await menu.click()
   }else assert(await priority.isVisible())
   const noOverflow=await p.evaluate(()=>{
    const head=document.querySelector('header'),nav=document.querySelector('#siteNav'),a=document.querySelector('.actions')
    const r=nav.getBoundingClientRect(),ar=a.getBoundingClientRect(),b=document.querySelector('.brand').getBoundingClientRect()
    return {body:document.body.scrollWidth<=innerWidth+1,header:head.scrollWidth<=head.clientWidth+1,nav:nav.scrollWidth<=nav.clientWidth+1,desktop:innerWidth<=1320||(r.left>=b.right-1&&r.right<=ar.left+1)}
   });assert(noOverflow.body&&noOverflow.header&&noOverflow.nav&&noOverflow.desktop,JSON.stringify({width,lang,noOverflow}))
   await priority.focus();await p.keyboard.press('Enter')
   await p.waitForURL(u=>u.pathname==='/khach-san'&&u.search===suffix)
   await priority.waitFor({state:'attached'})
   assert.equal(await priority.getAttribute('aria-current'),'page')
   assert.equal(await nav.locator('.discover a[href="'+hotelPath+'"]').count(),0)
   if(width<=1320){assert.equal(await menu.getAttribute('aria-expanded'),'false');await menu.click()}
   const color=await priority.evaluate(e=>{let s=getComputedStyle(e);return {foreground:s.color,background:s.backgroundColor}})
   assert.equal(color.foreground,'rgb(9, 38, 59)');assert.equal(color.background,'rgb(234, 200, 141)')
   await dropdown.locator('summary').focus();await p.keyboard.press('Enter');assert(await dropdown.evaluate(x=>x.open))
   await p.keyboard.press('Escape');assert.equal(await dropdown.evaluate(x=>x.open),false)
   assert.equal(await p.locator('#bookNow').getAttribute('href'),'/'+suffix+'#book')
   assert.equal(await p.locator('#contact .footAreas a[href="'+hotelPath+'"]').count(),1)
   assert.equal(await p.locator('body').evaluate(x=>x.scrollWidth<=innerWidth+1),true)
   assert.deepEqual(errors,[])
   await p.close();console.log('PASS Hotels-first, locale, duplicate removal, keyboard, active style and geometry',width,lang)
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
