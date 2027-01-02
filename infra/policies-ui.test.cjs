// Isolated Pages-compatible preview only. No customer data or transactions.
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const base=process.env.BRAND_URL||'http://127.0.0.1:4299';assert(/^http:\/\/127\.0\.0\.1:\d+$/.test(base));
const routes=['chinh-sach-bao-mat','giai-quyet-khieu-nai','gia-va-thanh-toan','dieu-kien-dat-phong','huy-phong-va-hoan-tien'];
(async()=>{const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox']}:{channel:process.env.BROWSER_CHANNEL||'msedge'});
try{
 for(const width of [360,768,1440]){
  const p=await browser.newPage({viewport:{width,height:850},javaScriptEnabled:false,reducedMotion:'reduce'});
  await p.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
  for(const route of routes){
   const r=await p.goto(base+'/'+route,{waitUntil:'domcontentloaded'});assert.equal(r.status(),200,route);
   assert(await p.locator('h1').isVisible());assert.equal(await p.locator('html').getAttribute('lang'),'vi');
   assert.equal(await p.locator('.policyNav a').count(),5);
   assert.equal(await p.locator('.policyNav a[aria-current=page]').getAttribute('href'),'/'+route);
   assert(await p.locator('.policyOperator').isVisible());
   assert(await p.locator('body').evaluate(b=>b.scrollWidth<=innerWidth+1),route+' '+width);
   assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'),'https://salalananh.com/'+route);
   await p.locator('.policyToc a').first().click();assert(p.url().endsWith('#muc-1'));
   if(route===routes[0]&&[360,1440].includes(width)&&process.env.QA_SCREENSHOTS)await p.screenshot({path:process.env.QA_SCREENSHOTS+'/policy-'+width+'.png'});
  }
  await p.close();console.log('PASS 5/5 no-JS legal pages and section links at '+width);
 }
 for(const [width,lang] of [[375,'vi'],[1440,'en'],[360,'zh']]){
  const p=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'}),errors=[],mutations=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))mutations.push(r.url())});
  await p.route('**/*',r=>{
   const u=new URL(r.request().url());
   if(r.request().url()===base+'/api/public/ota')return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({schemaVersion:1,version:0,publishedAt:null,properties:[]})});
   return r.request().url().startsWith(base+'/')&&['GET','HEAD'].includes(r.request().method())?r.continue():r.abort();
  });
  await p.goto(base+'/?lang='+lang+'&hotel=10#book',{waitUntil:'domcontentloaded'});
  const footer=p.locator('.footerPolicies > div a');assert.equal(await footer.count(),5);
  assert.deepEqual(await footer.evaluateAll(els=>els.map(e=>e.getAttribute('href'))),routes.map(k=>'/'+k));
  assert(await p.locator('#contact').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await p.locator('#book .cta').click();const modal=p.locator('dialog[open] .bookingChannels');
  await modal.waitFor();assert(await modal.locator('.pmsClosed').isDisabled());assert.equal(await modal.locator('.bookingPolicyLinks a').count(),4);
  const [popup]=await Promise.all([p.waitForEvent('popup'),modal.locator('.bookingPolicyLinks a').first().click()]);
  await popup.waitForLoadState('domcontentloaded');assert(popup.url().includes('/dieu-kien-dat-phong'));assert(await popup.locator('h1').isVisible());await popup.close();
  assert(await modal.locator('.pmsClosed').isDisabled());await p.locator('#close').click();
  await p.goto(base+'/corporate-stays?lang='+lang+'#quote',{waitUntil:'domcontentloaded'});
  const consent=p.locator('#quoteForm [name=consent]');assert(await consent.isVisible());assert(!(await consent.isChecked()));
  assert.equal(await p.locator('.enquiryPolicy a').getAttribute('href'),'/chinh-sach-bao-mat');
  assert.deepEqual(errors,[]);assert.deepEqual(mutations,[]);await p.close();
  console.log('PASS footer, booking links/disabled checkout, separate enquiry privacy link '+lang+' '+width);
 }
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
