import test from 'node:test'
import assert from 'node:assert/strict'
import {customerFetch, CustomerStore} from './worker.mjs'
import {customerGateway} from './gateway.mjs'
const ORIGIN='https://salalananh.com',P='/api/customer/v1',now=Date.now()
const client='test-client.apps.googleusercontent.com'
const privateKey=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify'])
const pub={...await crypto.subtle.exportKey('jwk',privateKey.publicKey),kid:'qa-key',alg:'RS256',use:'sig'}
const base64=x=>Buffer.from(x).toString('base64url')
async function jwt(claims,head={alg:'RS256',kid:'qa-key'}){const msg=base64(JSON.stringify(head))+'.'+base64(JSON.stringify(claims));const sig=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',privateKey.privateKey,new TextEncoder().encode(msg));return msg+'.'+base64(sig)}
class Storage{
 constructor(){this.map=new Map();this.queue=Promise.resolve()}
 async get(k){return structuredClone(this.map.get(k))}
 async put(k,v){this.map.set(k,structuredClone(v))}
 async delete(k){this.map.delete(k)}
 transaction(fn){const p=this.queue.then(()=>fn(this));this.queue=p.catch(()=>{});return p}
}
const stores=new Map()
const env={CUSTOMER_ENABLED:'true',CUSTOMER_ORIGIN:ORIGIN,GOOGLE_CLIENT_ID:client,GOOGLE_CLIENT_SECRET:'fake-local-only',CUSTOMER_SIGNING_KEY:'s'.repeat(44),CUSTOMER_ID_KEY:'d'.repeat(44),CUSTOMER_RATE_LIMIT:{limit:async()=>({success:true})},CUSTOMER_STORE:{getByName(name){if(!stores.has(name))stores.set(name,new CustomerStore({storage:new Storage()}));return stores.get(name)}}}
const call=(path,{method='GET',cookie,body,origin=ORIGIN,sec='same-origin'}={},fetcher=fetch,time=now)=>customerFetch(new Request(ORIGIN+P+path,{method,headers:{Origin:origin,'Sec-Fetch-Site':sec,'CF-Connecting-IP':'192.0.2.19',...(cookie?{Cookie:cookie}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})}),env,fetcher,time)
const cookiePair=(response,name)=>response.headers.getSetCookie().find(v=>v.startsWith(name+'=')).split(';')[0]
let seq=0
async function login(sub,email,patch={},opts={}){
 const start=await call('/auth/google/start',{method:'POST'})
 assert.equal(start.status,303)
 const u=new URL(start.headers.get('location')),state=u.searchParams.get('state'),nonce=u.searchParams.get('nonce')
 assert.equal(u.origin,'https://accounts.google.com')
 assert.equal(u.searchParams.get('scope'),'openid email profile')
 assert.equal(u.searchParams.get('code_challenge_method'),'S256')
 const stateCookie=cookiePair(start,'__Host-sala_customer_oauth')
 assert(start.headers.getSetCookie()[0].includes('HttpOnly')&&start.headers.getSetCookie()[0].includes('Secure'))
 const claims={iss:'https://accounts.google.com',aud:client,sub,email,email_verified:true,name:'TEST '+sub,iat:Math.floor(now/1000),exp:Math.floor(now/1000)+3600,nonce,...patch}
 let calls=0
 const callback=await call('/auth/google/callback?state='+encodeURIComponent(opts.wrongState?'bad':state)+'&code=QA'+(++seq),{cookie:stateCookie},async(url,init)=>{
  calls++
  if(url.endsWith('/certs'))return Response.json({keys:[pub]},{headers:{'cache-control':'max-age=60'}})
  assert.equal(url,'https://oauth2.googleapis.com/token')
  assert(init.body.get('code_verifier'));assert.equal(init.body.get('redirect_uri'),ORIGIN+P+'/auth/google/callback')
  const proof=base64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(init.body.get('code_verifier'))))
  assert.equal(proof,u.searchParams.get('code_challenge'))
  let token=await jwt(claims,opts.wrongAlg?{alg:'HS256',kid:'qa-key'}:undefined);if(opts.badSignature){const parts=token.split('.');const sig=Buffer.from(parts[2],'base64url');sig[0]^=1;parts[2]=sig.toString('base64url');token=parts.join('.')}return Response.json({id_token:token,access_token:'not-stored'})
 })
 if(opts.wrongState)assert.equal(calls,0)
 return callback
}
test('feature flags fail closed and no booking path',async()=>{
 assert.equal((await customerFetch(new Request(ORIGIN+P+'/me'),{...env,CUSTOMER_ENABLED:'false'})).status,503)
 const disabled=await customerGateway(new Request(ORIGIN+P+'/config'),{});assert.equal((await disabled.json()).enabled,false)
 assert.equal(await customerGateway(new Request('https://admin.salalananh.com'+P+'/me'),{}),null)
 assert.equal((await call('/me')).status,401)
 assert.equal((await call('/auth/google/start',{method:'POST',origin:'https://evil.example'})).status,403)
})
test('OIDC state, nonce, signature, issuer, audience and verified email',async()=>{
 for(const patch of [{iss:'https://evil.example'},{aud:'another.apps.googleusercontent.com'},{nonce:'wrong'},{email_verified:false},{exp:Math.floor(now/1000)-1},{iat:Math.floor(now/1000)+3600}]){
  const r=await login('bad','test@gmail.com',patch);assert.equal(r.headers.get('location'),'/tai-khoan?auth=failed')
 }
 assert.equal((await login('bad','test@gmail.com',{}, {wrongState:true})).headers.get('location'),'/tai-khoan?auth=failed')
 assert.equal((await login('bad','test@other.example')).headers.get('location'),'/tai-khoan?auth=failed')
 assert.equal((await login('bad','test@gmail.com',{}, {badSignature:true})).headers.get('location'),'/tai-khoan?auth=failed')
 assert.equal((await login('bad','test@gmail.com',{}, {wrongAlg:true})).headers.get('location'),'/tai-khoan?auth=failed')
 const r=await login('workspace','staff@example.invalid',{hd:'example.invalid'});assert.equal(r.headers.get('location'),'/tai-khoan?auth=success')
})
test('Google account isolation, session, cart formula, profile, history, revoke/delete',async()=>{
 const a=await login('A','a@gmail.com'),b=await login('B','b@gmail.com')
 assert.equal(a.headers.get('location'),'/tai-khoan?auth=success');assert.equal(b.headers.get('location'),'/tai-khoan?auth=success')
 const ca=cookiePair(a,'__Host-sala_customer_session'),cb=cookiePair(b,'__Host-sala_customer_session')
 assert.equal((await(await call('/me',{cookie:ca})).json()).profile.email,'a@gmail.com')
 assert.equal((await(await call('/me',{cookie:cb})).json()).profile.email,'b@gmail.com')
 assert.equal((await call('/profile',{method:'PUT',cookie:ca,origin:'https://evil.example',body:{name:'test',phone:''}})).status,403)
 assert.equal((await call('/profile',{method:'PUT',cookie:ca,body:{name:'A updated',phone:'0900000000',email:'fake@gmail.com'}})).status,400)
 assert.equal((await call('/profile',{method:'PUT',cookie:ca,body:{name:'A updated',phone:'0900000000'}})).status,200)
 const arrival=new Date(now+10*86400000).toISOString().slice(0,10),departure=new Date(now+13*86400000).toISOString().slice(0,10)
 const stay={property:10,arrival,departure,adults:3,rooms:2}
 for(const bad of [{property:3},{departure:arrival},{rooms:0},{price:1},{property:99},{adults:1.2}]){
  assert.equal((await call('/cart',{method:'POST',cookie:ca,body:{...stay,...bad}})).status,400)
 }
 const [x,y]=await Promise.all([call('/cart',{method:'POST',cookie:ca,body:stay}),call('/cart',{method:'POST',cookie:ca,body:stay})])
 assert.equal(x.status,200);assert.equal(y.status,200)
 const aState=await(await call('/me',{cookie:ca})).json();assert.equal(aState.cart.length,1);assert.equal(aState.profile.name,'A updated')
 assert.equal((Date.parse(departure)-Date.parse(arrival))/86400000*stay.rooms,6)
 assert.equal((await(await call('/me',{cookie:cb})).json()).cart.length,0)
 const id=aState.cart[0].id
 await call('/cart/'+id,{method:'DELETE',cookie:cb});assert.equal((await(await call('/me',{cookie:ca})).json()).cart.length,1)
 assert.deepEqual(await(await call('/bookings',{cookie:ca})).json(),{available:false,items:[]})
 assert.equal((await call('/bookings',{method:'POST',cookie:ca,body:{confirm:true}})).status,409)
 const returned=await login('A','a@gmail.com'),ca2=cookiePair(returned,'__Host-sala_customer_session')
 assert.equal((await(await call('/me',{cookie:ca2})).json()).cart.length,1)
 assert.equal((await call('/me',{cookie:ca2+'x'})).status,401)
 assert.equal((await call('/me',{cookie:ca2},fetch,now+8*86400000)).status,401)
 const logout=await call('/logout',{method:'POST',cookie:ca});assert.equal(logout.status,200);assert.equal((await call('/me',{cookie:ca})).status,401)
 assert.equal((await call('/account',{method:'DELETE',cookie:ca2,body:{confirm:false}})).status,400)
 assert.equal((await call('/account',{method:'DELETE',cookie:ca2,body:{confirm:true}})).status,200)
 assert.equal((await call('/me',{cookie:ca2})).status,401)
 const recreate=await login('A','a@gmail.com');assert.equal((await(await call('/me',{cookie:cookiePair(recreate,'__Host-sala_customer_session')})).json()).cart.length,0)
})
