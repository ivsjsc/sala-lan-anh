// Reusable future edge adapter; NOT wired into production edge.mjs yet.
// Supply a trusted same-origin/service-binding loader of the approved published projection only.
import {validateNewsSnapshot,renderNewsListing,renderNewsArticle,newsRss} from '../news/render.mjs'
const headers=(type='text/html; charset=utf-8')=>({'content-type':type,'cache-control':'no-store','x-content-type-options':'nosniff'})
export async function handleNewsRoute(request,loadPublishedNews,loadSettings=async()=>null){
 const url=new URL(request.url)
 if(url.hostname!=='salalananh.com'||!/^\/tin-tuc(?:\/[a-z0-9-]+|\/feed\.xml)?$/.test(url.pathname))return null
 if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}})
 const respond=(body,status=200,type)=>new Response(request.method==='HEAD'?null:body,{status,headers:headers(type)})
 let snapshot;try{snapshot=validateNewsSnapshot(await loadPublishedNews())}catch{return respond('<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="robots" content="noindex"><h1>Tin tức tạm thời chưa khả dụng</h1><p><a href="/">Về trang chủ</a></p></html>',503)}
 if(url.pathname==='/tin-tuc/feed.xml')return respond(newsRss(snapshot),200,'application/rss+xml; charset=utf-8')
 if(url.pathname==='/tin-tuc'){let settings=null;try{settings=await loadSettings()}catch{};return respond(renderNewsListing(snapshot,{lang:url.searchParams.get('lang')||'vi',section:url.searchParams.get('section')||'home',settings}))}
 const html=renderNewsArticle(snapshot,url.pathname.split('/')[2],{lang:url.searchParams.get('lang')||'vi'})
 return html?respond(html):respond('<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="robots" content="noindex"><h1>Không tìm thấy bài viết</h1><p><a href="/tin-tuc">Về Tin tức</a></p></html>',404)
}
