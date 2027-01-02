import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
import {validateNewsSnapshot,renderNewsListing,renderNewsArticle} from '../news/render.mjs'
const require=createRequire(import.meta.url),{chromium}=require('playwright')
const stamp='2026-12-30T00:00:00Z',feature='sala-lan-anh-hanh-trinh-luu-tru-va-phat-trien',lead='san-bay-long-thanh-cap-nhat-2027'
const locale=(title)=>({title,description:'Test-only description for accessibility and layout.',shareTitle:title,shareDescription:'Test-only share description.',blocks:[{type:'paragraph',text:'Synthetic local test fixture. Never deploy.'}]})
const mk=(slug,category,asset,title)=>({slug,category,authorLabel:'TEST',cover:{assetId:'test-fixture',url:'/media/'+asset,alt:{vi:'Ảnh thử',en:'Fixture image',zh:'测试图片'}},locales:{vi:locale(title),en:locale('TEST '+title),zh:locale('测试 '+title)},publishedAt:stamp,updatedAt:stamp})
const snapshot=validateNewsSnapshot({schemaVersion:1,version:1,publishedAt:stamp,articles:[
 mk(lead,'travel','news-photo-airport.webp','Sân bay Long Thành'),
 mk('dong-nai-cuoi-tuan-3-trai-nghiem','travel','news-photo-weekend.jpg','Cuối tuần ở Đồng Nai'),
 mk('cam-nang-vuon-quoc-gia-cat-tien','travel','news-photo-forest.webp','Khám phá Vườn quốc gia Cát Tiên'),
 mk('am-thuc-dong-nai-buoi-tan-trieu','travel','news-photo-food.webp','Hương vị Đồng Nai'),
 mk(feature,'sala','news-brand-cover.jpg','Sala Lan Anh – hành trình lưu trú và phát triển')
]})
if(process.env.NEWS_PUBLIC_FIXTURE){const actual=validateNewsSnapshot(JSON.parse(await readFile(process.env.NEWS_PUBLIC_FIXTURE,'utf8')));assert.equal(actual.articles.length,19);let n=0;for(const a of actual.articles){for(const l of ['vi','en','zh']){const html=renderNewsArticle(actual,a.slug,{lang:l});assert(html.includes('property="og:url" content="https://salalananh.com/tin-tuc/'+a.slug+(l==='vi'?'':'?lang='+l)+'"'));assert(html.includes('property="og:image"'));assert(html.includes('class="newsShare newsShareDetail"'));assert(html.includes('https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent('https://salalananh.com/tin-tuc/'+a.slug+(l==='vi'?'':'?lang='+l))));assert(!html.includes('newsShareOptions'));n++}}assert.equal(n,57);console.log('PASS 19 published articles / 57 localized canonical OG cards')}
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2','.ico':'image/x-icon'}
const server=createServer(async(req,res)=>{try{const u=new URL(req.url,'http://127.0.0.1'),lang=u.searchParams.get('lang')||'vi';let h
 if(u.pathname==='/tin-tuc')h=renderNewsListing(snapshot,{lang,section:u.searchParams.get('section')||'home',previewOnly:true})
 else if(u.pathname.startsWith('/tin-tuc/'))h=renderNewsArticle(snapshot,u.pathname.slice(9),{lang,previewOnly:true})
 if(h){res.setHeader('content-type','text/html;charset=utf-8');res.end(h);return}
 let file=u.pathname==='/'?'/index.html':u.pathname;if(file.includes('..'))throw Error('path');const b=await readFile(resolve('public-site','.'+file));res.setHeader('content-type',mime[file.match(/\.[^.]+$/)?.[0]]||'application/octet-stream');res.end(b)
 }catch{res.writeHead(404);res.end('missing')}})
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port
const browser=await chromium.launch({...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{}),headless:true,args:['--no-sandbox']})
try{
 for(const [width,lang] of [[1404,'vi'],[375,'en'],[360,'zh'],[768,'vi']]){
  const ctx=await browser.newContext({viewport:{width,height:898}}),p=await ctx.newPage(),errs=[],external=[]
  await ctx.route('**/*',r=>{const url=r.request().url();if(url.startsWith('https://www.facebook.com/sharer/sharer.php?')){external.push(url);return r.fulfill({status:200,contentType:'text/html',body:'<h1>Intercepted test navigation, no Facebook request</h1>'})}if(url.startsWith(base+'/')&&['GET','HEAD'].includes(r.request().method()))return r.continue();external.push(url);return r.abort()});p.on('pageerror',e=>errs.push(e.message))
  await p.addInitScript(()=>{window.open=url=>{window.__opened=url;return null};Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>{if(window.__denyCopy)throw Error('denied');window.__copy=value}}});Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{if(window.__denyShare)throw new DOMException('dismissed','AbortError');window.__share=data}});Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true})})
  await p.goto(base+'/tin-tuc?lang='+lang+'&utm_source=secret',{waitUntil:'domcontentloaded'});await p.locator('.journalFeatured .journalStack').waitFor()
  assert.equal(await p.locator('.journalStack .newsCard').first().getAttribute('data-slug'),feature)
  assert.equal(await p.locator('.journalFeatured .journal-lead').getAttribute('data-slug'),lead)
  assert.equal(await p.locator('.newsCard').count(),await p.locator('.newsCard .newsShare').count())
  const stack=p.locator('.journalStack .newsCard').first(),share=stack.locator('.newsShare')
  if(width===1404){const left=await p.locator('.journal-lead').boundingBox(),right=await stack.boundingBox();assert(right.x>left.x+left.width);assert(Math.abs(right.y-left.y)<4);await p.screenshot({path:'../share-feature-1404.png',fullPage:false})}
  const permalink='https://salalananh.com/tin-tuc/'+feature+(lang==='vi'?'':'?lang='+lang)
  assert.equal(await share.locator('.newsShareIconButton').count(),2);assert.equal(await share.locator('details,summary,.newsShareOptions').count(),0)
  const copy=share.locator('[data-share-action=copy]');await copy.click();assert.equal(await p.evaluate(()=>window.__copy),permalink)
  await p.evaluate(()=>window.__denyCopy=true);await copy.click();assert.equal(await share.locator('input').inputValue(),permalink);assert(await share.locator('input').evaluate(e=>e.selectionEnd===e.value.length&&e.selectionStart===0))
  const native=share.locator('[data-share-action=native]');await native.click();assert.equal((await p.evaluate(()=>window.__share)).url,permalink)
  await p.evaluate(()=>window.__denyShare=true);await native.click()
  assert(await p.locator('body').evaluate(b=>b.scrollWidth<=innerWidth+1),'listing overflow '+width)
  await stack.locator('h2 a').click();const detail=p.locator('.newsArticleHead .newsShare');await detail.waitFor();assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'),permalink)
  assert.equal(await p.locator('meta[property="og:url"]').getAttribute('content'),permalink);assert(await p.locator('meta[property="og:image"]').getAttribute('content'))
  assert.deepEqual(await detail.locator('.newsShareIconButton').evaluateAll(es=>es.map(e=>e.dataset.shareAction)),['facebook','email','copy']);assert.equal(await detail.locator('details,summary,.newsShareOptions').count(),0)
  const email=await detail.locator('a[href^="mailto:"]').getAttribute('href');assert(decodeURIComponent(email).includes(permalink));assert(!email.includes('secret'))
  const by=await p.locator('.newsBylineRow').boundingBox(),icons=await detail.locator('.newsShareIcons').boundingBox();assert(icons.width<180);for(const el of await detail.locator('.newsShareIconButton').all()){const bb=await el.boundingBox();assert(Math.abs(bb.width-bb.height)<1,'icon not circular')};assert(icons.x+icons.width<=by.x+by.width+1)
  if(width===1404||width===375)await p.screenshot({path:'../compact-share-'+width+'.png',fullPage:false})
  await detail.locator('[data-share-action=copy]').focus();await p.keyboard.press('Enter');assert.equal(await p.evaluate(()=>window.__copy),permalink)
  const fb=detail.locator('[data-share-action=facebook]'),target=await fb.getAttribute('href');assert.equal(target,'https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(permalink));assert.equal(await fb.getAttribute('target'),'_blank');assert.equal(await fb.getAttribute('rel'),'noopener noreferrer');assert.equal(await detail.locator('.newsShareSuggestion').count(),0)
  await p.evaluate(()=>window.__copy='untouched');const popupPromise=ctx.waitForEvent('page');await fb.click();const popup=await popupPromise;await popup.waitForLoadState();assert.equal(popup.url(),target);await popup.close();assert.equal(await p.evaluate(()=>window.__copy),'untouched')
  const suggestion=detail.locator('.newsShareSuggestion'),caption=suggestion.locator('textarea');assert(await suggestion.isVisible());const expectedTitle=snapshot.articles.find(a=>a.slug===feature).locales[lang].shareTitle,expectedDesc=snapshot.articles.find(a=>a.slug===feature).locales[lang].shareDescription;assert.equal(await caption.inputValue(),expectedTitle+'\n'+expectedDesc)
  await caption.fill('Edited user caption');await suggestion.locator('button').first().click();assert.equal(await p.evaluate(()=>window.__copy),'Edited user caption');assert(await suggestion.locator('[role=status]').isVisible());await p.evaluate(()=>window.__denyCopy=true);await suggestion.locator('button').first().click();assert(await caption.evaluate(e=>e.selectionEnd===e.value.length&&e.selectionStart===0));assert(await p.locator('body').evaluate(b=>b.scrollWidth<=innerWidth+1))
  await suggestion.locator('button').last().click();assert.equal(await detail.locator('.newsShareSuggestion').count(),0)
  assert(await p.locator('body').evaluate(b=>b.scrollWidth<=innerWidth+1),'detail overflow '+width);assert.deepEqual(errs,[])
  // Existing site loader may attempt its independent directory GET. No share-provider requests or writes.
  assert.deepEqual(external.filter(u=>/facebook|zalo\.me|linkedin|messenger|wa\.me|mailto/i.test(u)),[target])
  await ctx.close();console.log('PASS share, canonical, layout and pinned brief',width,lang)
 }
 const ctx=await browser.newContext({javaScriptEnabled:false,viewport:{width:375,height:850}}),p=await ctx.newPage();await p.goto(base+'/tin-tuc/'+feature,{waitUntil:'domcontentloaded'});assert(await p.locator('.newsArticleHead .newsShareManual').isVisible());assert.equal(await p.locator('.newsArticleHead [data-share-action=facebook]').getAttribute('href'),'https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent('https://salalananh.com/tin-tuc/'+feature));assert.equal(await p.locator('.newsArticleHead .newsShareManual').inputValue(),'https://salalananh.com/tin-tuc/'+feature);await ctx.close();console.log('PASS no-JS canonical + email fallback')
}finally{await browser.close();await new Promise(r=>server.close(r))}
