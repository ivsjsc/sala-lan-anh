const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const base=process.env.BRAND_URL||'http://127.0.0.1:4285'
assert(/^http:\/\/127\.0\.0\.1:\d+$/.test(base),'local QA only')
;(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']})
 try{
  for(const [width,lang] of [[375,'vi'],[1440,'en'],[360,'zh'],[768,'vi']]){
   const p=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce',hasTouch:true}),errs=[],outside=[]
   p.on('pageerror',e=>errs.push(e.message))
   await p.route('**/*',r=>{if(r.request().url()==='https://zalo.salalananh.com/api/public/directory'){assert.equal(r.request().method(),'GET');assert(!r.request().headers().authorization);return r.fulfill({status:503,headers:{'access-control-allow-origin':'*'},body:''})}if(!r.request().url().startsWith(base)){outside.push(r.request().url());return r.abort()}return r.continue()})
   await p.goto(base+'/?lang='+lang,{waitUntil:'domcontentloaded'})
   const l=s=>p.locator(s)
   await l('#contact .branchRow').first().waitFor()
   assert.equal(await l('#contact .branchRow').count(),10)
   const destinations=['ve-chung-toi','hop-tac-thuong-mai','dong-hanh','tin-tuc','sala-coffee','khach-san','massage','lan-anh-club-pickleball','mua-sam','corporate-stays','resort']
   const suffix=lang==='vi'?'':'?lang='+lang
   assert.deepEqual(await l('#contact .footAreas a').evaluateAll(es=>es.map(x=>x.getAttribute('href'))),destinations.map(key=>'/'+key+suffix))
   assert.deepEqual(await l('#contact .hotelEmails a').evaluateAll(es=>es.map(x=>x.getAttribute('href'))),['mailto:salalananhhotel@gmail.com','mailto:info@salalananh.com'])
   assert.deepEqual(await l('#contact .social a').evaluateAll(es=>es.map(x=>x.href)),['https://www.facebook.com/salalananh/','https://linkedin.com/company/salalananh','https://zalo.me/1886389659070157583'])
   assert(await l('#contact a[href="tel:+84898682868"]').count()===1)
   assert(await l('#contact').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
   assert(await l('body').evaluate(el=>el.scrollWidth<=innerWidth+1))
   assert.equal(await l('html').evaluate(el=>getComputedStyle(el).scrollBehavior),'auto')
   assert.equal(await l('.footerDiscover a').first().evaluate(el=>getComputedStyle(el).transitionDuration),'0s')
   assert.equal(await l('#heroFilm').getAttribute('src'),null)
   await l('.footerPrivacy summary').tap();assert(await l('.footerPrivacy p').isVisible())
   await l('.gallery button').first().tap();await l('dialog.photo[open]').waitFor()
   const prior=await l('dialog.photo img').getAttribute('src')
   await p.keyboard.press('ArrowRight');const next=await l('dialog.photo img').getAttribute('src');assert.notEqual(next,prior)
   await l('dialog.photo img').dispatchEvent('pointerdown',{pointerType:'touch',isPrimary:true,pointerId:1,clientX:200,clientY:150})
   await l('dialog.photo img').dispatchEvent('pointerup',{pointerType:'touch',isPrimary:true,pointerId:1,clientX:90,clientY:154})
   assert.notEqual(await l('dialog.photo img').getAttribute('src'),next)
   const after=await l('dialog.photo img').getAttribute('src')
   await l('dialog.photo img').dispatchEvent('pointerdown',{pointerType:'touch',isPrimary:true,pointerId:2,clientX:200,clientY:90})
   await l('dialog.photo img').dispatchEvent('pointerup',{pointerType:'touch',isPrimary:true,pointerId:2,clientX:195,clientY:220})
   assert.equal(await l('dialog.photo img').getAttribute('src'),after)
   await p.keyboard.press('Escape')
   assert.deepEqual(outside,[]);assert.deepEqual(errs,[])
   await p.addStyleTag({content:'header,.quickActions{visibility:hidden!important}'});await l('#contact').screenshot({path:'../ux-footer-'+width+'-'+lang+'.png'})
   await p.close();console.log('PASS footer, 10 properties, contacts, swipe/keyboard/reduced motion',width,lang)
  }
  for(const [name,lang] of [['khach-san','vi'],['massage','en'],['lan-anh-club-pickleball','zh']]){
   const p=await browser.newPage({viewport:{width:375,height:850},reducedMotion:'reduce'}),external=[]
   await p.route('**/*',r=>{if(r.request().url()==='https://zalo.salalananh.com/api/public/directory'){assert.equal(r.request().method(),'GET');assert(!r.request().headers().authorization);return r.fulfill({status:503,headers:{'access-control-allow-origin':'*'},body:''})}if(!r.request().url().startsWith(base)){external.push(r.request().url());return r.abort()}return r.continue()})
   await p.goto(base+'/'+name+'.html?lang='+lang);const gate=p.locator('[data-video-load]')
   await gate.waitFor();assert.equal(await p.locator('.film iframe').count(),0);assert.deepEqual(external,[])
   assert.equal(await p.locator('.film a[href^="https://www.youtube.com/watch"]').count(),1)
   await gate.focus();await p.keyboard.press('Enter');await p.locator('.film iframe').waitFor()
   assert.ok((await p.locator('.film iframe').getAttribute('src')).startsWith('https://www.youtube-nocookie.com/embed/'))
   await p.locator('[data-video-stop]').click();assert.equal(await p.locator('.film iframe').count(),0);assert(await gate.isVisible())
   await p.close();console.log('PASS YouTube explicit load/close',name,lang)
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
