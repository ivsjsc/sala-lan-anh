import {boundedJSON,safeResponse,QuoteError,QUOTE_MAX_BYTES} from './state.mjs';
export const PUBLIC_QUOTE='/api/public/corporate-quote',ADMIN_QUOTES='/api/admin/corporate-quotes',ADMIN_PAGE='/sala/yeu-cau',ADMIN_SCRIPT='/sala/noi-dung/quote-admin.mjs',ADMIN_STYLE='/sala/noi-dung/quote-admin.css';
const pub='https://salalananh.com',admin='https://admin.salalananh.com';
const failure=(status,error)=>safeResponse({error},status);
const result=async (binding,request)=>{if(!binding?.fetch)return failure(503,'not-configured');try{const r=await binding.fetch(request);const body=await r.json();return safeResponse(body,r.status)}catch{return failure(503,'unavailable')}};
export async function publicQuoteGateway(request,env){
 const u=new URL(request.url);if(u.origin!==pub||u.pathname!==PUBLIC_QUOTE)return null;
 if(u.search)return failure(404,'not-found');
 if(request.method!=='POST')return new Response(null,{status:405,headers:{Allow:'POST','Cache-Control':'no-store'}});
 if(env.QUOTE_INTAKE_ENABLED!=='true')return failure(503,'not-enabled');
 if(request.headers.get('Origin')!==pub||!['same-origin',null].includes(request.headers.get('Sec-Fetch-Site')))return failure(403,'invalid-origin');
 // Do not accept a client header as the IP. CF-Connecting-IP is set by Cloudflare.
 const ip=request.headers.get('CF-Connecting-IP');if(!ip)return failure(503,'unavailable');
 try{const body=await boundedJSON(request,QUOTE_MAX_BYTES);return await result(env.QUOTE_STATE,new Request('https://quote.internal/create',{method:'POST',headers:{'content-type':'application/json','x-quote-client-ip':ip},body:JSON.stringify(body)}))}catch(e){return failure(e instanceof QuoteError?e.status:503,e instanceof QuoteError?e.code:'unavailable')}
}
export const adminQuoteMatch=request=>{const u=new URL(request.url);return u.origin===admin&&(u.pathname===ADMIN_PAGE||u.pathname===ADMIN_SCRIPT||u.pathname===ADMIN_STYLE||u.pathname===ADMIN_QUOTES||u.pathname.startsWith(ADMIN_QUOTES+'/'))};
const adminHeaders={'cache-control':'no-store','referrer-policy':'no-referrer','x-content-type-options':'nosniff','x-frame-options':'DENY','x-robots-tag':'noindex,nofollow','content-security-policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"};
export async function adminQuoteGateway(request,env,identity,allowed,assets){
 if(!adminQuoteMatch(request))return null;const u=new URL(request.url),p=u.pathname,m=request.method;
 if(identity?.status!==200)return p===ADMIN_PAGE&&m==='GET'?new Response(null,{status:303,headers:{...adminHeaders,location:'/login'}}):failure(identity?.status===503?503:401,'unauthenticated');
 if(!allowed||typeof identity.uid!=='string'||!/^[-a-zA-Z0-9_]{1,128}$/.test(identity.uid))return failure(403,'forbidden');
 if([ADMIN_PAGE,ADMIN_SCRIPT,ADMIN_STYLE].includes(p)){
  if(u.search)return failure(404,'not-found');if(m!=='GET')return failure(405,'method-not-allowed');
  const file=p===ADMIN_PAGE?['html','text/html']:p===ADMIN_SCRIPT?['script','application/javascript']:['style','text/css'];
  return new Response(assets[file[0]],{headers:{...adminHeaders,'content-type':file[1]+';charset=utf-8'}})
 }
 let target;if(p===ADMIN_QUOTES&&m==='GET')target='/list'+u.search;else{
  const suffix=p.slice(ADMIN_QUOTES.length),match=suffix.match(/^\/([0-9a-f-]{36})(?:\/(status|retry|invoice-profile))?$/);
  if(!match||u.search)return failure(404,'not-found');
  if(!match[2]&&m==='GET'||match[2]&&m==='POST')target='/lead'+suffix;else return failure(405,'method-not-allowed')
 }
 let body;try{if(m==='POST'){if(request.headers.get('Origin')!==admin||!['same-origin',null].includes(request.headers.get('Sec-Fetch-Site')))return failure(403,'invalid-origin');body=JSON.stringify(await boundedJSON(request,p.endsWith('/invoice-profile')?4096:1024))}}catch(e){return failure(e instanceof QuoteError?e.status:503,e instanceof QuoteError?e.code:'unavailable')}
 const r=await result(env.QUOTE_STATE,new Request('https://quote.internal'+target,{method:m,headers:{'content-type':'application/json','x-quote-actor':'firebase:'+identity.uid},...(body?{body}:{})}));
 return new Response(r.body,{status:r.status,headers:{...adminHeaders,'content-type':'application/json;charset=utf-8'}})
}
