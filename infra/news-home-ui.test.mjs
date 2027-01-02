import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {resolve,extname} from 'node:path'
import {createRequire} from 'node:module'
import {validateNewsSnapshot,renderNewsListing,renderNewsArticle} from '../news/render.mjs'
const require=createRequire(import.meta.url),{chromium}=require('playwright')
const slug='sala-lan-anh-hanh-trinh-luu-tru-va-phat-trien',stamp='2026-12-30T00:00:00Z'
const locale=(t)=>({title:t,description:'Synthetic navigation test',shareTitle:t,shareDescription:'Synthetic navigation test',blocks:[{type:'paragraph',text:'This synthetic fixture must never be published.'}]})
const sample={schemaVersion:1,version:1,publishedAt:stamp,articles:[{slug,category:'sala',authorLabel:'TEST',cover:null,locales:{vi:locale('TEST VI'),en:locale('TEST EN'),zh:locale('TEST 中文')},publishedAt:stamp,updatedAt:stamp}]}
const snapshot=validateNewsSnapshot(process.env.NEWS_PUBLIC_FIXTURE?JSON.parse(await readFile(process.env.NEWS_PUBLIC_FIXTURE,'utf8')):sample)
const mime={'.html':'text/html;charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2','.ico':'image/x-icon'}
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://127.0.0.1'),lang=u.searchParams.get('lang')||'vi';let html;
 if(u.pathname==='/tin-tuc')html=renderNewsListing(snapshot,{lang,section:u.searchParams.get('section')||'home'})
 else if(u.pathname.startsWith('/tin-tuc/'))html=renderNewsArticle(snapshot,u.pathname.slice(9),{lang})
 if(html){res.setHeader('content-type',mime['.html']);res.end(html);return}
 const path=u.pathname==='/'?'/index.html':u.pathname;if(path.includes('..'))throw Error('path')
 res.setHeader('content-type',mime[extname(path)]||'application/octet-stream');res.end(await readFile(resolve('public-site','.'+path)))
 }catch{res.writeHead(404);res.end('missing')}})
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port
const browser=await chromium.launch({...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{}),headless:true,args:['--no-sandbox']})
const labels={vi:'Về website SaLa',en:'SaLa website home',zh:'返回 SaLa 官网'}
try{
 for(const js of [true,false])for(const lang of ['vi','en','zh'])for(const width of js?[360,768,1440]:[375]){
  const ctx=await browser.newContext({javaScriptEnabled:js,viewport:{width,height:900},reducedMotion:'reduce'}),p=await ctx.newPage(),errors=[]
  await ctx.route('**/*',r=>r.request().url().startsWith(base+'/')&&['GET','HEAD'].includes(r.request().method())?r.continue():r.abort())
  p.on('pageerror',e=>errors.push(e.message))
  const query=lang==='vi'?'':'?lang='+lang,website='/'+query,journal='/tin-tuc'+query,article='/tin-tuc/'+slug+query
  for(const path of [journal,article]){
   const response=await p.goto(base+path,{waitUntil:'domcontentloaded'});assert.equal(response.status(),200)
   const home=p.locator('.journalMasthead .journalWebsiteHome'),logo=p.locator('.journalWordmark')
   await home.waitFor({state:'visible'});assert.equal(await home.getAttribute('href'),website)
   assert.equal(await home.innerText(),labels[lang]);assert.equal(await logo.getAttribute('href'),journal)
   // Native text stays exposed as accessible name despite zero-size visual text; only SVG is visible.
   assert.equal(await p.getByRole('link',{name:labels[lang],exact:true}).count(),path===article?2:1)
   assert((await home.ariaSnapshot()).includes('link "'+labels[lang]+'"'))
   assert(await home.evaluate(e=>{const s=getComputedStyle(e);return s.backgroundColor==='rgba(0, 0, 0, 0)'&&s.fontSize==='0px'&&s.borderTopWidth==='0px'&&e.querySelector('svg').getBoundingClientRect().width>=20}))
   await home.hover();assert(await home.evaluate(e=>getComputedStyle(e).backgroundColor==='rgba(0, 0, 0, 0)'))
   const bb=await home.boundingBox();assert(bb.width===44&&bb.height>=44&&bb.x>=0&&bb.x+bb.width<=width&&bb.y+bb.height<180,'visible touch target '+width+' '+lang)
   assert(await p.locator('body').evaluate(b=>b.scrollWidth<=innerWidth+1),'overflow '+width+' '+lang)
   assert.equal(await home.locator('svg').getAttribute('aria-hidden'),'true')
   await home.focus();assert(await home.evaluate(e=>e.matches(':focus-visible')))
   if(path===article){const bottom=p.locator('.journalEndNav .journalWebsiteHome');assert.equal(await bottom.getAttribute('href'),website);assert.equal(await p.locator('.newsArticleHead .newsShare').count(),1)}
   if(path===journal&&snapshot.articles.length>1&&js){assert.equal(await p.locator('.journalStack .newsCard').first().getAttribute('data-slug'),slug)}
   if(process.env.NEWS_HOME_SCREENSHOTS&&js&&[360,1440].includes(width)&&lang==='vi')await p.screenshot({path:process.env.NEWS_HOME_SCREENSHOTS+'/'+(path===journal?'journal':'reader')+'-'+width+'.png',fullPage:false})
   await home.click();assert.equal(p.url(),base+website);assert.equal(await p.locator('body').getAttribute('data-page'),null)
   assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'),'https://salalananh.com/')
  }
  assert.deepEqual(errors,[]);await ctx.close();console.log('PASS localized home navigation, touch target, no overflow',js?'JS':'no-JS',lang,width)
 }
}finally{await browser.close();await new Promise(r=>server.close(r))}
