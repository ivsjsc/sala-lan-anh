import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

// Build from an explicit public asset set. Never publish the checkout itself.
const target='public-site'
const files=execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0')
fs.mkdirSync(target) // fail closed on stale output
for(const file of files){
 if(!/^(?:(?:components|fonts|media)\/)?[\w.-]+\.(?:html|js|css|jpe?g|webp|png|mp4|woff2|pdf|xml|txt)$/.test(file))continue
 const dest=path.join(target,file)
 assert(fs.lstatSync(file).isFile() && fs.realpathSync(file).startsWith(fs.realpathSync('.')+path.sep))
 fs.mkdirSync(path.dirname(dest),{recursive:true})
 if(file==='app.js'){
  const locked=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n')
   .replace(/function partners\(\)\{[\s\S]*?\n\}/,
    `function partners(){return '<div class="partner">'+t('Chưa mở bán trực tuyến.','Online reservations are closed.','暂未开放在线预订。')+'</div>'}`)
   .replace('Chọn kênh đặt phòng','Hỏi phòng').replace('Choose a booking channel','Room enquiry').replace('选择预订渠道','咨询客房')
   .replace(/^ addBookingLink\(direct,.*$/m,'')
  assert(locked.includes('Online reservations are closed.')&&!locked.includes('addBookingLink('))
  new Function(locked)
  fs.writeFileSync(dest,locked)
 }else{
  if(file==='components/booking.js')assert.match(fs.readFileSync(file,'utf8'),/^const bookingSites=\{\}\s*$/m)
  fs.copyFileSync(file,dest)
 }
}
for(const file of ['index.html','app.js','components/booking.js','components/room-detail.js','components/offer-browser.js','components/stay.css'])assert(fs.existsSync(path.join(target,file)),file)
fs.writeFileSync(target+'/404.html','<!doctype html><meta charset="utf-8"><title>SaLa · 404</title><a href="/">Về trang chủ · SaLa Lan Anh</a>')
fs.writeFileSync(target+'/_redirects','/coffee /sala-coffee 200\n/pickleball /lan-anh-club-pickleball 200\n/lien-he / 200\n')
fs.writeFileSync(target+'/_headers','https://:project.pages.dev/*\n  X-Robots-Tag: noindex\n')
