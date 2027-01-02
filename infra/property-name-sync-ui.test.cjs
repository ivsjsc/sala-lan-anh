// Local test exclusively uses synthetic Admin title responses. No production writes.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const ids=['3','10','12','16','18','1','5','6','8','11'],closed=['3','1','5','6','8','11','18'];
const endpoint='https://zalo.salalananh.com/api/public/directory';
const title='TEST — Khách sạn Ánh Dương & Hội nghị';
const injected='<img src=x onerror="window.nameInjected=1">';
const root=path.join(__dirname,'../public-site');
const makePayload=()=>({schemaVersion:1,directory:{ids,titles:Object.fromEntries(ids.map(id=>[id,id==='10'?title:id==='12'?injected:'TEST Hotel '+id])),dataState:{identity:'legacy-verified'},bookingEnabled:false}});
const v0={schemaVersion:1,version:0,publishedAt:null,properties:[]};
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2'};
const s=http.createServer((req,res)=>{let p=new URL(req.url,'http://localhost').pathname;if(p==='/')p='/index.html';if(!path.extname(p))p+='.html';const f=path.resolve(root,'.'+p);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});if(req.method==='HEAD')return res.end();fs.createReadStream(f).pipe(res)});
(async()=>{await new Promise(r=>s.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+s.address().port;const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox']});try{
 for(const [width,lang] of [[1440,'vi'],[390,'vi'],[768,'en'],[360,'zh']]){
  const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'}),errors=[],mutations=[];let reads=0;
  p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))mutations.push(r.url())});
  await p.route('**/*',async r=>{const u=r.request().url();if(u===endpoint){reads++;assert.equal(r.request().method(),'GET');assert(!r.request().headers().authorization);assert(!r.request().headers().cookie);return r.fulfill({json:makePayload(),headers:{'access-control-allow-origin':'*'}})}if(u.startsWith(base+'/api/'))return r.fulfill({json:v0});if(u.startsWith(base+'/'))return r.continue();return r.abort()});
  await p.goto(base+'/?hotel=10&lang='+lang,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(t=>document.querySelector('#areaDirectory [data-property-id="10"] h3')?.textContent===t,title);
  assert.equal(await p.locator('#chosenStay [data-sala-property-name]').textContent(),title);
  assert.equal(await p.locator('#contact [data-property-id="10"] strong').textContent(),title);
  for(const id of closed)assert(await p.locator('#areaDirectory [data-property-id="'+id+'"] [data-pick]').isDisabled());
  assert.equal(await p.locator('#areaDirectory [data-property-id="12"] h3').textContent(),injected);assert.equal(await p.locator('#areaDirectory [data-property-id="12"] h3 img').count(),0);
  assert.equal(await p.locator('#place').evaluate(x=>x.selectedIndex),1);
  await p.locator('#areaDirectory input').fill('anh duong');assert.equal(await p.locator('#areaDirectory .areaCard').count(),1);
  await p.locator('#areaDirectory [data-property-id="10"] [data-property-detail]').click();
  await p.locator('dialog .room-detail').waitFor();assert((await p.locator('dialog [data-sala-property-name="10"]').textContent()).includes(title));assert(await p.locator('dialog .pmsClosed').isDisabled());
  await p.locator('#close').click();
  // The selected name must remain literal in the enquiry dialog, even with markup-looking input.
  await p.evaluate(()=>selectHotel(12));await p.locator('#book button[type=submit],#book .cta').first().click();await p.locator('dialog.stay-results').waitFor();assert((await p.locator('dialog').textContent()).includes(injected));assert.equal(await p.evaluate(()=>window.nameInjected),undefined);assert(await p.locator('dialog .pmsClosed').isDisabled());await p.locator('#close').click();
  await p.goto(base+'/khach-san?lang='+lang,{waitUntil:'domcontentloaded'});await p.waitForFunction(t=>document.querySelector('[data-branch-card="10"] h3 [data-sala-property-name]')?.textContent===t,title);
  assert.equal(await p.locator('[data-branch-card="10"] .hotel-shot').count(),12);assert((await p.locator('[data-branch-card="10"] a.hotel-book').getAttribute('href')).includes('hotel=10#book'));
  assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth+1));
  await p.goto(base+'/corporate-stays?lang='+lang,{waitUntil:'domcontentloaded'});await p.waitForFunction(t=>document.querySelector('#contact [data-property-id="10"] strong')?.textContent===t,title);assert.equal(await p.locator('#contact [data-property-id="10"] strong').textContent(),title);
  assert.deepEqual(errors,[]);assert.deepEqual(mutations,[]);assert.equal(reads,3);
  console.log('PASS name sync, search, stable selection, protected booking, gallery/footers, literal HTML',width,lang);await p.close()
 }
 for(const mode of ['offline','malformed','unknown-id','too-large']){
  const p=await browser.newPage();await p.route('**/*',r=>{const u=r.request().url();if(u===endpoint){if(mode==='offline')return r.abort();const d=makePayload();if(mode==='malformed')delete d.directory.titles['10'];if(mode==='unknown-id'){d.directory.ids[0]='99'}if(mode==='too-large')d.directory.extra='x'.repeat(900001);return r.fulfill({json:d,headers:{'access-control-allow-origin':'*'}})}if(u.startsWith(base+'/api/'))return r.fulfill({json:v0});return u.startsWith(base+'/')?r.continue():r.abort()});
  await p.goto(base+'/',{waitUntil:'domcontentloaded'});await p.evaluate(()=>loadSharedPropertyNames());assert.equal(await p.locator('#areaDirectory [data-property-id="10"] h3').textContent(),'Hotel 10');assert.equal(await p.locator('#contact .branchRow').count(),10);await p.close();console.log('PASS fallback '+mode)
 }
}finally{await browser.close();s.close()}})().catch(e=>{console.error(e);s.close();process.exitCode=1});
