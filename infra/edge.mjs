import {customerGateway} from './customer-account/gateway.mjs'
// Only the public apex is routed here. The original Custom Domain remains the fallback.
const origin = 'https://salalananh-web.pages.dev'
const allowed = ['accept','accept-language','if-modified-since','if-none-match','range','if-range']

export default {
 async fetch(request, env={}) {
  const url = new URL(request.url)
  if (url.hostname !== 'salalananh.com') return new Response(null,{status:404})
  const customer=await customerGateway(request,env)
  if(customer)return customer
  if (!['GET','HEAD'].includes(request.method)) return new Response(null,{status:405})
  if (url.protocol !== 'https:') {
   url.protocol='https:'
   return Response.redirect(url,301)
  }
  const upstream = new URL(origin)
  upstream.pathname = url.pathname
  // Static files do not depend on the guest's enquiry or tracking parameters.
  const headers = new Headers()
  for (const key of allowed) if (request.headers.has(key)) headers.set(key,request.headers.get(key))
  let res
  try {
   res = await fetch(upstream,{method:request.method,headers,redirect:'manual'})
  } catch {
   return fetch(request)
  }
  if (res.status >= 500) return fetch(request)
  const response = new Response(res.body,res)
  response.headers.delete('set-cookie')
  response.headers.delete('x-robots-tag')
  response.headers.set('x-sala-site','cloudflare-pages')
  if (res.headers.has('location')) {
   const location = new URL(res.headers.get('location'),upstream)
   if (location.origin !== origin) return new Response(null,{status:502})
   url.pathname = location.pathname
   response.headers.set('location',url.href)
  }
  if (res.headers.get('content-type')?.match(/text\/(html|css|javascript)|application\/javascript/)) {
   response.headers.set('cache-control','public, max-age=0, must-revalidate')
  }
  return response
 }
}
