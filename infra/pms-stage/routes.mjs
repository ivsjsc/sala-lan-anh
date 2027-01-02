// Isolated adapter. Caller must pass verified actor from existing Firebase/owner authorization;
// UI never supplies capabilities or property membership. This adapter is not deployed.
export function stageHandler({service,verifiedActor,origin}){
 const response=(status,body)=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','x-frame-options':'DENY'}});
 return async request=>{
  const u=new URL(request.url);if(u.origin!==origin||u.search)return response(404,{error:'not-found'});
  const actor=await verifiedActor(request);if(!actor)return response(401,{error:'unauthenticated'});
  const m=u.pathname.match(/^\/api\/admin\/pms\/properties\/(3|10|12|16|aster|birch)(?:\/(test|import|stop))?$/);
  let op,body,propertyId;if(u.pathname==='/api/admin/pms/config'&&request.method==='GET')op='config';
  else if(m){propertyId=m[1];op=request.method==='GET'&&!m[2]?'read':request.method==='PUT'&&!m[2]?'save':request.method==='POST'&&m[2]?m[2]:null;}if(!op)return response(404,{error:'not-found'});
  try{if(['save','test','import','stop'].includes(op)){
   if(request.headers.get('origin')!==origin||request.headers.get('content-type')!=='application/json')return response(403,{error:'invalid-origin'});
   const reader=request.body?.getReader();let n=0,parts=[];if(!reader)return response(400,{error:'invalid-body'});try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>24000)return response(413,{error:'body-too-large'});parts.push(value);}}finally{await reader.cancel().catch(()=>{});}
   const data=new Uint8Array(n);let offset=0;for(const p of parts){data.set(p,offset);offset+=p.length;}
   try{body=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(data));}catch{return response(400,{error:'invalid-body'});}
   if(!body||!Number.isSafeInteger(body.revision)||body.revision<0||Object.keys(body).length!==(op==='save'?2:1)||(op==='save'&&!Object.hasOwn(body,'settings')))return response(400,{error:'invalid-body'});
  }return response(200,await service.execute(op,{...body,propertyId},actor));}
  catch(e){return response(e.status||503,{error:e.status?e.message:'service-unavailable'});}
 };
}
