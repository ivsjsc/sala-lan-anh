import {createServer} from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const root=path.resolve('public-site'),api='/api/customer/v1',id='p'.repeat(43)
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.ico':'image/x-icon'}
let enabled=true,logged=true,profile,cart,mutations
const reset=()=>{profile={name:'TEST Customer',email:'customer@example.invalid',phone:''};cart=[];mutations=[]}
reset()
const send=(res,data,code=200)=>{res.writeHead(code,{'content-type':'application/json'});res.end(JSON.stringify(data))}
const server=createServer(async(req,res)=>{
 const u=new URL(req.url,'http://localhost'),p=u.pathname
 if(p.startsWith(api+'/')){
  let body='';for await(const chunk of req)body+=chunk;let v=body?JSON.parse(body):null
  if(p===api+'/config')return send(res,{enabled,properties:[10,12,16],bookingEnabled:false})
  if(!logged)return send(res,{error:'sign-in'},401)
  if(req.method!=='GET')mutations.push({p,method:req.method,v})
  if(p===api+'/me')return send(res,{profile,cart,bookingEnabled:false})
  if(p===api+'/bookings')return send(res,{available:false,items:[]})
  if(p===api+'/profile'){Object.assign(profile,v);return send(res,{profile,cart,bookingEnabled:false})}
  if(p===api+'/cart'){if(!cart.length)cart.push({id,...v});return send(res,{profile,cart,bookingEnabled:false})}
  if(p===api+'/cart/'+id){cart=[];return send(res,{profile,cart,bookingEnabled:false})}
  if(p===api+'/logout'||p===api+'/account'){logged=false;return send(res,{ok:true})}
  return send(res,{error:'not-found'},404)
 }
 try{const file=path.join(root,p==='/'?'index.html':p.includes('.')?p:p+'.html');if(!file.startsWith(root+'/'))throw Error('path');res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file))}catch{res.writeHead(404);res.end('missing')}
})
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',headless:true,args:['--no-sandbox']})
try{
 for(const [locale,width] of [['vi',1440],['en',768],['zh',360]]){
  enabled=true;logged=true;reset()
  const p=await browser.newPage({viewport:{width,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
  const arrival=new Date(Date.now()+7*86400000).toISOString().slice(0,10),departure=new Date(Date.now()+10*86400000).toISOString().slice(0,10)
  await p.goto(base+'/tai-khoan?lang='+locale+'&hotel=10&arrival='+arrival+'&departure='+departure+'&adults=3&rooms=2')
  await p.locator('#dashboard').waitFor();assert.equal(await p.locator('#profileEmail').inputValue(),'customer@example.invalid');assert.equal(await p.locator('#rooms').inputValue(),'2')
  await p.locator('#profileName').fill('QA Updated');await p.locator('#profileForm button').click();await p.waitForFunction(()=>document.querySelector('#greeting').textContent==='QA Updated')
  await p.locator('#cartForm button').click();await p.locator('.cartEntry').waitFor();assert((await p.locator('#cartSummary').textContent()).includes('6'))
  await p.reload();await p.locator('.cartEntry').waitFor();assert.equal(await p.locator('#profileName').inputValue(),'QA Updated')
  assert(await p.locator('.summary button').isDisabled());assert(!await p.locator('#history').textContent().then(x=>!x.length));assert.deepEqual(errors,[])
  assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth+1))
  await p.screenshot({path:'/tmp/sala-customer-'+locale+'.png',fullPage:true})
  await p.locator('.cartEntry button').click();await p.waitForFunction(()=>document.querySelectorAll('.cartEntry').length===0)
  await p.locator('#logout').click();await p.locator('#login').waitFor();assert.equal(await p.locator('#profileEmail').inputValue(),'')
  assert(mutations.every(x=>x.p!==api+'/bookings'))
  await p.close();console.log('PASS',locale,width,'profile, prefill, cart, reload, 6 room nights, logout, no booking writes')
 }
 enabled=false;logged=false
 const page=await browser.newPage();await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.goto(base+'/tai-khoan');await page.locator('#login').waitFor();assert(await page.locator('#googleLogin').isDisabled());assert(await page.locator('#dashboard').isHidden());await page.close()
 console.log('PASS disabled feature fallback')
}finally{await browser.close();await new Promise(r=>server.close(r))}
