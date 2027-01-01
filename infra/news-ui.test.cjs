// Browser checks run only on local loopback and block external navigation/writes.
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),base=process.env.BRAND_URL||'http://127.0.0.1:4271',fixture=process.env.NEWS_TEST_FIXTURE==='1'
assert(/^http:\/\/127\.0\.0\.1:\d+$/.test(base))
;(async()=>{const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'});try{
 for(const [width,lang] of [[375,'vi'],[1440,'en'],[360,'zh'],[768,'vi'],[1160,'en']]){
 const p=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'}),errors=[],mutations=[]
 await p.route('**/*',r=>r.request().url().startsWith(base+'/')&&['GET','HEAD'].includes(r.request().method())?r.continue():r.abort());p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))mutations.push(r.url())})
 const l=s=>p.locator(s)
 const home=await p.goto(base+'/?lang='+lang,{waitUntil:'domcontentloaded'});assert.equal(home.status(),200);const nav=l('#siteNav a[href^="/tin-tuc"]');assert.equal(await nav.count(),1)
 if(width<=1150)await l('#menu').click()
 await nav.click();assert(p.url().includes('/tin-tuc'));assert(await l('main h1').isVisible());assert.equal(await l('link[rel=canonical]').getAttribute('href'),'https://salalananh.com/tin-tuc');assert(await l('header .brand img').evaluate(i=>i.getAttribute('src')==='/sala5.jpg'))
 if(!fixture){assert(await l('.newsEmpty').isVisible());assert.equal(await l('.newsCard').count(),0);assert.equal(await l('meta[name=robots]').getAttribute('content'),'noindex,follow');assert(await l('.newsEmpty a[href^="/khach-san"]').isVisible())}
 else{
  assert.equal(await l('.newsCard').count(),3);assert(await l('.newsMasthead h1').isVisible());assert.equal(await l('.newsSearch').count(),1);if(width===1440||width===375)await p.screenshot({path:'news-listing-test-'+width+'.png',fullPage:false})
  await l('.newsCategories [data-category="business"]').click();assert.equal(await l('.newsCard').count(),1);assert.equal(await l('.newsCard').getAttribute('data-category'),'business')
  await l('.newsSearch').fill('not-found-test');assert.equal(await l('.newsCard').count(),0);assert(await l('.newsResultStatus').isVisible())
  await l('.newsSearch').fill('');await l('.newsCategories [data-category="all"]').click();assert.equal(await l('.newsCard').count(),3)
  const card=l('.newsCard [href*="test-bai-viet-mot"]').first();await card.click();await l('.newsArticle h1').waitFor();assert(p.url().includes('/tin-tuc/test-bai-viet-mot'))
  assert.equal(await l('link[rel=canonical]').getAttribute('href'),'https://salalananh.com/tin-tuc/test-bai-viet-mot');assert.equal(await l('meta[property="og:title"]').getAttribute('content'),'TEST — Tiêu đề chia sẻ')
  assert.equal(await l('meta[property="og:image"]').getAttribute('content'),'https://salalananh.com/media/catalog-hotel-12-exterior.webp')
  assert(await l('.newsArticleCover img').evaluate(i=>i.complete&&i.naturalWidth>0));assert(await l('.newsProse p').count()>0);assert(await l('.newsShare button').isVisible())
  // This fixture has VI/EN only; ZH falls back explicitly and canonical never changes.
  if(lang==='zh')assert(await l('.newsLanguageNote').isVisible())
  const share=await l('meta[property="og:title"]').getAttribute('content');await l('#lang').selectOption('vi');assert.equal(await l('meta[property="og:title"]').getAttribute('content'),share);assert.equal(await l('link[rel=canonical]').getAttribute('href'),'https://salalananh.com/tin-tuc/test-bai-viet-mot')
  assert(!(await l('.newsArticle').evaluate(e=>e.querySelector('[onerror],script')!==null)))
 }
 assert(await l('body').evaluate(b=>b.scrollWidth<=innerWidth+1),'horizontal overflow '+width);assert.deepEqual(errors,[]);assert.deepEqual(mutations,[])
 if(width===375||width===1440)await p.screenshot({path:(fixture?'news-article-test-':'news-empty-')+width+'.png',fullPage:false})
 await p.close();console.log('PASS',fixture?'fixture':'empty','news entry/navigation/search/share/SEO/no external writes',width,lang)
 }
 if(fixture){const p=await browser.newPage({javaScriptEnabled:false,viewport:{width:375,height:850}});let r=await p.goto(base+'/tin-tuc/test-bai-viet-mot');assert.equal(r.status(),200);assert(await p.locator('main h1').isVisible());assert(await p.locator('main .newsProse p').first().isVisible());assert.equal(await p.locator('meta[property="og:title"]').getAttribute('content'),'TEST — Tiêu đề chia sẻ');await p.close();console.log('PASS no-JS direct HTTP article')}
 }finally{await browser.close()}})().catch(e=>{console.error(e.stack);process.exitCode=1});
