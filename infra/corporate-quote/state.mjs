// Private Worker only (no workers.dev or public routes). SQLite-backed DO KV API.
export const RECIPIENTS=Object.freeze(['salalananhhotel@gmail.com','hotel@salalananh.com']);
export const QUOTE_RETENTION_DAYS=180;
export const CONSENT_VERSION='corporate-quote-v2';
export const QUOTE_MAX_BYTES=12_288;
const DAY=86400000, ID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const STATUS=['new','in-progress','closed'];
const quoteMode=env=>env.QUOTE_MODE==='live'?'live':'qa';
const SEGMENTS=['','international-experts','fdi-companies','contractors-engineers','manufacturing','long-thanh-airport','logistics-warehousing','hr-relocation'];
const encoder=new TextEncoder(),hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
const hash=async s=>hex(await crypto.subtle.digest('SHA-256',encoder.encode(s)));
const token=async(secret,value)=>hex(await crypto.subtle.sign('HMAC',await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']),encoder.encode(value)));
export class QuoteError extends Error{constructor(status,code){super(code);this.status=status;this.code=code}}
function reject(status,code){throw new QuoteError(status,code)}
export function safeResponse(data,status=200){return new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json;charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'}})}
export async function boundedJSON(request,limit=QUOTE_MAX_BYTES){
 if(!/^application\/json(?:;\s*charset=utf-8)?$/i.test(request.headers.get('content-type')||''))reject(415,'json-required');
 const size=request.headers.get('content-length');if(size!==null&&(!/^\d+$/.test(size)||Number(size)>limit))reject(413,'too-large');
 if(!request.body)reject(400,'invalid');
 const r=request.body.getReader(),chunks=[];let n=0;
 try{while(true){const {done,value}=await r.read();if(done)break;n+=value.byteLength;if(n>limit){await r.cancel();reject(413,'too-large')}chunks.push(value)}}finally{r.releaseLock()}
 const bytes=new Uint8Array(n);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.byteLength}
 try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))}catch{reject(400,'invalid-json')}
}
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
function keys(v,allowed){if(!plain(v)||Object.keys(v).some(k=>!allowed.includes(k)))reject(400,'invalid')}
const value=(v,max,required=true,multiline=false)=>{if(typeof v!=='string')reject(400,'invalid');const s=v.normalize('NFC').trim();if(s.length>max||required&&!s||/[<>\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(s)||!multiline&&/[\r\n\t]/.test(s))reject(400,'invalid');return s};
const date=(x)=>{if(typeof x!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x)||isNaN(Date.parse(x+'T00:00:00Z'))||new Date(x+'T00:00:00Z').toISOString().slice(0,10)!==x)reject(400,'invalid-date');return x};
const count=n=>{if(typeof n!=='number'||!Number.isSafeInteger(n)||n<1||n>10000)reject(400,'invalid-count');return n};
export function validateQuote(v,now=Date.now()){
 keys(v,['requestKey','segment','company','country','person','email','phone','work','arrival','departure','guests','rooms','extras','notes','consent','consentVersion','locale','website','invoicePreference']);
 if(!ID.test(v.requestKey||''))reject(400,'invalid-id');
 if(v.consent!==true||v.consentVersion!==CONSENT_VERSION)reject(400,'consent-required');
 if(v.invoicePreference!==undefined&&!['unspecified','required','not-required'].includes(v.invoicePreference))reject(400,'invalid-invoice-preference');
 if(v.website!==''||!SEGMENTS.includes(v.segment)||!['vi','en','zh'].includes(v.locale))reject(400,'invalid');
 const email=value(v.email,120).toLowerCase();if(!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(email))reject(400,'invalid-email');
 const phone=value(v.phone,30);if(!/^\+?[\d ().-]+$/.test(phone)||!/^\d{7,15}$/.test(phone.replace(/\D/g,'')))reject(400,'invalid-phone');
 const arrival=date(v.arrival),departure=date(v.departure),today=new Date(now+7*3600000).toISOString().slice(0,10);if(arrival<today||departure<=arrival||departure>new Date(now+5*366*DAY).toISOString().slice(0,10))reject(400,'invalid-date');
 return {requestKey:v.requestKey.toLowerCase(),segment:v.segment,company:value(v.company,120),country:value(v.country,120),person:value(v.person,120),email,phone,work:value(v.work,120),arrival,departure,guests:count(v.guests),rooms:count(v.rooms),extras:value(v.extras,600,false,true),notes:value(v.notes,600,false,true),consent:true,locale:v.locale,invoicePreference:v.invoicePreference??'unspecified'};
}
const active=(r,now=Date.now())=>!!r&&Number.isFinite(Date.parse(r.expiresAt))&&Date.parse(r.expiresAt)>now;
const ref=id=>'/sala/yeu-cau#'+id;
const summary=r=>({id:r.id,createdAt:r.createdAt,status:r.status,company:r.fields.company,arrival:r.fields.arrival,departure:r.fields.departure,rooms:r.fields.rooms,locale:r.fields.locale,notifications:r.notifications.map(({recipient,state,at})=>({recipient,state,at}))});
const publicReceipt=r=>({received:true,id:r.id,receivedAt:r.createdAt,bookingConfirmed:false,notifications:r.notifications.map(x=>({state:x.state}))});
const validActor=r=>/^firebase:[a-zA-Z0-9_-]{1,128}$/.test(r.headers.get('x-quote-actor')||'');
// Only explicitly pre-dispatch failure is retryable. Unknown send outcome does not resend automatically.
export class CorporateQuoteStore{
 constructor(ctx,env){this.ctx=ctx;this.storage=ctx.storage;this.env=env;}
 async fetch(request){
  try{
   const u=new URL(request.url),p=u.pathname,m=request.method;
   if(u.origin!=='https://quote.internal')reject(404,'not-found');
   if(p==='/create'&&m==='POST'&&!u.search)return await this.create(request);
   if(!validActor(request))reject(403,'forbidden');
   if(p==='/list'&&m==='GET')return await this.list(u);
   const match=p.match(/^\/lead\/([0-9a-f-]{36})(?:\/(status|retry|invoice-profile))?$/);
   if(!match||!ID.test(match[1])||u.search)reject(404,'not-found');
   if(!match[2]&&m==='GET')return safeResponse(await this.get(match[1]));
   if(match[2]==='status'&&m==='POST')return await this.updateStatus(request,match[1]);
   if(match[2]==='retry'&&m==='POST')return await this.retry(request,match[1]);
   if(match[2]==='invoice-profile'&&m==='POST')return await this.updateInvoiceProfile(request,match[1]);
   reject(405,'method-not-allowed')
  }catch(e){return safeResponse({error:e instanceof QuoteError?e.code:'unavailable'},e instanceof QuoteError?e.status:503)}
 }
 async create(request){
  const secret=this.env.QUOTE_RATE_SECRET;if(typeof secret!=='string'||secret.length<32)reject(503,'not-configured');
  const ip=request.headers.get('x-quote-client-ip');if(!ip||ip.length>80||!/^[0-9a-f:.]+$/i.test(ip))reject(400,'invalid-client');
  const now=Date.now(),data=validateQuote(await boundedJSON(request),now),mode=quoteMode(this.env);
  const qa=request.headers.get('x-quote-qa')==='true';if(mode==='qa'&&(!qa||!data.company.startsWith('TEST ')||!data.person.startsWith('TEST ')||!data.email.endsWith('@example.invalid'))||mode==='live'&&qa)reject(403,'mode-not-allowed');
  const fingerprint=await hash(JSON.stringify(data)),day=Math.floor(now/DAY),hour=Math.floor(now/3600000);
  const rateKey='rate:'+day+':'+hour+':'+await token(secret,day+'|'+ip),globalKey='rate:'+day+':'+hour+':all';
  const id=crypto.randomUUID(),createdAt=new Date(now).toISOString(),key='lead:'+createdAt+':'+id,idem='idem:'+data.requestKey;
  const r=await this.storage.transaction(async tx=>{
   const old=await tx.get(idem);if(old){if(old.fingerprint!==fingerprint)reject(409,'idempotency-conflict');const existing=await tx.get(old.key);if(!active(existing))reject(409,'request-expired');return {record:existing,duplicate:true}}
   const rate=await tx.get(rateKey)||0,global=await tx.get(globalKey)||0;if(rate>=5||global>=100)reject(429,'rate-limited');
   const {requestKey,...fields}=data,record={id,key,idem,createdAt,expiresAt:new Date(now+QUOTE_RETENTION_DAYS*DAY).toISOString(),source:mode==='qa'?'corporate-stays-TEST':'corporate-stays',mode,consent:{accepted:true,version:CONSENT_VERSION,at:createdAt},fields,status:'new',revision:1,notifications:RECIPIENTS.map(recipient=>({recipient,state:'queued',at:createdAt,attempts:0}))};
   await tx.put({[key]:record,['id:'+id]:key,[idem]:{key,fingerprint},[rateKey]:rate+1,[globalKey]:global+1,['queue:'+id]:true});return {record,duplicate:false}
  });
  // Data is durable before acknowledging. Alarm failures are recoverable via later admin list/retry.
  try{await this.storage.setAlarm(now+1000)}catch{}
  return safeResponse(publicReceipt(r.record),r.duplicate?200:201)
 }
 async get(id){const key=await this.storage.get('id:'+id),record=key&&await this.storage.get(key);if(!active(record))reject(404,'not-found');const {key:_k,idem:_i,...view}=record;return view}
 async list(u){
  const allowed=['status','before'];for(const [k] of u.searchParams)if(!allowed.includes(k))reject(400,'invalid');
  const status=u.searchParams.get('status')||'all',before=u.searchParams.get('before');
  if(status!=='all'&&!STATUS.includes(status))reject(400,'invalid');
  if(before&&!/^lead:\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z:[0-9a-f-]{36}$/.test(before))reject(400,'invalid');
  const scan=await this.storage.list({prefix:'lead:',reverse:true,limit:100,...(before?{end:before}:{})}),rows=[];
  let cursor=null,seen=0;for(const [k,r] of scan){cursor=k;seen++;if(active(r)&&(status==='all'||r.status===status))rows.push(summary(r));if(rows.length===30)break}
  const next=(seen===100||rows.length===30)?cursor:null;
  // Re-arm any unsent durable queue if previous scheduling was interrupted.
  if((await this.storage.list({prefix:'queue:',limit:1})).size)try{const alarm=await this.storage.getAlarm();if(alarm===null)await this.storage.setAlarm(Date.now()+1000)}catch{}
  return safeResponse({rows,next})
 }
 async updateStatus(req,id){
  const v=await boundedJSON(req,1024);keys(v,['status','revision']);if(!STATUS.includes(v.status)||!Number.isInteger(v.revision))reject(400,'invalid');
  const result=await this.storage.transaction(async tx=>{const k=await tx.get('id:'+id),r=k&&await tx.get(k);if(!active(r))reject(404,'not-found');if(r.revision!==v.revision)reject(409,'version-conflict');r.status=v.status;r.revision++;r.statusAt=new Date().toISOString();r.statusBy=req.headers.get('x-quote-actor');await tx.put(k,r);return r});
  return safeResponse(summary(result))
 }
 // Accounting preparation only: verified staff can record the buyer's company details.
 // No invoice is created or issued and no data is included in public receipts/email.
 async updateInvoiceProfile(req,id){
  const v=await boundedJSON(req,4096);
  keys(v,['revision','legalName','taxId','registeredAddress','billingEmail','poReference','costCenter']);
  if(!Number.isInteger(v.revision))reject(400,'invalid');
  const profile={
   legalName:value(v.legalName,180),taxId:value(v.taxId,40,false),
   registeredAddress:value(v.registeredAddress,240,true,true),
   billingEmail:value(v.billingEmail,120,false).toLowerCase(),
   poReference:value(v.poReference,80,false),costCenter:value(v.costCenter,80,false)
  };
  if(profile.taxId&&!/^[\p{L}\p{N} ._-]+$/u.test(profile.taxId))reject(400,'invalid-tax-id');
  if(profile.billingEmail&&!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(profile.billingEmail))reject(400,'invalid-email');
  const record=await this.storage.transaction(async tx=>{
   const k=await tx.get('id:'+id),r=k&&await tx.get(k);if(!active(r))reject(404,'not-found');
   if(r.revision!==v.revision)reject(409,'version-conflict');
   if(r.status!=='in-progress')reject(409,'invalid-status');
   // Stored within existing lead and its retention clock; no new shared company account.
   r.invoiceProfile={...profile,updatedAt:new Date().toISOString(),updatedBy:req.headers.get('x-quote-actor')};
   r.revision++;await tx.put(k,r);return r
  });
  return safeResponse({saved:true,revision:record.revision})
 }
 async retry(req,id){
  const v=await boundedJSON(req,1024);keys(v,['recipient']);if(!RECIPIENTS.includes(v.recipient))reject(400,'invalid');
  await this.storage.transaction(async tx=>{const k=await tx.get('id:'+id),r=k&&await tx.get(k);if(!active(r))reject(404,'not-found');const n=r.notifications.find(x=>x.recipient===v.recipient);if(n.state!=='failed-before-send'||n.attempts>=3)reject(409,'not-retryable');n.state='queued';n.at=new Date().toISOString();await tx.put({[k]:r,['queue:'+id]:true})});
  try{await this.storage.setAlarm(Date.now()+1000)}catch{};return safeResponse({queued:true})
 }
 async alarm(){
  // Re-arm first; if process crashes after claiming a send, next alarm records uncertain without retry.
  await this.storage.setAlarm(Date.now()+60000);
  const morePurge=await this.purgeExpired();
  const queue=this.env.QUOTE_EMAIL_ENABLED==='true'?await this.storage.list({prefix:'queue:',limit:12}):new Map();
  for(const q of queue.keys()){
   const id=q.slice(6);for(const recipient of RECIPIENTS)await this.deliver(id,recipient);
   await this.storage.transaction(async tx=>{const k=await tx.get('id:'+id),r=k&&await tx.get(k);if(!r||!r.notifications.some(n=>n.state==='queued'||n.state==='sending'))await tx.delete(q)})
  }
  const remaining=await this.storage.list({prefix:'queue:',limit:1});
  await this.storage.setAlarm(Date.now()+(morePurge||remaining.size&&this.env.QUOTE_EMAIL_ENABLED==='true'?60000:DAY))
 }
 async deliver(id,recipient){
  const claimed=await this.storage.transaction(async tx=>{const k=await tx.get('id:'+id),r=k&&await tx.get(k);if(!active(r))return null;const n=r.notifications.find(x=>x.recipient===recipient);if(n.state==='sending'){n.state='failed-uncertain';n.at=new Date().toISOString();await tx.put(k,r);return null}if(n.state!=='queued')return null;if(r.mode!==quoteMode(this.env)){n.state='failed-before-send';n.at=new Date().toISOString();await tx.put(k,r);return null}n.attempts++;n.at=new Date().toISOString();if(!this.env.EMAIL?.send||typeof this.env.QUOTE_FROM!=='string'||!/^[-a-z0-9._+]+@[-a-z0-9.]+\.[a-z]{2,}$/i.test(this.env.QUOTE_FROM)){n.state='failed-before-send';await tx.put(k,r);return null}n.state='sending';await tx.put(k,r);return {k,id:r.id,createdAt:r.createdAt,mode:r.mode,expiresAt:r.expiresAt}});
  if(!active(claimed))return;
  let next='failed-uncertain';try{const result=await this.env.EMAIL.send({to:recipient,from:this.env.QUOTE_FROM,subject:(claimed.mode==='qa'?'[TEST] ':'')+'Sala | Yêu cầu báo giá '+id,text:(claimed.mode==='qa'?'KIỂM THỬ – DỮ LIỆU GIẢ LẬP, KHÔNG PHẢI KHÁCH THẬT.\n':'')+'Sala nhận được yêu cầu báo giá doanh nghiệp.\nMã: '+id+'\nThời điểm (UTC): '+claimed.createdAt+'\nXem chi tiết trong Admin có đăng nhập: https://admin.salalananh.com'+ref(id)+'\nĐây chưa phải xác nhận đặt phòng.'});if(result?.messageId)next='sent'}catch{}
  await this.storage.transaction(async tx=>{const r=await tx.get(claimed.k);if(!active(r))return;const n=r.notifications.find(x=>x.recipient===recipient);if(n.state==='sending'){n.state=next;n.at=new Date().toISOString();await tx.put(claimed.k,r)}})
 }
 async purgeExpired(){
  const now=Date.now(),records=await this.storage.list({prefix:'lead:',limit:150});let removed=0;
  for(const [k,r] of records){if(active(r,now))break;await this.storage.transaction(async tx=>{const x=await tx.get(k);if(x&&!active(x,now)){await tx.delete([k,'id:'+x.id,x.idem,'queue:'+x.id]);removed++}})}
  const rates=await this.storage.list({prefix:'rate:',limit:150});let oldRates=0;for(const k of rates.keys()){if(Number(k.split(':')[1])>=Math.floor(now/DAY)-1)break;await this.storage.delete(k);oldRates++}
  return removed===150||oldRates===150

 }
}
export default {fetch(request,env){const u=new URL(request.url);if(u.origin!=='https://quote.internal'||!env.QUOTE_DO?.getByName)return safeResponse({error:'not-found'},404);return env.QUOTE_DO.getByName(quoteMode(env)==='qa'?'corporate-quotes-qa-v1':'corporate-quotes-v1').fetch(request)}};
