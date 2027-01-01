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
   hotelEmails('link')+social()+finderPicker(),'contactBox')
 }
}
function updateBackTop(){$('#backTop').hidden=scrollY<300}
window.addEventListener('scroll',updateBackTop,{passive:true})
updateBackTop()

// Public OTA listing associations only. This is not live inventory or an API integration.
const verifiedOtaListings=Object.freeze({
 3:[['Agoda','https://www.agoda.com/vi-vn/sala-lan-anh-long-thanh/hotel/long-thanh-vn.html']], // owner confirmed
 5:[['Agoda','https://www.agoda.com/vi-vn/sala-lan-anh-hotel/hotel/vung-tau-vn.html']], // owner confirmed, 72082272
 10:[['Agoda','https://www.agoda.com/vi-vn/cong-ty-tnhh-tm-dv-sala-lan-anh-luxury/hotel/ho-chi-minh-city-vn.html'],['Booking.com','https://www.booking.com/hotel/vn/sala-lan-anh-10-stc-long-thanh.vi.html']], // owner-supplied share link resolved to exact property slug
 12:[['Booking.com','https://www.booking.com/hotel/vn/sala-lan-anh-12-stc-long-thanh.vi.html']], // owner-supplied share link resolved to exact property slug
 11:[['Agoda','https://www.agoda.com/vi-vn/sala-lan-anh-hotel/hotel/all/thai-thien-vn.html'],['Booking.com','https://www.booking.com/hotel/vn/sala-lan-anh-dong-nai.html'],['Trip.com','https://vn.trip.com/hotels/dong-nai-hotel-detail-135524443/sala-lan-anh-hotel/']], // owner confirmed all three; Agoda 92523856
 16:[['Booking.com','https://www.booking.com/hotel/vn/sala-lan-anh-16-stc-long-thanh.vi.html']] // owner supplied exact property link; no live inventory connection
})
function bookingMapLink(b){
 return outgoing(branchMap(b),(b[3]?'':t('Tìm trên ','Search ','搜索 '))+'Google Maps ↗','mapFirst branchMapAction')
}
function bookingChannels(b){
 if(isRenovating(b[0]))return '<section class="bookingChannels propertyRenovating" data-hotel="'+b[0]+'">'+branchStatusBadge(b[0])+'<p class="bookingStatus">'+renovationNote()+'</p><a class="cta receptionCall" href="tel:+84898682868">'+t('Gọi lễ tân','Call reception','致电前台')+' · 0898 682 868</a>'+bookingMapLink(b)+'</section>'
 const listings=verifiedOtaListings[b[0]]||[]
 const closed=t('Chưa mở bán trực tuyến','Online reservations are closed.','暂未开放在线预订')
 let html='<section class="bookingChannels" data-hotel="'+b[0]+'"><div class="bookingDirect"><button type="button" class="cta pmsClosed" disabled>'+t('Đặt trực tiếp (IVS PMS)','Book direct (IVS PMS)','直接预订（IVS PMS）')+'</button><p class="bookingStatus">'+closed+'</p><a class="cta receptionCall" href="tel:+84898682868">'+t('Gọi lễ tân','Call reception','致电前台')+' · 0898 682 868</a>'+bookingMapLink(b)+'</div><div class="partner otaListings">'
 html+=listings.map(([name,url])=>outgoing(url,name+' ↗','otaLink')).join('')+'</div>'
 html+=listings.length?'<p class="notice">'+t('Liên kết đến listing bên ngoài đã đối chiếu với chi nhánh. Hãy kiểm tra địa chỉ, ngày, phòng và số khách trên OTA; giá và tồn phòng chưa đồng bộ với IVS PMS.','External listings matched to this property. Verify address, dates, rooms and guests on the OTA; rates and availability are not synchronized with IVS PMS.','外部平台房源已与该分店核对。请在平台确认地址、日期、房间数及人数；价格及房态尚未与 IVS PMS 同步。')+'</p>':'<p class="notice">'+t('Chưa có listing OTA được xác nhận cho chi nhánh này. Vui lòng gọi lễ tân.','No OTA listing is confirmed for this property. Please call reception.','该分店暂无已确认的外部平台房源，请致电前台。')+'</p>'
 return html+'</section>'
}
function finderLinks(b){
 const id=b[0]
 const shared=[6,8].includes(id)
 return '<section class="finder">'+(typeof mapPhoto==='function'?mapPhoto(b):'')+'<strong>'+findTitle(b)+'</strong><p class="destination">'+destination(b)+'</p>'+
 (id===16?'<p class="notice">'+hotel16NoStoreNote()+'</p>':'')+
 (shared?'<p>'+t('Hotel 6 và 8 chung ghim. Hãy xác nhận số căn với lễ tân trước khi đặt xe.','Hotels 6 and 8 share a pin. Confirm the unit before booking a ride.','6 号与 8 号酒店共用定位点，叫车前请向前台确认楼号。')+'</p>':'')+
 '<button type="button" data-copy-place aria-live="polite">'+t('Sao chép địa chỉ','Copy address','复制地址')+'</button>'+
 '<h3>'+(isRenovating(id)?t('Thông tin & liên hệ','Information & contact','信息和联系'):t('Đặt phòng','Book a stay','预订客房'))+'</h3>'+bookingChannels(b)+'</section>'
}
let lastLocation
function finderPicker(b=(!page&&$('#place').options.length?branch():lastLocation||branches[0])){
 return '<label class="choosePlace">'+t('Chi nhánh','Location','分店')+'<select data-location>'+branches.map(item=>'<option value="'+item[0]+'" '+(item===b?'selected':'')+'>'+nameOf(item)+' · '+item[2]+(isRenovating(item[0])?' · '+renovationLabel():'')+'</option>').join('')+'</select></label>'+finderLinks(b)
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
