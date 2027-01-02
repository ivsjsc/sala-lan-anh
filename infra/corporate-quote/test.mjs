import assert from 'node:assert/strict';import worker,{CorporateQuoteStore,RECIPIENTS,CONSENT_VERSION} from './state.mjs';import {publicQuoteGateway,adminQuoteGateway} from './gateway.mjs';import fs from 'node:fs';
const clone=x=>structuredClone(x)
export class FakeStorage{
 constructor(){this.map=new Map();this.at=null;this.chain=Promise.resolve()}
 async get(k){return clone(this.map.get(k))}
 async put(k,v){if(typeof k==='string')this.map.set(k,clone(v));else for(const [a,b] of Object.entries(k))this.map.set(a,clone(b))}
 async delete(k){for(const x of Array.isArray(k)?k:[k])this.map.delete(x)}
 async list({prefix='',reverse=false,limit=1000,end}={}){const entries=[...this.map].filter(([k])=>k.startsWith(prefix)&&(!end||k<end)).sort(([a],[b])=>a.localeCompare(b));return new Map(clone((reverse?entries.reverse():entries).slice(0,limit)))}
 async setAlarm(at){this.at=at}async getAlarm(){return this.at}
 transaction(fn){const work=this.chain.then(async()=>{const before=clone(this.map);try{return await fn(this)}catch(e){this.map=before;throw e}});this.chain=work.catch(()=>{});return work}
}
const delta=days=>new Date(Date.now()+days*86400000).toISOString().slice(0,10);
export const synthetic=()=>({requestKey:crypto.randomUUID(),segment:'',locale:'vi',website:'',consent:true,consentVersion:CONSENT_VERSION,company:'TEST QA & Co',person:'TEST Applicant',email:'qa@example.invalid',phone:'+84 900 000 000',work:'QA only',country:'VN',arrival:delta(10),departure:delta(11),guests:2,rooms:1,extras:'TEST',notes:'TEST ONLY'});
export function harness(){const storage=new FakeStorage(),sent=[],env={QUOTE_MODE:'live',QUOTE_EMAIL_ENABLED:'true',QUOTE_RATE_SECRET:'synthetic-test-only-secret-1234567890',QUOTE_FROM:'qa@example.invalid',EMAIL:{async send(msg){sent.push(msg);return {messageId:'test-'+sent.length}}}},store=new CorporateQuoteStore({storage},env),binding={QUOTE_INTAKE_ENABLED:'true',QUOTE_STATE:{fetch:r=>store.fetch(r)}},actor={status:200,uid:'qa_actor',appRole:'administrator'};return {storage,sent,env,store,binding,actor}}
const assets={html:'QA',style:'QA',script:'QA'};
export const publicReq=(body,ip='192.0.2.20',overrides={})=>new Request('https://salalananh.com/api/public/corporate-quote',{method:'POST',headers:{origin:'https://salalananh.com','content-type':'application/json','CF-Connecting-IP':ip,'sec-fetch-site':'same-origin',...overrides},body:JSON.stringify(body)});
const adminReq=(suffix='',method='GET',body,origin='https://admin.salalananh.com')=>new Request('https://admin.salalananh.com/api/admin/corporate-quotes'+suffix,{method,headers:{'content-type':'application/json',origin},...(body?{body:JSON.stringify(body)}:{})});
if(process.argv[1]===new URL(import.meta.url).pathname){
 const {storage,sent,env,store,binding,actor}=harness(),create=(v,ip,over)=>publicQuoteGateway(publicReq(v,ip,over),binding),admin=(suffix='',method='GET',body,identity=actor,allow=true,origin)=>adminQuoteGateway(adminReq(suffix,method,body,origin),binding,identity,allow,assets);
 const bad=[{consent:false},{email:'bad'},{phone:'NaN'},{departure:delta(0)},{rooms:0},{website:'spam'},{company:'<img onerror>'},{notes:'a'.repeat(601)},{source:'unexpected'}];
 for(const patch of bad)assert.equal((await create({...synthetic(),...patch})).status,400);
 assert.equal((await create(synthetic(),'192.0.2.20',{origin:'https://evil.example'})).status,403);
 assert.equal((await publicQuoteGateway(new Request('https://salalananh.com/api/public/corporate-quote'),binding)).status,405);
 assert.equal((await create({...synthetic(),notes:'中'.repeat(6000)})).status,413);
 assert.equal((await publicQuoteGateway(publicReq(synthetic()),{})).status,503);assert.equal((await publicQuoteGateway(publicReq(synthetic()),{...binding,QUOTE_INTAKE_ENABLED:'false'})).status,503);assert.equal(storage.map.size,0);console.log('PASS validation, consent, origin, honeypot, size and missing storage; no write');
 const a=synthetic(),r=await create(a),receipt=await r.json();assert.equal(r.status,201);assert(receipt.received);assert.equal(receipt.bookingConfirmed,false);assert.equal(receipt.notifications.length,2);assert(!JSON.stringify(receipt).includes(a.email));assert(!JSON.stringify(receipt).includes(a.company));
 const replay=await create(a);assert.equal(replay.status,200);assert.equal((await replay.json()).id,receipt.id);assert.equal((await create({...a,company:'different'})).status,409);
 const concurrent=synthetic(),pair=await Promise.all([create(concurrent,'192.0.2.99'),create(concurrent,'192.0.2.99')]);assert.deepEqual(pair.map(x=>x.status).sort(),[200,201]);assert.equal((await pair[0].json()).id,(await pair[1].json()).id);
 for(let i=0;i<4;i++)assert.equal((await create(synthetic())).status,201);assert.equal((await create(synthetic())).status,429);assert.equal((await create(a)).status,200);
 assert.equal((await admin('', 'GET',null,{status:401},false)).status,401);assert.equal((await admin('', 'GET',null,{status:200,uid:'qa_viewer'},false)).status,403);assert.equal((await store.fetch(new Request('https://quote.internal/list'))).status,403);
 const list=await (await admin()).json();assert.equal(list.rows.length,6);assert(!JSON.stringify(list).includes(a.email));const detail=await (await admin('/'+receipt.id)).json();assert.equal(detail.fields.email,a.email);assert.equal(detail.consent.accepted,true);assert.equal(detail.source,'corporate-stays');assert(!JSON.stringify([...storage.map.keys()]).includes('192.0.2.20'));console.log('PASS stored receipt, duplicate/concurrent replay, conflict, rate and role-scoped Admin');
 assert.equal((await admin('/'+receipt.id+'/status','POST',{status:'in-progress',revision:1},actor,true,'https://evil.example')).status,403);
 assert.equal((await admin('/'+receipt.id+'/status','POST',{status:'in-progress',revision:1})).status,200);assert.equal((await admin('/'+receipt.id+'/status','POST',{status:'closed',revision:1})).status,409);
 assert.equal((await (await admin('?status=in-progress')).json()).rows.length,1);
 env.QUOTE_EMAIL_ENABLED='false';await store.alarm();assert.equal(sent.length,0);env.QUOTE_EMAIL_ENABLED='true';await store.alarm();assert.equal(sent.length,12);assert.deepEqual(new Set(sent.map(m=>m.to)),new Set(RECIPIENTS));assert(!sent.some(m=>m.text.includes(a.email)||m.text.includes(a.company)));assert(sent.every(m=>m.text.includes('https://admin.salalananh.com/sala/yeu-cau#')));
 await store.alarm();assert.equal(sent.length,12);let view=await(await admin('/'+receipt.id)).json();assert(view.notifications.every(x=>x.state==='sent'));assert.equal((await admin('/'+receipt.id+'/retry','POST',{recipient:RECIPIENTS[0]})).status,409);console.log('PASS status revision, two fixed recipient fake delivery, no resend or customer PII in email');
 const b=await(await create(synthetic(),'192.0.2.22')).json();const good=env.EMAIL;delete env.EMAIL;await store.alarm();view=await(await admin('/'+b.id)).json();assert(view.notifications.every(x=>x.state==='failed-before-send'));env.EMAIL=good;assert.equal((await admin('/'+b.id+'/retry','POST',{recipient:RECIPIENTS[0]})).status,200);await store.alarm();assert.equal(sent.length,13);view=await(await admin('/'+b.id)).json();assert.equal(view.notifications[0].state,'sent');assert.equal(view.notifications[1].state,'failed-before-send');
 const c=await(await create(synthetic(),'192.0.2.23')).json();env.EMAIL={async send(){throw Error('uncertain network after posting')}};await store.alarm();view=await(await admin('/'+c.id)).json();assert(view.notifications.every(x=>x.state==='failed-uncertain'));assert.equal((await admin('/'+c.id+'/retry','POST',{recipient:RECIPIENTS[0]})).status,409);
 const key=await storage.get('id:'+c.id),record=await storage.get(key);record.expiresAt=new Date(0).toISOString();await storage.put(key,record); // older keys are not expired by design; test separate storage retention order.
 const x=harness(),older=synthetic(),rr=await(await publicQuoteGateway(publicReq(older),x.binding)).json(),kk=await x.storage.get('id:'+rr.id),old=await x.storage.get(kk);old.expiresAt=new Date(0).toISOString();await x.storage.put(kk,old);await x.store.purgeExpired();assert.equal(await x.storage.get('id:'+rr.id),undefined);assert.equal(await x.storage.get(old.idem),undefined);
 console.log('PASS missing sender preserved, selective safe retry, uncertain outcome fail-closed, retention purge');
 const z=harness(),payload=synthetic(),receiptZ=await(await publicQuoteGateway(publicReq(payload),z.binding)).json(),zkey=await z.storage.get('id:'+receiptZ.id),zr=await z.storage.get(zkey),originalNow=Date.now; let clock=originalNow();
 try {
  Date.now=()=>clock;zr.expiresAt=new Date(clock+1).toISOString();zr.notifications[0].state='failed-before-send';await z.storage.put(zkey,zr);
  const az=(suffix='',method='GET',body)=>adminQuoteGateway(adminReq(suffix,method,body),z.binding,z.actor,true,assets);
  assert.equal((await az('/'+receiptZ.id)).status,200);assert.equal((await(await az()).json()).rows.length,1);
  clock++;
  assert.equal((await az('/'+receiptZ.id)).status,404);assert.equal((await(await az()).json()).rows.length,0);
  assert.equal((await az('/'+receiptZ.id+'/status','POST',{status:'closed',revision:1})).status,404);
  assert.equal((await az('/'+receiptZ.id+'/retry','POST',{recipient:RECIPIENTS[0]})).status,404);
  assert.equal((await publicQuoteGateway(publicReq(payload),z.binding)).status,409);
  assert.equal((await publicQuoteGateway(publicReq({...payload,consentVersion:'corporate-quote-v1'}),z.binding)).status,400);
  await z.store.deliver(receiptZ.id,RECIPIENTS[1]);assert.equal(z.sent.length,0);
  await z.store.alarm();assert.equal(z.sent.length,0);assert.equal(await z.storage.get(zkey),undefined);
 } finally {Date.now=originalNow}
 console.log('PASS exact expiry boundary: no detail/list/status/retry/replay or recipient dispatch, purge before send; stale consent rejected');
 const qa=harness();qa.env.QUOTE_MODE='qa';qa.env.QUOTE_EMAIL_ENABLED='false';assert.equal((await publicQuoteGateway(publicReq(synthetic()),qa.binding)).status,403);
 const testPayload=synthetic();const qaRequest=()=>new Request('https://quote.internal/create',{method:'POST',headers:{'content-type':'application/json','x-quote-client-ip':'192.0.2.80','x-quote-qa':'true'},body:JSON.stringify(testPayload)});
 const qr=await qa.store.fetch(qaRequest());assert.equal(qr.status,201);const qid=(await qr.json()).id;await qa.store.alarm();assert.equal(qa.sent.length,0);qa.env.QUOTE_EMAIL_ENABLED='true';await qa.store.alarm();assert.equal(qa.sent.length,2);assert(qa.sent.every(m=>m.subject.startsWith('[TEST]')));qa.env.QUOTE_MODE='live';assert.equal((await qa.store.fetch(qaRequest())).status,403);const names=[];const mockDO={getByName(name){names.push(name);return {fetch:async()=>new Response('stub')}}};await worker.fetch(qaRequest(),{QUOTE_MODE:'qa',QUOTE_DO:mockDO});await worker.fetch(qaRequest(),{QUOTE_MODE:'live',QUOTE_DO:mockDO});assert.deepEqual(names,['corporate-quotes-qa-v1','corporate-quotes-v1']);console.log('PASS QA-only synthetic intake, separate durable object names and explicitly labelled fake notifications');
}
