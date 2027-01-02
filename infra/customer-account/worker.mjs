// Private customer account service. No staff identity, no HotelCare write, no live booking.
const P='/api/customer/v1'
const STATE='__Host-sala_customer_oauth', SESSION='__Host-sala_customer_session'
const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true})
const DAY=86400000, SESSION_MS=7*DAY
const originOf=env=>env.CUSTOMER_ORIGIN
const safeOrigin=env=>{try{const u=new URL(originOf(env));return u.protocol==='https:'&&u.origin===originOf(env)&&!u.username&&!u.password}catch{return false}}
const config=env=>env.CUSTOMER_ENABLED==='true'&&safeOrigin(env)&&typeof env.GOOGLE_CLIENT_ID==='string'&&env.GOOGLE_CLIENT_ID.endsWith('.apps.googleusercontent.com')&&typeof env.GOOGLE_CLIENT_SECRET==='string'&&env.GOOGLE_CLIENT_SECRET.length>0&&typeof env.CUSTOMER_SIGNING_KEY==='string'&&env.CUSTOMER_SIGNING_KEY.length>=43&&typeof env.CUSTOMER_ID_KEY==='string'&&env.CUSTOMER_ID_KEY.length>=43&&env.CUSTOMER_STORE?.getByName&&env.CUSTOMER_RATE_LIMIT?.limit
const headers={'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}
const json=(data,status=200)=>Response.json(data,{status,headers})
const fail=(status,code)=>json({error:code},status)
const redirect=(path,cookies=[])=>{const h=new Headers({...headers,Location:path});for(const c of cookies)h.append('Set-Cookie',c);return new Response(null,{status:303,headers:h})}
const b64=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
const unb64=s=>{if(typeof s!=='string'||!/^[-_\w]+$/.test(s)||s.length>32768)throw Error('encoding');return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(s.length/4)*4,'=')),c=>c.charCodeAt(0))}
const random=()=>b64(crypto.getRandomValues(new Uint8Array(32)))
const sha=async s=>b64(await crypto.subtle.digest('SHA-256',enc.encode(s)))
const hmacKey=s=>crypto.subtle.importKey('raw',enc.encode(s),{name:'HMAC',hash:'SHA-256'},false,['sign','verify'])
const mac=async(s,msg)=>b64(await crypto.subtle.sign('HMAC',await hmacKey(s),enc.encode(msg)))
async function seal(secret,tag,data){const payload=b64(enc.encode(JSON.stringify(data)));return payload+'.'+await mac(secret,tag+'.'+payload)}
async function unseal(secret,tag,value){try{if(!value||value.length>4096)return null;const [payload,sig,...rest]=value.split('.');if(rest.length||!await crypto.subtle.verify('HMAC',await hmacKey(secret),unb64(sig),enc.encode(tag+'.'+payload)))return null;return JSON.parse(dec.decode(unb64(payload)))}catch{return null}}
const cookie=(name,value,max)=>name+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+max
function cookieValue(req,name){const matches=(req.headers.get('Cookie')||'').split(';').map(x=>x.trim()).filter(x=>x.startsWith(name+'='));return matches.length===1?matches[0].slice(name.length+1):null}
const idRE=/^[A-Za-z0-9_-]{43}$/
const own=(req,env)=>req.headers.get('Origin')===originOf(env)&&!['cross-site','same-site'].includes(req.headers.get('Sec-Fetch-Site'))
const validEmail=s=>typeof s==='string'&&s.length<=254&&/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(s)
function text(v,max,required=false){if(typeof v!=='string'||v.length>max||/[<>\u0000-\u001f\u007f]/.test(v)||required&&!v.trim())throw Error('invalid');return v.normalize('NFC').trim()}
const exact=(v,keys)=>{if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).some(k=>!keys.includes(k)))throw Error('invalid')}
async function bounded(req,max=4096){if(!/^application\/json(?:;\s*charset=utf-8)?$/i.test(req.headers.get('content-type')||''))throw Error('type');if(Number(req.headers.get('content-length')||0)>max||!req.body)throw Error('size');let size=0;const reader=req.body.getReader(),chunks=[];try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();throw Error('size')}chunks.push(value)}}finally{reader.releaseLock()}const b=new Uint8Array(size);let pos=0;for(const c of chunks){b.set(c,pos);pos+=c.byteLength}return JSON.parse(dec.decode(b))}
const actualDate=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x
export const PROPERTIES=Object.freeze([10,12,16])
function validateStay(v,now=Date.now()){
 exact(v,['property','arrival','departure','adults','rooms'])
 const today=new Date(now+7*3600000).toISOString().slice(0,10)
 if(!PROPERTIES.includes(v.property)||!actualDate(v.arrival)||!actualDate(v.departure)||v.arrival<today||v.departure<=v.arrival||Date.parse(v.departure)-Date.parse(v.arrival)>366*DAY||Date.parse(v.arrival)-now>730*DAY||!Number.isInteger(v.adults)||v.adults<1||v.adults>100||!Number.isInteger(v.rooms)||v.rooms<1||v.rooms>50)throw Error('invalid')
 return {property:v.property,arrival:v.arrival,departure:v.departure,adults:v.adults,rooms:v.rooms}
}
// Google signing keys are retrieved from Google's documented JWKS endpoint, not token-provided URLs.
// Cache only public keys and cap cache lifetime. Retry one fresh fetch on unknown key rotation.
let keyCache=null
async function googleKeys(fetcher,force=false){
 if(!force&&keyCache&&keyCache.until>Date.now())return keyCache.keys
 const r=await fetcher('https://www.googleapis.com/oauth2/v3/certs',{redirect:'error',signal:AbortSignal.timeout(8000)})
 if(!r.ok)throw Error('keys')
 const value=await r.json();if(!Array.isArray(value.keys)||value.keys.length>20)throw Error('keys')
 const seconds=Number(r.headers.get('cache-control')?.match(/max-age=(\d+)/)?.[1]||60)
 keyCache={keys:value.keys,until:Date.now()+Math.min(seconds,3600)*1000}
 return value.keys
}
export async function verifyGoogle(token,clientId,nonce,fetcher=fetch,now=Date.now()){
 if(typeof token!=='string'||token.length>16000)throw Error('token')
 const parts=token.split('.');if(parts.length!==3)throw Error('token')
 const [a,b,c]=parts,h=JSON.parse(dec.decode(unb64(a))),p=JSON.parse(dec.decode(unb64(b)))
 if(h.alg!=='RS256'||typeof h.kid!=='string'||h.kid.length>128||h.crit||h.jku||h.x5u)throw Error('token')
 let keys=await googleKeys(fetcher),key=keys.find(k=>k.kid===h.kid)
 if(!key){keys=await googleKeys(fetcher,true);key=keys.find(k=>k.kid===h.kid)}
 if(!key||key.kty!=='RSA'||(key.use&&key.use!=='sig')||(key.alg&&key.alg!=='RS256'))throw Error('key')
 const publicKey=await crypto.subtle.importKey('jwk',key,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify'])
 if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',publicKey,unb64(c),enc.encode(a+'.'+b)))throw Error('signature')
 const seconds=Math.floor(now/1000)
 if(!['accounts.google.com','https://accounts.google.com'].includes(p.iss)||p.aud!==clientId||(p.azp!==undefined&&p.azp!==clientId)||!Number.isInteger(p.exp)||p.exp<=seconds||!Number.isInteger(p.iat)||p.iat>seconds+30||p.iat<seconds-600||p.nonce!==nonce||typeof p.sub!=='string'||!p.sub||p.sub.length>255||p.email_verified!==true||!validEmail(p.email))throw Error('claims')
 // Consumer Gmail and Google Workspace accounts; do not link by email. A Google account
 // using a third-party address without Workspace is not accepted in this initial release.
 if(!/@gmail\.com$/i.test(p.email)&&!/@googlemail\.com$/i.test(p.email)&&!(typeof p.hd==='string'&&p.hd.toLowerCase()===p.email.split('@').at(-1).toLowerCase()))throw Error('unsupported-email')
 return {sub:p.sub,email:p.email.toLowerCase(),name:typeof p.name==='string'?p.name.replace(/[<>\u0000-\u001f\u007f]/g,'').slice(0,120).trim():''}
}
async function start(req,env,now){
 if(req.method!=='POST'||!own(req,env))return fail(403,'origin')
 const ip=req.headers.get('CF-Connecting-IP');if(!ip||!(await env.CUSTOMER_RATE_LIMIT.limit({key:'google:'+ip})).success)return fail(429,'rate')
 const state=random(),nonce=random(),verifier=random()
 const value=await seal(env.CUSTOMER_SIGNING_KEY,'oauth',{state,nonce,verifier,exp:now+600000})
 const url=new URL('https://accounts.google.com/o/oauth2/v2/auth')
 url.search=new URLSearchParams({client_id:env.GOOGLE_CLIENT_ID,redirect_uri:originOf(env)+P+'/auth/google/callback',response_type:'code',scope:'openid email profile',state,nonce,code_challenge:await sha(verifier),code_challenge_method:'S256',prompt:'select_account'})
 return redirect(url.href,[cookie(STATE,value,600)])
}
async function callback(req,env,fetcher,now){
 const clear=cookie(STATE,'',0),err=()=>redirect('/tai-khoan?auth=failed',[clear])
 if(req.method!=='GET')return fail(405,'method')
 const qs=new URL(req.url).searchParams
 const flow=await unseal(env.CUSTOMER_SIGNING_KEY,'oauth',cookieValue(req,STATE))
 if(!flow||flow.exp<=now||!idRE.test(flow.state)||!idRE.test(flow.nonce)||!idRE.test(flow.verifier)||qs.getAll('state').length!==1||qs.get('state')!==flow.state||qs.getAll('code').length!==1||qs.has('error'))return err()
 const code=qs.get('code');if(!code||code.length>2048)return err()
 try{
  const r=await fetcher('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({code,client_id:env.GOOGLE_CLIENT_ID,client_secret:env.GOOGLE_CLIENT_SECRET,redirect_uri:originOf(env)+P+'/auth/google/callback',grant_type:'authorization_code',code_verifier:flow.verifier}),redirect:'error',signal:AbortSignal.timeout(10000)})
  if(!r.ok)return err()
  const tokens=await r.json()
  const user=await verifyGoogle(tokens.id_token,env.GOOGLE_CLIENT_ID,flow.nonce,fetcher,now)
  const account=await mac(env.CUSTOMER_ID_KEY,'google-sub:'+user.sub),sid=random(),exp=now+SESSION_MS
  const old=await unseal(env.CUSTOMER_SIGNING_KEY,'session',cookieValue(req,SESSION))
  if(old?.account===account&&idRE.test(old.sid))await internal(env,account,{op:'logout',sid:await sha(old.sid),now})
  const stored=await internal(env,account,{op:'login',sid:await sha(sid),exp,now,identity:{email:user.email,name:user.name}})
  if(!stored.ok)return err()
  return redirect('/tai-khoan?auth=success',[clear,cookie(SESSION,await seal(env.CUSTOMER_SIGNING_KEY,'session',{account,sid,exp}),SESSION_MS/1000)])
 }catch{return err()}
}
const internal=(env,account,data)=>env.CUSTOMER_STORE.getByName('customer-v1:'+account).fetch(new Request('https://customer.internal/dispatch',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}))
export async function customerFetch(req,env={},fetcher=fetch,now=Date.now()){
 const u=new URL(req.url),route=u.pathname
 if(!safeOrigin(env)||u.origin!==originOf(env)||!route.startsWith(P+'/'))return fail(404,'not-found')
 if(route===P+'/config'&&req.method==='GET')return json({enabled:!!config(env),bookingEnabled:false,properties:PROPERTIES})
 if(!config(env))return fail(503,'disabled')
 try{
  if(route===P+'/auth/google/start')return await start(req,env,now)
  if(route===P+'/auth/google/callback')return await callback(req,env,fetcher,now)
  if(u.search)return fail(400,'query')
  const session=await unseal(env.CUSTOMER_SIGNING_KEY,'session',cookieValue(req,SESSION))
  if(!session||session.exp<=now||!idRE.test(session.account)||!idRE.test(session.sid))return fail(401,'sign-in')
  const sid=await sha(session.sid)
  if(req.method!=='GET'&&!own(req,env))return fail(403,'origin')
  let data={sid,now},body
  if(route===P+'/me'&&req.method==='GET')data.op='me'
  else if(route===P+'/profile'&&req.method==='PUT'){body=await bounded(req);exact(body,['name','phone']);data={...data,op:'profile',name:text(body.name,120,true),phone:text(body.phone,30)};if(data.phone&&!/^\+?[\d ().-]{7,30}$/.test(data.phone))return fail(400,'phone')}
  else if(route===P+'/cart'&&req.method==='POST'){body=await bounded(req);data={...data,op:'cart-add',stay:validateStay(body,now)}}
  else if(/^\/api\/customer\/v1\/cart\/[A-Za-z0-9_-]{43}$/.test(route)&&req.method==='DELETE')data={...data,op:'cart-remove',id:route.split('/').at(-1)}
  else if(route===P+'/bookings'&&req.method==='GET')data.op='history'
  else if(route===P+'/bookings'&&req.method==='POST')data.op='booking-disabled'
  else if(route===P+'/logout'&&req.method==='POST')data.op='logout'
  else if(route===P+'/account'&&req.method==='DELETE'){body=await bounded(req);exact(body,['confirm']);if(body.confirm!==true)return fail(400,'confirmation');data.op='delete'}
  else return fail(404,'not-found')
  const result=await internal(env,session.account,data)
  const out=new Response(result.body,{status:result.status,headers:{...headers,'Content-Type':'application/json'}})
  if(['logout','delete'].includes(data.op)&&result.ok)out.headers.append('Set-Cookie',cookie(SESSION,'',0))
  return out
 }catch{return fail(400,'invalid-or-unavailable')}
}
// Private SQLite-backed DO per account. Profile + cart + max 8 sessions, no booking data
// sourced from a customer request. Transaction serializes concurrent browser edits.
export class CustomerStore{
 constructor(ctx){this.storage=ctx.storage}
 async fetch(req){
  if(req.url!=='https://customer.internal/dispatch'||req.method!=='POST')return fail(404,'not-found')
  try{
   const v=await bounded(req,8192)
   if(!idRE.test(v.sid)||!Number.isFinite(v.now))return fail(400,'invalid')
   const result=await this.storage.transaction(async tx=>{
    let record=await tx.get('record')
    if(v.op==='login'){
     if(!validEmail(v.identity?.email)||!Number.isFinite(v.exp)||v.exp<=v.now||v.exp>v.now+SESSION_MS)return {status:400,body:{error:'invalid'}}
     if(!record)record={profile:{name:text(v.identity.name,120),email:v.identity.email,phone:''},cart:[],sessions:{}}
     else record.profile.email=v.identity.email
     record.sessions=Object.fromEntries(Object.entries(record.sessions).filter(([,exp])=>exp>v.now).sort((a,b)=>b[1]-a[1]).slice(0,7))
     record.sessions[v.sid]=v.exp;await tx.put('record',record)
     return {status:200,body:{ok:true}}
    }
    if(!record||!record.sessions[v.sid]||record.sessions[v.sid]<=v.now)return {status:401,body:{error:'sign-in'}}
    const view=()=>({profile:record.profile,cart:record.cart,bookingEnabled:false})
    if(v.op==='me')return {status:200,body:view()}
    if(v.op==='history')return {status:200,body:{available:false,items:[]}}
    if(v.op==='booking-disabled')return {status:409,body:{error:'booking-not-open'}}
    if(v.op==='logout'){delete record.sessions[v.sid];await tx.put('record',record);return {status:200,body:{ok:true}}}
    if(v.op==='delete'){await tx.delete('record');return {status:200,body:{ok:true}}}
    if(v.op==='profile'){record.profile.name=text(v.name,120,true);record.profile.phone=text(v.phone,30)}
    else if(v.op==='cart-add'){
     const stay=validateStay(v.stay,v.now),id=await sha(JSON.stringify(stay))
     if(!record.cart.some(x=>x.id===id)){
      if(record.cart.length>=20)return {status:409,body:{error:'cart-full'}}
      record.cart.push({id,...stay})
     }
    }else if(v.op==='cart-remove')record.cart=record.cart.filter(x=>x.id!==v.id)
    else return {status:404,body:{error:'not-found'}}
    await tx.put('record',record);return {status:200,body:view()}
   })
   return json(result.body,result.status)
  }catch{return fail(503,'unavailable')}
 }
}
export default {fetch:(req,env)=>customerFetch(req,env)}
