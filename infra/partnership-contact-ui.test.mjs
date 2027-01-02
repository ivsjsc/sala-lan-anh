import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {resolve,extname} from 'node:path'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url),{chromium}=require('playwright')
const mime={'.html':'text/html;charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2','.ico':'image/x-icon'}
const server=createServer(async(req,res)=>{try{const u=new URL(req.url,'http://127.0.0.1');const path=u.pathname==='/'?'/index.html':extname(u.pathname)?u.pathname:u.pathname+'.html';if(path.includes('..'))throw Error('path');res.setHeader('content-type',mime[extname(path)]||'application/octet-stream');res.end(await readFile(resolve('public-site','.'+path)))}catch{res.writeHead(404);res.end('missing')}})
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port
const browser=await chromium.launch({...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{}),headless:true,args:['--no-sandbox']})
const urls=['https://www.linkedin.com/company/salalananh','https://zalo.me/1886389659070157583'],labels={vi:['Kết nối trên LinkedIn','Nhắn Zalo OA'],en:['Connect on LinkedIn','Message on Zalo OA'],zh:['通过 LinkedIn 联系','通过 Zalo OA 联系']}
try{
 for(const lang of ['vi','en','zh'])for(const width of [360,768,1440]){
  const ctx=await browser.newContext({viewport:{width,height:850},reducedMotion:'reduce'}),p=await ctx.newPage(),errors=[],mutations=[]
  await ctx.route('**/*',r=>{const req=r.request();if(!['GET','HEAD'].includes(req.method())){mutations.push(req.url());return r.abort()}return req.url().startsWith(base+'/')?r.continue():r.abort()});p.on('pageerror',e=>errors.push(e.message))
  const response=await p.goto(base+'/hop-tac-thuong-mai'+(lang==='vi'?'':'?lang='+lang),{waitUntil:'domcontentloaded'});assert.equal(response.status(),200)
  const contact=p.locator('#partnerContact');await contact.waitFor();const group=contact.locator('.pProfessionalChannels');assert(await group.isVisible())
  const channels=group.locator('a');assert.equal(await channels.count(),2)
  assert.deepEqual(await channels.evaluateAll(es=>es.map(e=>e.getAttribute('href'))),urls)
  for(let i=0;i<2;i++){const a=channels.nth(i);assert.equal(await a.getAttribute('target'),'_blank');assert.equal(await a.getAttribute('rel'),'noopener noreferrer');assert.equal(await a.locator('svg').getAttribute('aria-hidden'),'true');assert((await a.ariaSnapshot()).includes(labels[lang][i]));await a.scrollIntoViewIfNeeded();const box=await a.boundingBox();assert(box.height>=44&&box.x>=0&&box.x+box.width<=width);await a.focus();assert(await a.evaluate(e=>e.matches(':focus-visible')))}
  assert.equal(await contact.locator('a[href="mailto:info@salalananh.com"]').count(),1);assert.equal(await contact.locator('a[href="tel:+84898682868"]').count(),1)
  assert.equal(await p.locator('#commercialPartnership form').count(),0);assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'),'https://salalananh.com/hop-tac-thuong-mai')
  assert(await p.locator('body').evaluate(b=>b.scrollWidth<=innerWidth+1),'overflow '+lang+' '+width);assert.deepEqual(errors,[]);assert.deepEqual(mutations,[])
  if(process.env.PARTNERSHIP_SCREENSHOTS&&lang==='vi'&&[360,1440].includes(width))await contact.screenshot({path:process.env.PARTNERSHIP_SCREENSHOTS+'/partnership-professional-'+width+'.png'})
  await ctx.close();console.log('PASS professional channels, existing contact, no overflow',lang,width)
 }
 const ctx=await browser.newContext({javaScriptEnabled:false,viewport:{width:360,height:850}}),p=await ctx.newPage()
 await p.goto(base+'/hop-tac-thuong-mai');for(const url of urls)assert(await p.locator('main a[href="'+url+'"]').isVisible());assert(await p.locator('main a[href="mailto:info@salalananh.com"]').isVisible());assert(await p.locator('main a[href="tel:+84898682868"]').isVisible());await ctx.close();console.log('PASS no-JS professional channel anchors')
}finally{await browser.close();await new Promise(r=>server.close(r))}
