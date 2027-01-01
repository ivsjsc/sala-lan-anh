import fs from 'node:fs'
import path from 'node:path'
import {validateNewsSnapshot,renderNewsListing,renderNewsArticle,newsUrls,newsRss} from './render.mjs'
export function buildNews(target,raw=JSON.parse(fs.readFileSync('news/published.json','utf8')),{previewOnly=false}={}){
 const snapshot=validateNewsSnapshot(raw,{allowAsset:p=>fs.existsSync(path.join(target,p.slice(1)))})
 const dir=path.join(target,'tin-tuc');fs.mkdirSync(dir,{recursive:false})
 fs.writeFileSync(path.join(target,'tin-tuc.html'),renderNewsListing(snapshot,{previewOnly}))
 for(const a of snapshot.articles)fs.writeFileSync(path.join(dir,a.slug+'.html'),renderNewsArticle(snapshot,a.slug,{previewOnly}))
 fs.writeFileSync(path.join(dir,'feed.xml'),newsRss(previewOnly?{...snapshot,articles:[]}:snapshot))
 if(!previewOnly&&snapshot.articles.length){
  const file=path.join(target,'sitemap.xml'),xml=fs.readFileSync(file,'utf8')
  fs.writeFileSync(file,xml.replace('</urlset>',newsUrls(snapshot).map(u=>' <url><loc>'+u+'</loc></url>').join('\n')+'\n</urlset>'))
 }
 return snapshot
}
