// Integrate as an exact early route on the verified public apex Worker.
// Customer API is distinct from Sala Admin / public PMS / quote routes.
export const customerPrefix='/api/customer/v1/'
export async function customerGateway(request,env){
 const u=new URL(request.url)
 if(u.origin!=='https://salalananh.com'||!u.pathname.startsWith(customerPrefix))return null
 if(env.CUSTOMER_PUBLIC_ENABLED!=='true'||!env.CUSTOMER_STATE?.fetch)return Response.json({enabled:false,bookingEnabled:false,properties:[]},{status:u.pathname===customerPrefix+'config'&&request.method==='GET'?200:503,headers:{'Cache-Control':'no-store'}})
 // Forward only exact path/method to a private service binding. Never use static fallback.
 // The customer worker validates Origin, method, cookies, claims and permissions itself.
 const staticPaths=['config','auth/google/start','auth/google/callback','me','profile','cart','bookings','logout','account']
 const endpoint=u.pathname.slice(customerPrefix.length)
 if(!staticPaths.includes(endpoint)&&!/^cart\/[A-Za-z0-9_-]{43}$/.test(endpoint))return new Response(null,{status:404,headers:{'Cache-Control':'no-store'}})
 try{return await env.CUSTOMER_STATE.fetch(request)}catch{return Response.json({error:'unavailable'},{status:503,headers:{'Cache-Control':'no-store'}})}
}
