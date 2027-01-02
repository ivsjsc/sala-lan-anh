function hotelEmails(cls=''){
 const emails=['salalananhhotel@gmail.com','info@salalananh.com']
 return '<span class="hotelEmails">'+emails.map(email=>'<a class="'+cls+'" href="mailto:'+email+'">'+email+'</a>').join('')+'</span>'
}
function social(){
 const zalo='<path fill="currentColor" d="M4 4h16v13H10l-6 4z"/><path stroke="var(--badge)" stroke-width="2" d="M9 8h6l-6 6h6"/>'
 const links=[
  ['https://www.facebook.com/salalananh/','Facebook','<path fill="currentColor" d="M14 22v-9h3l.5-4H14V7q0-2 2-2h2V2h-3q-5 0-5 5v2H7v4h3v9z"/>'],
  ['https://linkedin.com/company/salalananh','LinkedIn','<path fill="currentColor" d="M3 8h4v13H3zm6 0h4v2q1-2.4 4-2.4 5 0 5 6V21h-4v-7q0-3-2.4-3T13 14v7H9z"/><circle cx="5" cy="4.5" r="2.2" fill="currentColor"/>'],
  ['https://zalo.me/1886389659070157583','Zalo OA',zalo]
 ]
 return '<div class="social">'+links.map(([url,label,mark])=>outgoing(url,'<svg viewBox="0 0 24 24" aria-hidden="true">'+mark+'</svg>'+label)).join('')+'</div>'
}
document.body.insertAdjacentHTML('beforeend',
 '<div class="quickActions">'+
 '<a id="backTop" href="#top" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V4M5 11l7-7 7 7"/></svg></a>'+
 '<button id="quickContact" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11a9 8 0 0 1-9 8H8l-5 3 1.5-6A9 8 0 1 1 21 11ZM8 10h8m-8 4h5"/></svg><span></span></button></div>')
function renderContact(){
 const label=t('Liên hệ','Contact','联系我们')
 $('#close').setAttribute('aria-label',t('Đóng','Close','关闭'))
 $('#quickContact span').textContent=label
 $('#quickContact').setAttribute('aria-label',label)
 $('#backTop').setAttribute('aria-label',t('Về đầu trang','Back to top','返回顶部'))
 $('#quickContact').onclick=()=>{
  const localPhone=$('#feature .featureLinks a[href^="tel:"]')
  const local=localPhone&&localPhone.getAttribute('href')!=='tel:+84898682868'?localPhone.outerHTML:''
  openBox('<div class="kicker">Sala Lan Anh</div><h2>'+label+'</h2>'+local+
   '<a class="cta" href="tel:+84898682868">'+t('Lễ tân','Reception','前台')+' · 0898 682 868</a>'+
   hotelEmails('link')+social()+'<a class="helpContactLink" href="/help-center">'+t('Trung tâm trợ giúp · Câu hỏi thường gặp','Help Center · Frequently asked questions','帮助中心 · 常见问题')+' →</a>'+finderPicker(),'contactBox')
 }
}
function updateBackTop(){$('#backTop').hidden=scrollY<300}
window.addEventListener('scroll',updateBackTop,{passive:true})
updateBackTop()

// Public OTA listing associations only. This is not live inventory or an API integration.
const verifiedOtaListings=Object.freeze({
 3:[['Agoda','https://www.agoda.com/vi-vn/sala-lan-anh-long-thanh/hotel/long-thanh-vn.html'],['Booking.com','https://www.booking.com/hotel/vn/sala-lan-anh-3-long-thanh.vi.html']], // owner-supplied share link resolved to verified replacement ID 17997770
 5:[['Agoda','https://www.agoda.com/vi-vn/sala-lan-anh-hotel/hotel/vung-tau-vn.html']], // owner confirmed, 72082272
 10:[['Agoda','https://www.agoda.com/vi-vn/cong-ty-tnhh-tm-dv-sala-lan-anh-luxury/hotel/ho-chi-minh-city-vn.html'],['Booking.com','https://www.booking.com/hotel/vn/sala-lan-anh-10-stc-long-thanh.vi.html']], // owner-supplied share link resolved to exact property slug
 12:[['Booking.com','https://www.booking.com/hotel/vn/sala-lan-anh-12-stc-long-thanh.vi.html']], // owner-supplied share link resolved to exact property slug
 11:[['Agoda','https://www.agoda.com/vi-vn/sala-lan-anh-hotel/hotel/all/thai-thien-vn.html'],['Booking.com','https://www.booking.com/hotel/vn/sala-lan-anh-dong-nai.html'],['Trip.com','https://vn.trip.com/hotels/dong-nai-hotel-detail-135524443/sala-lan-anh-hotel/']], // owner confirmed all three; Agoda 92523856
 16:[['Booking.com','https://www.booking.com/hotel/vn/sala-lan-anh-16-stc-long-thanh.vi.html']] // owner supplied exact property link; no live inventory connection
})
// The reviewed, published projection is authoritative only when complete and valid.
 // Keep the inherited owner-approved listing map as the explicit initial-version fallback only.
let reviewedOtaListings=null,otaLookupPending=false,otaInitialVersion=false
function otaListingIdentity(platform,url){
 if(typeof url!=='string'||url.length>512||!/^https:\/\/[a-z.]+\/[a-z0-9./-]+$/.test(url))return null
 let parsed;try{parsed=new URL(url)}catch{return null}
 if(parsed.href!==url||parsed.protocol!=='https:'||parsed.username||parsed.password||parsed.port||parsed.search||parsed.hash)return null
 const path=parsed.pathname
 let m
 if(platform==='Agoda'&&parsed.host==='www.agoda.com'){
  m=path.match(/^\/(?:(?:[a-z]{2}(?:-[a-z]{2})?)\/)?([a-z0-9]+(?:-[a-z0-9]+)*)\/hotel\/(?:all\/)?([a-z0-9]+(?:-[a-z0-9]+)*)\.html$/)
  return m?'Agoda:'+m[1]+':'+m[2]:null
 }
 if(platform==='Booking.com'&&parsed.host==='www.booking.com'){
  m=path.match(/^\/hotel\/([a-z]{2})\/([a-z0-9]+(?:-[a-z0-9]+)*)(?:\.[a-z]{2}(?:-[a-z]{2})?)?\.html$/)
  return m?'Booking.com:'+m[1]+':'+m[2]:null
 }
 if(platform==='Trip.com'&&['vn.trip.com','www.trip.com'].includes(parsed.host)){
  m=path.match(/^\/hotels\/[a-z0-9]+(?:-[a-z0-9]+)*-hotel-detail-([1-9][0-9]*)\/[a-z0-9]+(?:-[a-z0-9]+)*\/$/)
  return m?'Trip.com:'+m[1]:null
 }
 return null
}
function validatePublishedOta(raw){
 const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
 if(!exact(raw,['schemaVersion','version','publishedAt','properties'])||raw.schemaVersion!==1||!Number.isSafeInteger(raw.version)||raw.version<1||
 typeof raw.publishedAt!=='string'||!/^\d{4}-\d{2}-\d{2}T/.test(raw.publishedAt)||!Number.isFinite(Date.parse(raw.publishedAt))||
 !Array.isArray(raw.properties)||raw.properties.length!==branches.length)return null
 const allowed=new Set(branches.map(b=>String(b[0]))),out=new Map(),seen=new Set(),known=new Map()
 for(const [id,links] of Object.entries(verifiedOtaListings))for(const [name,url] of links)known.set(otaListingIdentity(name,url),id)
 for(const p of raw.properties){
  if(!exact(p,['id','operationStatus','channels'])||typeof p.id!=='string'||!allowed.has(p.id)||out.has(p.id)||
   !['unspecified','renovation'].includes(p.operationStatus)||(p.id!=='3'&&(p.operationStatus==='renovation')!==isRenovating(p.id))||
   !Array.isArray(p.channels)||p.channels.length>3||(p.id!=='3'&&isRenovating(p.id)&&p.channels.length)||(p.id==='3'&&p.operationStatus==='renovation'&&p.channels.length))return null
  const links=[],platforms=new Set()
  for(const c of p.channels){
   if(!exact(c,['platform','url','verified'])||c.verified!==true||platforms.has(c.platform))return null
   const identity=otaListingIdentity(c.platform,c.url)
   if(!identity||seen.has(identity)||(known.has(identity)&&known.get(identity)!==p.id)||['Booking.com:vn:sala-lan-anh-03-long-thanh','Booking.com:vn:sala-lan-anh-03-long-thanh-dong-nai'].includes(identity)||(p.id==='3'&&c.platform==='Booking.com'&&c.url!=='https://www.booking.com/hotel/vn/sala-lan-anh-3-long-thanh.vi.html'))return null
   seen.add(identity);platforms.add(c.platform);links.push([c.platform,c.url])
  }
  // Hotel 03 local temporary closure overrides stale published open status/links.
  out.set(p.id,isRenovating(p.id)?[]:links)
 }
 return out
}
function isInitialOtaSnapshot(raw){
 return raw!==null&&typeof raw==='object'&&!Array.isArray(raw)&&Object.keys(raw).length===4&&raw.schemaVersion===1&&raw.version===0&&raw.publishedAt===null&&Array.isArray(raw.properties)&&raw.properties.length===0
}
function otaListingsFor(id){
 if(isRenovating(id)||otaLookupPending)return []
 return reviewedOtaListings===null?(otaInitialVersion?(verifiedOtaListings[id]||[]):[]):(reviewedOtaListings.get(String(id))||[])
}
function otaListingMarkup(id){
 const listings=otaListingsFor(id)
 let html='<div class="partner otaListings">'+listings.map(([name,url])=>outgoing(url,name+' ↗','otaLink')).join('')+'</div>'
 html+='<p class="notice otaListingNotice" role="status">'+(otaLookupPending?t('Đang tải các kênh đặt phòng…','Loading booking channels…','正在加载预订渠道…'):!otaInitialVersion&&reviewedOtaListings===null?t('Chưa tải được các kênh đặt phòng. Vui lòng liên hệ lễ tân.','Booking channels are temporarily unavailable. Please contact reception.','暂时无法加载预订渠道，请联系前台。'):listings.length?t('Các liên kết đã được kiểm tra đúng khách sạn. Vui lòng xác nhận địa chỉ, ngày lưu trú, số phòng, số khách, giá và phòng trống trên từng nền tảng; thông tin chưa đồng bộ với website SaLa.','These links have been checked against this hotel. Confirm the address, dates, rooms, guests, rates and availability on each platform; these are not synchronised with the SaLa website.','以下链接已核对至对应酒店。请在各平台确认地址、入住日期、房间数、人数、价格和可订客房；相关信息尚未与 SaLa 官网同步。'):t('Cơ sở này chưa có liên kết đặt phòng đã xác nhận. Vui lòng liên hệ lễ tân.','No verified booking link is available for this hotel yet. Please contact reception.','该酒店暂未提供已确认的预订链接，请联系前台咨询。'))+'</p>'
 return html
}
async function loadPublishedOta(){
 otaLookupPending=true;otaInitialVersion=false;reviewedOtaListings=null
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),1200)
 try{
  const r=await fetch('/api/public/ota',{method:'GET',credentials:'omit',redirect:'error',cache:'no-store',headers:{Accept:'application/json'},signal:controller.signal})
  if(!r.ok||!/^application\/json(?:;|$)/i.test(r.headers.get('content-type')??''))return false
  const reader=r.body?.getReader();if(!reader)return false
  const chunks=[];let length=0
  while(true){const {value,done}=await reader.read();if(done)break;length+=value.length;if(length>50000){controller.abort();return false}chunks.push(value)}
  const joined=new Uint8Array(length);let off=0;for(const chunk of chunks){joined.set(chunk,off);off+=chunk.length}
  const raw=JSON.parse(new TextDecoder().decode(joined))
  if(isInitialOtaSnapshot(raw)){otaInitialVersion=true;return true}
  const result=validatePublishedOta(raw)
  if(!result)return false
  reviewedOtaListings=result;return true
 }catch{return false}finally{
  clearTimeout(timer);otaLookupPending=false
  // Preserve user's dialog, date/guest state, focus and scroll; replace only OTA list/status.
  document.querySelectorAll('.bookingChannels:not(.propertyRenovating)').forEach(group=>{
   const list=group.querySelector('.otaListings'),notice=group.querySelector('.otaListingNotice')
   if(!list||!notice)return
   list.insertAdjacentHTML('beforebegin',otaListingMarkup(group.dataset.hotel));list.remove();notice.remove()
  })
 }
}
function bookingMapLink(b){
 return outgoing(branchMap(b),(b[3]?'':t('Tìm trên ','Search ','搜索 '))+'Google Maps ↗','mapFirst branchMapAction')
}
function bookingChannels(b){
 if(isRenovating(b[0]))return '<section class="bookingChannels propertyRenovating" data-hotel="'+b[0]+'">'+branchStatusBadge(b[0])+'<p class="bookingStatus">'+renovationNote(b[0])+'</p><a class="cta receptionCall" href="tel:+84898682868">'+t('Gọi lễ tân','Call reception','致电前台')+' · 0898 682 868</a>'+bookingMapLink(b)+'</section>'
 const closed=t('Website chưa nhận đặt phòng trực tiếp','Direct reservations on this website are not available yet.','官网暂未开放直接预订')
 let html='<section class="bookingChannels" data-hotel="'+b[0]+'"><div class="bookingDirect"><button type="button" class="cta pmsClosed" disabled>'+t('Đặt phòng trên website','Book on our website','官网预订')+'</button><p class="bookingStatus">'+closed+'</p><a class="cta receptionCall" href="tel:+84898682868">'+t('Gọi lễ tân','Call reception','致电前台')+' · 0898 682 868</a>'+bookingMapLink(b)+'</div>'+otaListingMarkup(b[0])
 html+='<p class="bookingPolicyLinks">'+t('Xem chính sách:','Review terms (Vietnamese):','查看条款（越南语）：')+' <a href="/dieu-kien-dat-phong" target="_blank" rel="noopener noreferrer">'+t('Điều kiện đặt phòng','Booking terms','预订条款')+'</a> · <a href="/gia-va-thanh-toan" target="_blank" rel="noopener noreferrer">'+t('Giá và thanh toán','Price & payment','价格与付款')+'</a> · <a href="/huy-phong-va-hoan-tien" target="_blank" rel="noopener noreferrer">'+t('Hủy/hoàn tiền','Cancellation & refunds','取消与退款')+'</a> · <a href="/chinh-sach-bao-mat" target="_blank" rel="noopener noreferrer">'+t('Bảo mật','Privacy','隐私')+'</a></p>'
 html+='<a class="helpContactLink" href="/help-center" target="_blank" rel="noopener noreferrer">'+t('Trợ giúp đặt phòng','Booking help','预订帮助')+' →</a>'
 return html+'</section>'
}
function finderLinks(b){
 const id=b[0]
 const shared=[6,8].includes(id)
 return '<section class="finder">'+(typeof mapPhoto==='function'?mapPhoto(b):'')+'<strong data-sala-find-title="'+id+'">'+escapeNameHtml(findTitle(b))+'</strong><p class="destination">'+destination(b)+'</p>'+
 (id===16?'<p class="notice">'+hotel16NoStoreNote()+'</p>':'')+
 (shared?'<p>'+t('Hotel 6 và 8 chung ghim. Hãy xác nhận số căn với lễ tân trước khi đặt xe.','Hotels 6 and 8 share a pin. Confirm the unit before booking a ride.','6 号与 8 号酒店共用定位点，叫车前请向前台确认楼号。')+'</p>':'')+
 '<button type="button" data-copy-place aria-live="polite">'+t('Sao chép địa chỉ','Copy address','复制地址')+'</button>'+
 '<h3>'+(isRenovating(id)?t('Thông tin & liên hệ','Information & contact','信息和联系'):t('Đặt phòng','Book a stay','预订客房'))+'</h3>'+bookingChannels(b)+'</section>'
}
let lastLocation
function finderPicker(b=(!page&&$('#place').options.length?branch():lastLocation||branches[0])){
 return '<label class="choosePlace">'+t('Chi nhánh','Location','分店')+'<select data-location>'+branches.map(item=>'<option value="'+item[0]+'" '+(item===b?'selected':'')+'>'+escapeNameHtml(nameOf(item))+' · '+item[2]+(isRenovating(item[0])?' · '+renovationLabel(item[0]):'')+'</option>').join('')+'</select></label>'+finderLinks(b)
}
function openFinder(b){
 dialog.removeAttribute('aria-labelledby')
 lastLocation=b
 if(!page)selectHotel(b[0])
 openBox(finderPicker(b),'locationBox')
}
document.addEventListener('click',async e=>{
 const photo=e.target.closest('[data-property-detail]')
 if(photo&&typeof openPropertyDetails==='function'){
  const property=branches.find(b=>b[0]===Number(photo.dataset.propertyDetail))
  if(property)openPropertyDetails(property,photo)
  return
 }
 const find=e.target.closest('[data-find]')
 if(find)openFinder(branches.find(b=>b[0]===Number(find.dataset.find)))
 const button=e.target.closest('[data-copy-place]')
 if(!button)return
 const address=button.closest('.finder').querySelector('.destination')
 try{
  await navigator.clipboard.writeText(address.textContent)
  button.textContent=t('Đã sao chép','Copied','已复制')
 }catch{
  const range=document.createRange()
  range.selectNodeContents(address)
  getSelection().removeAllRanges()
  getSelection().addRange(range)
  button.textContent=t('Sao chép phần đã chọn','Copy selected text','请复制选中的文字')
 }
})
document.addEventListener('change',e=>{
 if(!e.target.matches('[data-location]'))return
 lastLocation=branches.find(b=>b[0]===Number(e.target.value))
 if(!page)selectHotel(lastLocation[0])
 box.querySelector('.finder').outerHTML=finderLinks(lastLocation)
})

// Read-only same-origin projection. No booking or private Admin request.
void loadPublishedOta()
