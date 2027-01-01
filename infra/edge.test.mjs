import assert from 'node:assert/strict'
import edge from './edge.mjs'
const req=new Request('https://salalananh.com/index.html?hotel=16&lang=en',{headers:{Cookie:'example=1',Authorization:'test'}})
const original=globalThis.fetch
try{
 globalThis.fetch=async(url,options)=>{
  assert.equal(url.href,'https://salalananh-web.pages.dev/index.html')
  assert(!options.headers.has('cookie')&&!options.headers.has('authorization'))
  return new Response(null,{status:308,headers:{Location:'/', 'X-Robots-Tag':'noindex'}})
 }
 const response=await edge.fetch(req)
 assert.equal(response.status,308)
 assert.equal(response.headers.get('location'),'https://salalananh.com/?hotel=16&lang=en')
 assert(!response.headers.has('x-robots-tag'))
 assert.equal((await edge.fetch(new Request('https://zalo.salalananh.com'))).status,404)
 assert.equal((await edge.fetch(new Request(req,{method:'POST'}))).status,405)
 globalThis.fetch=async url=>url===req?new Response('fallback'):new Response(null,{status:503})
 assert.equal(await (await edge.fetch(req)).text(),'fallback')
 console.log('PASS apex isolation, redirect, privacy, fallback')
}finally{globalThis.fetch=original}
