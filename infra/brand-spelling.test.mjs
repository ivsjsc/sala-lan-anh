import assert from 'node:assert/strict'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import test from 'node:test'
import {renderNewsListing,renderNewsArticle,validateNewsSnapshot} from '../news/render.mjs'
const files=execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(x=>/^(?:(?:components|news)\/)?[\w.-]+\.(?:html|js|mjs|xml|txt)$/.test(x))
test('Brand-facing static copy uses Sala, excluding separately revised resort sources and literal migration pattern',()=>{
 for(const p of files.filter(x=>!['resort.html','resort.js','resort.css','news/published.json'].includes(x))){
  const s=fs.readFileSync(p,'utf8')
  if(p==='components/shared.js'||p==='news.js'){const normalized=s.replaceAll('/\\bSaLa\\b/g','').replaceAll('/SaLa/g','');assert(!normalized.includes('SaLa'),p)}
  else assert(!s.includes('SaLa'),p)
 }
 const html=fs.readFileSync('chinh-sach-bao-mat.html','utf8')
 assert(html.includes('CÔNG TY TNHH TM DV SALA LAN ANH LUXURY'))
 assert(html.includes('chỉ chuẩn bị nội dung để khách tự gửi'))
 assert(fs.readFileSync('components/header.js','utf8').includes('aria-label="Sala Lan Anh"'))
 assert.equal(fs.readFileSync('news/published.json','utf8').includes('SaLa'),false)
})
test('Journal renderer-owned labels and metadata normalize while published projection and canonical links stay intact',()=>{
 const stamp='2027-01-01T00:00:00Z',d={title:'TEST article title',description:'TEST article description',shareTitle:'TEST article title',shareDescription:'TEST article description',blocks:[{type:'paragraph',text:'TEST article text'}]}
 const raw={schemaVersion:1,version:1,publishedAt:stamp,articles:[{slug:'test-article',category:'sala',authorLabel:'TEST author',cover:null,locales:{vi:d,en:d,zh:d},publishedAt:stamp,updatedAt:stamp}]}
 const snap=validateNewsSnapshot(raw),before=JSON.stringify(snap)
 for(const l of ['vi','en','zh']){
  const home=renderNewsListing(snap,{lang:l}),detail=renderNewsArticle(snap,'test-article',{lang:l})
  assert(home.includes('Sala Journal'));assert(!home.includes('SaLa'));assert(!detail.includes('SaLa'))
  assert(detail.includes('https://salalananh.com/tin-tuc/test-article'+(l==='vi'?'':'?lang='+l)))
  assert.equal(JSON.stringify(snap),before)
 }
})
