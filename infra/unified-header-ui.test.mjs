import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {createServer} from 'node:http'
import {createRequire} from 'node:module'
import {validateNewsSnapshot,renderNewsListing,renderNewsArticle} from '../news/render.mjs'
const {chromium}=createRequire(import.meta.url)('playwright')
const root=path.resolve('public-site'),stamp='2027-01-02T00:00:00Z',sample={title:'TEST review',description:'Synthetic test',shareTitle:'TEST review',shareDescription:'Synthetic test',blocks:[{type:'paragraph',text:'Synthetic only.'}]}
const fixture=process.env.NEWS_PUBLIC_FIXTURE?JSON.parse(fs.readFileSync(process.env.NEWS_PUBLIC_FIXTURE)): {schemaVersion:1,version:1,publishedAt:stamp,articles:[{category:'sala',slug:'test-header',authorLabel:'TEST',cover:null,locales:{vi:sample,en:sample,zh:sample},publishedAt:stamp,updatedAt:stamp}]}
const snapshot=validateNewsSnapshot(fixture),slug=snapshot.articles.find(a=>a.slug==='sala-lan-anh-hanh-trinh-luu-tru-va-phat-trien')?.slug||snapshot.articles[0].slug
const mime={'.html':'text/html;charset=utf-8','.js':'application/javascript','.css':'text/css','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.ico':'image/x-icon','.woff2':'font/woff2','.json':'application/json'}
const server=createServer((req,res)=>{try{
 if(!['GET','HEAD'].includes(req.method))throw Error('READ ONLY')
 const u=new URL(req.url,'http://local'),p=u.pathname,lang=u.searchParams.get('lang')||'vi'
 const html=p==='/tin-tuc'?renderNewsListing(snapshot,{lang,section:u.searchParams.get('section')||'home'}):p.startsWith('/tin-tuc/')?renderNewsArticle(snapshot,p.slice(9),{lang}):null
 if(html){res.setHeader('content-type',mime['.html']);res.end(html);return}
 const f=path.join(root,p==='/'?'index.html':p.includes('.')?p:p+'.html');if(!f.startsWith(root+'/'))throw Error('path');res.setHeader('content-type',mime[path.extname(f)]||'application/octet-stream');res.end(fs.readFileSync(f))
 }catch{res.writeHead(404);res.end('missing')}})
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',headless:true,args:['--no-sandbox']})
const routes=['/','/khach-san','/resort','/hop-tac-thuong-mai','/nhuong-quyen','/corporate-stays','/contractors-engineers','/fdi-companies','/hr-relocation','/international-experts','/logistics-warehousing','/long-thanh-airport','/manufacturing','/sala-coffee','/massage','/lan-anh-club-pickleball','/mua-sam','/ve-chung-toi','/dong-hanh','/help-center','/chinh-sach-bao-mat','/dieu-kien-dat-phong','/gia-va-thanh-toan','/huy-phong-va-hoan-tien','/giai-quyet-khieu-nai','/tin-tuc','/tin-tuc/'+slug]
const policies=['chinh-sach-bao-mat','dieu-kien-dat-phong','gia-va-thanh-toan','huy-phong-va-hoan-tien','giai-quyet-khieu-nai']
const labels={vi:['Hỏi phòng','Khách sạn','Chính sách'],en:['Room enquiry','Hotels','Policies'],zh:['客房咨询','酒店','政策']}
const check=async(width,lang)=>{
 const ctx=await browser.newContext({viewport:{width,height:861},reducedMotion:'reduce'}),p=await ctx.newPage(),errors=[],writes=[]
 p.on('pageerror',e=>errors.push(e.message))
 await ctx.route('**/*',r=>{if(!['GET','HEAD'].includes(r.request().method())){writes.push(r.request().url());return r.abort()}return r.request().url().startsWith(url+'/')?r.continue():r.fulfill({status:503,headers:{'access-control-allow-origin':'*'},body:''})})
 const suffix=lang==='vi'?'':'?lang='+lang,dimensions=[]
 try {
  for(const route of routes){
   const r=await p.goto(url+route+suffix,{waitUntil:'domcontentloaded'});assert.equal(r.status(),200,route)
   const hd=p.locator('body > header.siteHeader'),nav=hd.locator('#siteNav'),menu=hd.locator('#menu'),policy=nav.locator('.policyDiscover')
   await hd.waitFor();await p.evaluate(()=>document.fonts.ready);assert.equal(await hd.count(),1)
   assert.equal(await hd.locator('#bookNow').textContent(),labels[lang][0],route)
   assert.equal(await nav.locator(':scope > a').nth(1).innerText(),labels[lang][1])
   assert.equal(await policy.locator('summary').innerText(),labels[lang][2])
   assert.deepEqual(await policy.locator('a').evaluateAll(a=>a.map(x=>x.getAttribute('href'))),policies.map(k=>'/'+k+suffix))
   assert.equal(await hd.locator('#lang').inputValue(),lang)
   assert.equal(await hd.locator('#bookNow').getAttribute('href'),route==='/'?'#book':'/'+suffix+'#book')
   const shape=await hd.evaluate(el=>{const r=el.getBoundingClientRect();const rect=s=>{let a=el.querySelector(s).getBoundingClientRect();return [Math.round(a.x),Math.round(a.y),Math.round(a.width),Math.round(a.height)]};return {height:r.height,brand:rect('.brand'),lang:rect('.language'),cta:rect('#bookNow'),menu:rect('#menu'),scroll:el.scrollWidth<=el.clientWidth+1,body:document.body.scrollWidth<=innerWidth+1,bg:getComputedStyle(el).backgroundColor}})
   assert(shape.scroll&&shape.body,JSON.stringify({route,width,lang,shape}));
   if(width>1320)assert(await hd.evaluate(el=>{const b=el.querySelector('.brand').getBoundingClientRect(),n=el.querySelector('#siteNav').getBoundingClientRect(),a=el.querySelector('.actions').getBoundingClientRect();return n.left>=b.right-1&&n.right<=a.left+1&&n.width>=el.querySelector('#siteNav').scrollWidth-1}),route+' desktop overlap');assert.equal(shape.height,78)
   if(dimensions.length){assert.deepEqual(shape.brand,dimensions[0].brand,route+' brand');assert.deepEqual(shape.lang,dimensions[0].lang,route+' language');assert.deepEqual(shape.cta,dimensions[0].cta,route+' CTA');assert.deepEqual(shape.menu,dimensions[0].menu,route+' menu')}
   dimensions.push(shape)
   if(width<=1320){await menu.focus();await p.keyboard.press('Enter');assert.equal(await menu.getAttribute('aria-expanded'),'true');assert(await nav.isVisible());assert.equal(await p.evaluate(()=>document.activeElement?.tagName),'A')}
   await policy.locator('summary').focus();await p.keyboard.press('Enter');assert(await policy.evaluate(x=>x.open),route);assert(await policy.locator('a').first().isVisible());await p.keyboard.press('Escape');assert(!(await policy.evaluate(x=>x.open)))
   if(route.startsWith('/tin-tuc')){assert(await p.locator('.journalNav').isVisible());assert(await p.locator('.journalLang').isHidden());assert(await p.locator('.journalWordmark').isVisible());assert((await p.locator('link[rel=canonical]').getAttribute('href')).startsWith('https://salalananh.com/tin-tuc'));if(route.includes(slug))assert.equal(await p.locator('.newsArticleHead .newsShareIconButton').count(),3)}
   if(route==='/help-center'){assert(await p.locator('.hc-header').isHidden());assert.equal(await p.locator('.hc-faq').count(),38)}
   if(policies.includes(route.slice(1))){assert(await p.locator('.policyBrandBar').isHidden());assert.equal(await p.locator('.policyArticle').getAttribute('lang'),'vi')}
   if(process.env.HEADER_SCREENSHOTS&&lang==='vi'&&[396,1440].includes(width)&&['/','/khach-san','/tin-tuc','/help-center','/chinh-sach-bao-mat'].includes(route))await p.screenshot({path:path.join(process.env.HEADER_SCREENSHOTS,(route.slice(1)||'home')+'-'+width+'.png'),fullPage:false})
   assert.deepEqual(errors,[],route)
  }
  // News locale switch routes to the localized SSR canonical, retains section.
  await p.goto(url+'/tin-tuc?lang='+lang+'&section=sala');const to=lang==='en'?'zh':'en';await p.locator('#lang').selectOption(to);await p.waitForURL(v=>v.searchParams.get('lang')===to&&v.searchParams.get('section')==='sala');assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'),'https://salalananh.com/tin-tuc?lang='+to)
  assert.deepEqual(writes,[])
  console.log('PASS '+width+' '+lang+' '+routes.length+' routes; identical header, menu policies, keyboard, no writes')
 }finally{await ctx.close()}
}
try{
 // Parallel bounded independent sessions.
 const jobs=[360,390,396,1440].flatMap(w=>['vi','en','zh'].map(l=>[w,l]))
 for(let i=0;i<jobs.length;i+=3)await Promise.all(jobs.slice(i,i+3).map(([w,l])=>check(w,l)))
 const ctx=await browser.newContext({javaScriptEnabled:false});const p=await ctx.newPage();for(const route of ['/tin-tuc','/tin-tuc/'+slug,'/help-center','/chinh-sach-bao-mat']){await p.goto(url+route);assert(await p.locator('main h1').isVisible());assert(await p.locator('link[rel=canonical]').getAttribute('href'))}await ctx.close()
 for(const a of snapshot.articles)for(const l of ['vi','en','zh']){const h=renderNewsArticle(snapshot,a.slug,{lang:l});assert(h.includes('property="og:title"')&&h.includes('property="og:description"')&&h.includes('property="og:image"')&&h.includes('rel="canonical"')&&h.includes('journalEndNav'))}
 const html=renderNewsListing(snapshot,{lang:'vi'});assert(html.includes('property="og:image"'));console.log('PASS no-JS journal/help/policy, snapshot '+snapshot.articles.length+' articles')
}finally{await browser.close();await new Promise(r=>server.close(r))}
