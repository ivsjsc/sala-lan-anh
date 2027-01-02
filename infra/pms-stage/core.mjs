// HotelCare E28 preparation: mock-only and never part of public booking authority.
export const properties = Object.freeze(['3','10','12','16']);
const ident = v => typeof v === 'string' && /^[A-Za-z0-9_.:-]{1,80}$/.test(v);
const plain = v => v && typeof v === 'object' && !Array.isArray(v);
const assert = (x,code='invalid-shape',status=400) => { if(!x) throw Object.assign(new Error(code),{status}); };
const exact = (v,keys) => plain(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const unique = xs => new Set(xs).size===xs.length;
const validInt = n => Number.isSafeInteger(n)&&n>=0;
const blank = () => ({revision:0, settings:{provider:'manual',mode:'disabled',endpoint:'',tenantId:'',clientId:'',externalPropertyId:'',credentialRef:'',timezone:'Asia/Ho_Chi_Minh',priceMode:'unspecified',roomMappings:[],rateMappings:[]}, killSwitch:true, state:'OFF', lastTest:null, catalog:null, journal:[], bookingEnabled:false});
const codes = new Set(['ok','invalid-config','auth-rejected','gateway-unavailable','invalid-contract','property-mismatch','mapping-invalid','stopped','saved','mapping-checked','stale-config']);
function redacted(e){return codes.has(e?.message)?e.message:'gateway-unavailable'}
function checkIdentity(p, expected){assert(plain(p)&&p.propertyId===expected.externalPropertyId&&p.tenantId===expected.tenantId&&p.currency==='VND'&&p.timezone==='Asia/Ho_Chi_Minh','property-mismatch',502);}
function summarize(body, cfg){
 checkIdentity(body?.property,cfg);
 assert(Array.isArray(body.inventoryPools)&&body.inventoryPools.length>0&&body.inventoryPools.length<=100&&Array.isArray(body.ratePlans)&&body.ratePlans.length>0&&body.ratePlans.length<=100&&validInt(body.version)&&typeof body.policies?.taxIncluded==='boolean','invalid-contract',502);
 const rooms=body.inventoryPools.map(r=>{assert(ident(r.roomTypeId)&&ident(r.code)&&validInt(r.basePriceVnd)&&validInt(r.totalUnits)&&r.status==='ACTIVE','invalid-contract',502);return {id:r.roomTypeId,code:r.code,basePriceVnd:r.basePriceVnd};});
 const ids=rooms.map(x=>x.id);assert(unique(ids)&&unique(rooms.map(x=>x.code)),'invalid-contract',502);
 const rates=body.ratePlans.map(r=>{assert(ident(r.ratePlanId)&&ident(r.code)&&r.status==='ACTIVE'&&r.billingBasis==='Nightly'&&Array.isArray(r.applicableRoomTypeIds)&&r.applicableRoomTypeIds.length&&unique(r.applicableRoomTypeIds)&&r.applicableRoomTypeIds.every(x=>ids.includes(x))&&Number.isFinite(r.modifierValue)&&['Percent','Fixed'].includes(r.modifierType),'invalid-contract',502);return {id:r.ratePlanId,code:r.code,roomIds:r.applicableRoomTypeIds.slice(),modifierType:r.modifierType,modifierValue:r.modifierValue};});
 assert(unique(rates.map(x=>x.id))&&unique(rates.map(x=>x.code)),'invalid-contract',502);
 assert((cfg.priceMode==='after-tax')===body.policies.taxIncluded,'mapping-invalid',422);
 return {rooms,rates,version:body.version,taxIncluded:body.policies.taxIncluded,source:'SYNTHETIC_READ_ONLY'};
}
function mappingCheck(mapping, key, values, requireAll){
 assert(Array.isArray(mapping)&&mapping.length<=100&&(!requireAll||mapping.length>0)&&mapping.every(r=>exact(r,['localId','externalId'])&&ident(r.localId)&&ident(r.externalId))&&unique(mapping.map(r=>r.localId))&&unique(mapping.map(r=>r.externalId)),'mapping-invalid',422);
 if(values) assert(mapping.every(r=>values.includes(r.externalId)),'mapping-invalid',422);
}
function configCheck(cfg,p,registry){
 assert(exact(cfg,['provider','mode','endpoint','tenantId','clientId','externalPropertyId','credentialRef','timezone','priceMode','roomMappings','rateMappings']));
 assert(cfg.mode!=='live','live-locked',403);
 assert(['manual','hotelcare'].includes(cfg.provider)&&['disabled','test'].includes(cfg.mode)&&cfg.timezone==='Asia/Ho_Chi_Minh'&&['unspecified','before-tax','after-tax'].includes(cfg.priceMode),'invalid-config');
 mappingCheck(cfg.roomMappings,'room',null,false);mappingCheck(cfg.rateMappings,'rate',null,false);
 if(cfg.mode==='disabled'){assert(cfg.provider==='manual' && ['endpoint','tenantId','clientId','externalPropertyId','credentialRef'].every(k=>cfg[k]==='')&&cfg.roomMappings.length===0&&cfg.rateMappings.length===0,'invalid-config');return;}
 const policy=registry[p];
 assert(policy&&policy.synthetic===true&&cfg.provider==='hotelcare'&&cfg.endpoint===policy.endpointId&&cfg.tenantId===policy.tenantId&&cfg.clientId===policy.clientId&&cfg.externalPropertyId===policy.externalPropertyId&&cfg.credentialRef===policy.credentialRef&&['before-tax','after-tax'].includes(cfg.priceMode),'invalid-config');
 assert([cfg.tenantId,cfg.clientId,cfg.externalPropertyId,cfg.credentialRef].every(ident),'invalid-config');assert(cfg.roomMappings.every(x=>policy.localRoomIds.includes(x.localId))&&cfg.rateMappings.every(x=>policy.localRateIds.includes(x.localId)),'mapping-invalid',422);
}
async function readBody(response,max=128000){
 assert(response.body,'invalid-contract',502);
 const reader=response.body.getReader();let bytes=0;const chunks=[];
 try{for(;;){const {value,done}=await reader.read();if(done)break;bytes+=value.byteLength;assert(bytes<=max,'invalid-contract',502);chunks.push(value);}}finally{await reader.cancel().catch(()=>{});}
 const b=new Uint8Array(bytes);let i=0;for(const c of chunks){b.set(c,i);i+=c.byteLength;}
 try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b));}catch{assert(false,'invalid-contract',502);}
}
// Registry and resolver are injected ONLY from trusted server config. Mock endpoint may be local with a trusted CA.
export function createStageService({registry,resolveSecret,store,fetchImpl=fetch,clock=()=>new Date(),timeoutMs=10000,propertyIds=properties,readGateway=null}){
 assert(Array.isArray(propertyIds)&&unique(propertyIds)&&propertyIds.every(p=>properties.includes(p)||['aster','birch'].includes(p)),'invalid-config');assert(propertyIds.every(p=>properties.includes(p))&&!readGateway||propertyIds.every(p=>['aster','birch'].includes(p))&&typeof readGateway==='function','invalid-config');
 for(const p of propertyIds){const r=registry[p];assert(r?.synthetic===true&&Array.isArray(r.localRoomIds)&&r.localRoomIds.every(ident)&&Array.isArray(r.localRateIds)&&r.localRateIds.every(ident)&&ident(r.endpointId)&&ident(r.credentialRef)&&ident(r.tenantId)&&ident(r.clientId)&&ident(r.externalPropertyId),'invalid-config');const u=new URL(r.origin);assert(u.protocol==='https:'&&!u.username&&!u.password&&!u.search&&!u.hash&&u.pathname==='/'&&u.origin===r.origin,'invalid-config');}
 assert(unique(propertyIds.map(p=>registry[p].externalPropertyId))&&unique(propertyIds.map(p=>registry[p].clientId))&&unique(propertyIds.map(p=>registry[p].credentialRef)),'invalid-config');
 const authorize=(actor,p)=>assert(actor?.capabilities?.includes('pms:owner')&&actor?.propertyIds?.includes(p),'forbidden',403);
 const event=(rec,kind,code)=>{rec.journal=[{event:kind,code,at:clock().toISOString()},...rec.journal].slice(0,50);};
 async function get(cfg,p,path,scope='catalog.read'){
  let key;try{key=await resolveSecret({propertyId:p,credentialRef:cfg.credentialRef,scope,clientId:cfg.clientId,tenantId:cfg.tenantId});}catch{assert(false,'auth-rejected',401);}
  assert(typeof key==='string'&&/^[0-9a-f]{64}$/i.test(key),'auth-rejected',401);
  const u=new URL(path,registry[p].origin);assert(u.origin===registry[p].origin&&u.pathname.startsWith('/api/v1/properties'),'invalid-config');
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),timeoutMs);
  try{const r=await fetchImpl(u,{method:'GET',redirect:'error',cache:'no-store',signal:ctrl.signal,headers:{Authorization:'Bearer '+key,Accept:'application/json'}});assert(r.status!==401&&r.status!==403,'auth-rejected',401);assert(r.ok,'gateway-unavailable',502);assert(/^application\/json(?:;|$)/i.test(r.headers.get('content-type')||''),'invalid-contract',502);return await readBody(r);}
  catch(e){throw Object.assign(new Error(redacted(e)),{status:e.status||502});}finally{clearTimeout(timer);key=undefined;}
 }
 async function execute(op,input,actor){
  if(op==='config'){assert(actor?.capabilities?.includes('pms:owner'),'forbidden',403);const ids=propertyIds.filter(p=>actor.propertyIds?.includes(p));return {properties:ids,settingsByProperty:Object.fromEntries(ids.map(p=>[p,{endpoint:registry[p].endpointId,tenantId:registry[p].tenantId,clientId:registry[p].clientId,externalPropertyId:registry[p].externalPropertyId,credentialRef:registry[p].credentialRef}])),liveLocked:true,synthetic:true};}
  const p=input?.propertyId;assert(propertyIds.includes(p),'property-not-found',404);authorize(actor,p);
  if(op==='read')return store.read(p,blank);
  if(op==='save'||op==='stop')return store.update(p,blank,r=>{assert(r.revision===input.revision,'version-conflict',409);if(op==='save')configCheck(input.settings,p,registry);r.settings=op==='save'?structuredClone(input.settings):blank().settings;r.killSwitch=true;r.catalog=null;r.lastTest=null;r.state='OFF';r.revision++;event(r,op,op==='stop'?'stopped':'saved');return r;});
  assert(['test','import'].includes(op),'not-found',404);
  const start=await store.read(p,blank);assert(start.revision===input.revision,'version-conflict',409);configCheck(start.settings,p,registry);assert(start.settings.mode==='test','invalid-config');
  // Reserve a revision before outbound call. Concurrent stop/config cannot publish stale results.
  const reserved=await store.update(p,blank,r=>{assert(r.revision===start.revision,'version-conflict',409);r.revision++;r.state='OFF';r.catalog=null;r.lastTest=null;return r;});
  let catalog=null,code='ok';try{
   if(readGateway){catalog=await readGateway({settings:start.settings,propertyId:p,registry:registry[p],clock});}else{
   const list=await get(start.settings,p,'/api/v1/properties');assert(Array.isArray(list.properties)&&list.properties.length===1,'property-mismatch',502);checkIdentity(list.properties[0],start.settings);
   const body=await get(start.settings,p,'/api/v1/properties/'+encodeURIComponent(start.settings.externalPropertyId)+'/catalog');catalog=summarize(body,start.settings);
   const from='2027-02-15',to='2027-02-16';
   const availability=await get(start.settings,p,'/api/v1/properties/'+encodeURIComponent(start.settings.externalPropertyId)+'/availability?from='+from+'&to='+to,'availability.read');
   assert(availability?.propertyId===start.settings.externalPropertyId&&availability.timezone==='Asia/Ho_Chi_Minh'&&availability.interval?.from===from&&availability.interval?.to===to&&availability.interval?.semantics==='[from,to)'&&Array.isArray(availability.items)&&availability.items.length>0&&availability.items.length<=100&&availability.pagination?.hasMore===false,'invalid-contract',502);
   assert(Number.isFinite(Date.parse(availability.asOf))&&Math.abs(clock().getTime()-Date.parse(availability.asOf))<=300000&&validInt(availability.revision),'invalid-contract',502);
   assert(unique(availability.items.map(x=>x.date+'|'+x.roomTypeId+'|'+x.ratePlanId)),'invalid-contract',502);
   assert(availability.items.every(x=>Number.isFinite(Date.parse(x.asOf))&&Math.abs(clock().getTime()-Date.parse(x.asOf))<=300000&&validInt(x.revision)&&x.date===from&&x.currency==='VND'&&x.pricingBasis==='PER_NIGHT'&&x.taxIncluded===catalog.taxIncluded&&(x.availableUnits===null?x.availabilityStatus!=='OPEN':validInt(x.availableUnits))&&(x.totalAmountVnd===null?x.availabilityStatus!=='OPEN':validInt(x.totalAmountVnd))&&[x.baseAmountVnd,x.taxAmountVnd,x.feeAmountVnd].every(n=>n===undefined||n===null||validInt(n))&&['OPEN','STOP_SELL','SOLD_OUT','CLOSED','UNKNOWN'].includes(x.availabilityStatus)&&plain(x.restrictions)&&typeof x.restrictions.stopSell==='boolean'&&catalog.rooms.some(r=>r.id===x.roomTypeId)&&catalog.rates.some(r=>r.id===x.ratePlanId&&r.roomIds.includes(x.roomTypeId))),'invalid-contract',502);
   }
   if(op==='import'){if(readGateway)assert(start.settings.roomMappings.length===catalog.rooms.length&&start.settings.rateMappings.length===catalog.rates.length,'mapping-invalid',422);mappingCheck(start.settings.roomMappings,'room',catalog.rooms.map(x=>x.id),true);mappingCheck(start.settings.rateMappings,'rate',catalog.rates.map(x=>x.id),true);for(const r of start.settings.roomMappings)assert(start.settings.rateMappings.some(m=>catalog.rates.find(x=>x.id===m.externalId)?.roomIds.includes(r.externalId)),'mapping-invalid',422);}
   }catch(e){code=redacted(e);catalog=null;}
  return store.update(p,blank,r=>{assert(r.revision===reserved.revision,'version-conflict',409);r.revision++;r.lastTest={at:clock().toISOString(),state:code==='ok'?'MOCK_CHECKED':'OFF',code,synthetic:true};r.state=r.lastTest.state;r.catalog=catalog;r.killSwitch=true;r.bookingEnabled=false;event(r,op,code);return r;});
 }
 return {execute};
}
export function memoryStore(){const map=new Map();let queue=Promise.resolve();return {async read(p,init){await queue;return structuredClone(map.get(p)??init());},update(p,init,fn){const run=queue.then(()=>{const v=fn(structuredClone(map.get(p)??init()));map.set(p,structuredClone(v));return structuredClone(v);});queue=run.catch(()=>{});return run;}}}
