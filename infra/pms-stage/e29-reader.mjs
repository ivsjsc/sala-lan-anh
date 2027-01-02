// Dedicated, locally scoped E29 reader. It does not synthesize missing v1 fields.
// Only Aster/Birch fixture profiles from pinned E29 JSON. No Sala property mapping.
const ids=Object.freeze(['aster','birch']);
const fail=(condition,reason='invalid-contract')=>{if(!condition)throw Object.assign(new Error(reason),{status:502});};
const int=n=>Number.isSafeInteger(n)&&n>=0;
const unique=rows=>new Set(rows).size===rows.length;
const textId=v=>typeof v==='string'&&/^[A-Za-z0-9_.:-]{1,80}$/.test(v);
const fresh=(s,now)=>{let t=Date.parse(s);return Number.isFinite(t)&&t<=now&&now-t<=300000;};
export function e29Registry(config,origin){
 fail(config.mode==='TEST'&&config.currency==='VND'&&config.timezone==='Asia/Ho_Chi_Minh'&&config.priceMode==='taxIncluded'&&config.bookingDirection==='off','invalid-config');
 const u=new URL(origin);fail(u.protocol==='https:'&&u.hostname==='127.0.0.1'&&u.port&&u.origin===origin,'invalid-config');
 fail(Object.keys(config.properties).sort().join(',')==='aster,birch','invalid-config');
 const out={};for(const id of ids){let p=config.properties[id];fail([p.tenantId,p.clientId,p.propertyId].every(v=>typeof v==='string'&&/^[a-f0-9-]{36}$/.test(v))&&p.credentialRef==='HC_TEST_'+id.toUpperCase()+'_READ','invalid-config');out[id]={synthetic:true,origin,endpointId:'E29-LOOPBACK-TEST',tenantId:p.tenantId,clientId:p.clientId,externalPropertyId:p.propertyId,credentialRef:p.credentialRef,localRoomIds:['QA-DLX','QA-STD'],localRateIds:['QA-BAR','QA-BF']};}
 return out;
}
export function createE29Reader({resolveSecret,fetchImpl=fetch,timeoutMs=3000}) {
 return async ({settings:s,propertyId,registry:r,clock})=>{
  fail(ids.includes(propertyId)&&s.endpoint===r.endpointId&&s.tenantId===r.tenantId&&s.clientId===r.clientId&&s.externalPropertyId===r.externalPropertyId&&s.credentialRef===r.credentialRef&&s.priceMode==='after-tax','invalid-config');
  const uri='/api/v1/properties/'+encodeURIComponent(s.externalPropertyId);
  async function get(resource,q,scope){
   let secret;try{secret=await resolveSecret({propertyId,credentialRef:r.credentialRef,scope,clientId:s.clientId,tenantId:s.tenantId});}catch{fail(false,'auth-rejected');}
   fail(typeof secret==='string'&&/^[a-f0-9]{64}$/.test(secret),'auth-rejected');
   const u=new URL(uri+'/'+resource,r.origin);fail(u.origin===r.origin,'invalid-config');u.search=new URLSearchParams(q).toString();
   const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),timeoutMs);let response;
   try{
    response=await fetchImpl(u,{method:'GET',redirect:'error',cache:'no-store',signal:abort.signal,headers:{Authorization:'Bearer '+secret,'X-Tenant-Id':s.tenantId,'X-Client-Id':s.clientId,Accept:'application/json'}});
    if([401,403].includes(response.status))fail(false,'auth-rejected');
    fail(response.ok&&/^application\/json(?:;|$)/i.test(response.headers.get('content-type')||''),'gateway-unavailable');
    const rd=response.body.getReader(),chunks=[];let n=0;try{for(;;){let {done,value}=await rd.read();if(done)break;n+=value.byteLength;fail(n<=128000);chunks.push(value);}}finally{await rd.cancel().catch(()=>{});}
    const bytes=new Uint8Array(n);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
    try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}catch{fail(false);}
   }finally{clearTimeout(timer);secret=undefined;}
  }
  const cat=await get('catalog',{},'catalog.read'),p=cat?.property;
  fail(p?.propertyId===s.externalPropertyId&&p.tenantId===s.tenantId&&p.currency==='VND'&&p.timezone==='Asia/Ho_Chi_Minh','property-mismatch');
  fail(p.bookingMode==='OFF'&&cat.capabilities?.bookingEnabled===false&&cat.capabilities?.supportsHolds===false&&cat.capabilities?.paymentsEnabled===false&&fresh(p.serverTimeUtc,clock().getTime()));
  fail(Array.isArray(cat.inventoryPools)&&cat.inventoryPools.length>0&&cat.inventoryPools.length<=100&&Array.isArray(cat.ratePlans)&&cat.ratePlans.length>0&&cat.ratePlans.length<=100);
  const rooms=cat.inventoryPools.map(x=>{fail(textId(x.roomTypeId)&&x.status==='ACTIVE'&&int(x.basePriceVnd)&&int(x.totalUnits));return {id:x.roomTypeId,code:null,basePriceVnd:x.basePriceVnd,units:x.totalUnits};});
  const roomIds=rooms.map(r=>r.id);fail(unique(roomIds));
  const rates=cat.ratePlans.map(x=>{fail(textId(x.ratePlanId)&&x.status==='ACTIVE'&&x.billingBasis==='Nightly'&&int(x.nightlySupplementVnd)&&Array.isArray(x.applicableRoomTypeIds)&&x.applicableRoomTypeIds.length>0&&unique(x.applicableRoomTypeIds)&&x.applicableRoomTypeIds.every(id=>roomIds.includes(id)));return {id:x.ratePlanId,code:null,roomIds:x.applicableRoomTypeIds,nightlySupplementVnd:x.nightlySupplementVnd};});fail(unique(rates.map(x=>x.id)));
  const from='2027-01-02',to='2027-01-04',dates=['2027-01-02','2027-01-03'],pools=new Map();let revision=null,rows=0,stopSell=0;
  for(const rate of rates){
    const b=await get('availability',{from,to,limit:'90',ratePlanId:rate.id},'availability.read');
    fail(b.propertyId===s.externalPropertyId&&b.timezone==='Asia/Ho_Chi_Minh','property-mismatch');
    fail(b.interval?.from===from&&b.interval?.to===to&&b.interval?.semantics==='[from,to)'&&b.pagination?.hasMore===false&&b.pagination?.nextCursor===null&&fresh(b.asOf,clock().getTime())&&int(b.revision));if(revision===null)revision=b.revision;fail(revision===b.revision);
    const expected=new Set(dates.flatMap(d=>rate.roomIds.map(id=>d+'|'+id)));
    fail(Array.isArray(b.items)&&b.items.length===expected.size);
    for(const x of b.items){
      const key=x.date+'|'+x.roomTypeId,room=rooms.find(r=>r.id===x.roomTypeId);
      fail(expected.delete(key)&&x.ratePlanId===rate.id&&x.revision===revision&&fresh(x.asOf,clock().getTime())&&x.currency==='VND'&&x.taxIncluded===true&&x.pricingBasis==='PER_NIGHT'&&int(x.availableUnits)&&x.availableUnits<=room.units);
      const amounts=[x.baseAmountVnd,x.feeAmountVnd,x.taxAmountVnd,x.totalAmountVnd];
      fail(amounts.every(int)&&amounts.slice(0,3).reduce((a,b)=>a+b,0)===amounts[3]&&['STOP_SELL','SOLD_OUT','CLOSED','OPEN'].includes(x.availabilityStatus)&&typeof x.restrictions?.stopSell==='boolean');
      fail(x.restrictions.stopSell===(x.availabilityStatus==='STOP_SELL')&&!(x.availabilityStatus==='OPEN'&&x.availableUnits===0));
      if(pools.has(key))fail(pools.get(key)===x.availableUnits);else pools.set(key,x.availableUnits);
      rows++;if(x.availabilityStatus==='STOP_SELL')stopSell++;
    }fail(expected.size===0);
  }
  fail(new Set(rates.flatMap(r=>r.roomIds)).size===rooms.length);
  // Persist ONLY catalog summary + non-operational proof metadata; never persist nightly inventory, totals or raw response.
  return {rooms:rooms.map(({units,...r})=>r),rates,version:null,availabilityRevision:revision,taxIncluded:true,source:'HOTELCARE_E29_LOOPBACK_TEST',checkedRows:rows,checkedStopSellRows:stopSell,checkedFrom:from,checkedTo:to};
 };
}
