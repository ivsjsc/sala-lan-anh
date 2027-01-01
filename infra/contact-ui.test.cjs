// Run against the isolated clean build, never a production mutation.
// Set PLAYWRIGHT_PATH to the installed Playwright package if needed; set BRAND_URL to the isolated build or approved preview.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),assert=require('node:assert/strict');
const base=process.env.BRAND_URL||'http://127.0.0.1:4271';
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(base)&&!/^https:\/\/[a-z0-9-]+\.salalananh-web\.pages\.dev$/.test(base))throw Error('Use isolated build or SaLa branch preview URL; never production');
const kept=['https://www.facebook.com/salalananh/','https://linkedin.com/company/salalananh','https://zalo.me/1886389659070157583'];
const emails=['mailto:salalananhhotel@gmail.com','mailto:info@salalananh.com'];
(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'});
 try{
  for(const [width,lang] of [[375,'vi'],[1440,'en'],[360,'zh'],[768,'vi']]){
   const p=await browser.newPage({viewport:{width,height:850}}),errors=[],mutations=[];
   p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))errors.push(r.url())});p.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))mutations.push(r.url())});
   await p.goto(base+'/?lang='+lang+'&hotel=3#book',{waitUntil:'domcontentloaded'});
   const l=s=>p.locator(s),hrefs=async s=>l(s).evaluateAll(es=>es.map(e=>e.getAttribute('href')));
   assert.deepEqual(await hrefs('#contact .social a'),kept);assert.deepEqual(await hrefs('#contact .hotelEmails a'),emails);
   assert.equal(await l('#contact .social svg').count(),3);assert.equal(await l('#contact a[href="tel:+84898682868"]').count(),1);
   await l('#quickContact').click();assert(await l('dialog[open]').isVisible());
   assert.deepEqual(await hrefs('dialog .social a'),kept);assert.deepEqual(await hrefs('dialog .hotelEmails a'),emails);
   assert(await l('dialog').evaluate(d=>d.scrollWidth<=d.clientWidth+1),'contact dialog overflow '+width);
   assert(await l('dialog a[href^="https://www.google.com/maps/search/"]').count()>0);
   await l('#close').click();
   await l('#book .cta').click();assert.deepEqual(await hrefs('dialog .social a'),kept);
   const href=await l('dialog a[href^="mailto:"]').first().getAttribute('href');assert(href.startsWith(emails[0]+'?'),href);
   assert.equal(await l('dialog a[href*="#stay?"]').count(),0);
   await l('dialog button.stay-action').first().click();await l('dialog .room-detail').waitFor();
   const text=await l('dialog .room-detail').innerText();assert(text.includes('Nguyễn Hữu Cảnh')&&text.includes('Long Thành')&&!text.includes('158 Trần Văn Ơn'));
   assert(await l('dialog a[href^="https://www.google.com/maps/search/"]').count()>0);
   assert(await l('dialog').evaluate(d=>d.scrollWidth<=d.clientWidth+1),'property dialog overflow '+width);
   assert(await l('body').evaluate(b=>b.scrollWidth<=innerWidth+1),'page overflow '+width);
   await p.close();assert.deepEqual(errors,[]);assert.deepEqual(mutations,[]);
   console.log('PASS contact UI and verified Hotel03',width,lang);
  }
  const p=await browser.newPage({viewport:{width:1440,height:900}});
  for(const page of ['ve-chung-toi.html','resort.html','nhuong-quyen.html']){
   await p.goto(base+'/'+page+'?lang=en',{waitUntil:'domcontentloaded'});
   assert.equal(await p.locator('main .hotelEmails a[href="mailto:info@salalananh.com"]').count(),1,page);
   assert.equal(await p.locator('footer .hotelEmails a[href="mailto:info@salalananh.com"]').count(),1,page);
  }
  await p.close(); console.log('PASS secondary contact surfaces');
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
