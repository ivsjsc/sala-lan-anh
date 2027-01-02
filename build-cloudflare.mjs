import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {buildNews} from './news/build.mjs'

// Build from an explicit public asset set. Never publish the checkout itself.
const target='public-site'
const files=execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0')
fs.mkdirSync(target) // fail closed on stale output
for(const file of files){
 // Archive legacy Hotel 16 marketing image in Git only; no unverified property photo on the public site.
 if(file==='sala3.jpg')continue
 if(!/^(?:(?:components|fonts|media)\/)?[\w.-]+\.(?:html|js|css|jpe?g|webp|png|ico|mp4|woff2|pdf|xml|txt)$/.test(file))continue
 const dest=path.join(target,file)
 assert(fs.lstatSync(file).isFile() && fs.realpathSync(file).startsWith(fs.realpathSync('.')+path.sep))
 fs.mkdirSync(path.dirname(dest),{recursive:true})
 if(file==='app.js'){
  const locked=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n')
  // Listing links are public references, not an active direct reservation channel.
  assert(locked.includes('function partners(){return bookingChannels(branch())}')&&!locked.includes('addBookingLink('))
  const contact=fs.readFileSync('components/contact.js','utf8')
  assert(contact.includes('Direct reservations on this website are not available yet.')&&contact.includes('class="cta pmsClosed" disabled'))
  new Function(locked)
  fs.writeFileSync(dest,locked)
 }else{
  if(file==='components/booking.js')assert.match(fs.readFileSync(file,'utf8'),/^const bookingSites=\{\}\s*$/m)
  fs.copyFileSync(file,dest)
 }
}
for(const file of ['index.html','app.js','components/booking.js','components/room-detail.js','components/offer-browser.js','components/stay.css','robots.txt','sitemap.xml','favicon.ico','favicon.png','apple-touch-icon.png'])assert(fs.existsSync(path.join(target,file)),file)
fs.writeFileSync(target+'/404.html','<!doctype html><meta charset="utf-8"><title>Sala · 404</title><a href="/">Về trang chủ · Sala Lan Anh</a>')
fs.writeFileSync(target+'/_redirects','/coffee /sala-coffee 200\n/pickleball /lan-anh-club-pickleball 200\n/lien-he / 200\n')
fs.writeFileSync(target+'/_headers','https://:project.pages.dev/*\n  X-Robots-Tag: noindex\n')

buildNews(target)

// Every production build fails closed if its canonical metadata, sitemap, robots or site icons regress.
execFileSync(process.execPath,['--test','infra/seo.test.cjs','infra/news.test.mjs','infra/policies.test.cjs','infra/help-center.test.cjs','infra/about.test.cjs','infra/brand-spelling.test.mjs'],{stdio:'inherit'})
