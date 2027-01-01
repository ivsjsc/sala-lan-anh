function social(){
 const zalo='<path fill="currentColor" d="M4 4h16v13H10l-6 4z"/><path stroke="var(--badge)" stroke-width="2" d="M9 8h6l-6 6h6"/>'
 const links=[
  ['https://www.facebook.com/salalananh/','Facebook','<path fill="currentColor" d="M14 22v-9h3l.5-4H14V7q0-2 2-2h2V2h-3q-5 0-5 5v2H7v4h3v9z"/>'],
  ['https://m.me/salalananh','Messenger','<path fill="currentColor" d="M12 2a10 9.5 0 0 0-7 16v4l4-2A10 9 0 1 0 12 2"/><path fill="var(--badge)" d="m5 15 6-7 3 3 5-3-6 7-3-3z"/>'],
  ['https://www.youtube.com/@salalananh3150','YouTube','<rect fill="currentColor" x="1" y="5" width="22" height="14" rx="4"/><path fill="var(--badge)" d="M10 8v8l6-4z"/>'],
  ['https://linkedin.com/company/salalananh','LinkedIn','<path fill="currentColor" d="M3 8h4v13H3zm6 0h4v2q1-2.4 4-2.4 5 0 5 6V21h-4v-7q0-3-2.4-3T13 14v7H9z"/><circle cx="5" cy="4.5" r="2.2" fill="currentColor"/>'],
  ['https://zalo.me/1886389659070157583','Zalo OA',zalo],
  ['https://zalo.me/0898682868','Zalo · 089 868 2868',zalo]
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
   '<a class="link" href="mailto:salalananhhotel@gmail.com">salalananhhotel@gmail.com</a>'+social()+finderPicker(),'contactBox')
 }
}
function updateBackTop(){$('#backTop').hidden=scrollY<300}
window.addEventListener('scroll',updateBackTop,{passive:true})
updateBackTop()

// Only add ride links verified in the provider app for the specific branch and entrance.
function finderLinks(b){
 const id=b[0]
 const stay=!page&&$('#arrival').value&&$('#departure').value>$('#arrival').value
 const dates=stay?{checkin:start.value,checkout:end.value,group_adults:guests,no_rooms:rooms,group_children:0}:{}
 const url=(base,args)=>base+'?'+new URLSearchParams(args)
 const booking=url(id===11?'https://www.booking.com/hotel/vn/sala-lan-anh-dong-nai.html':'https://www.booking.com/searchresults.html',{...(id===11?{}:{ss:destination(b)}),...dates})
 const agoda=url('https://www.agoda.com/vi-vn/sala-lan-anh-long-thanh/hotel/long-thanh-vn.html',stay?{checkIn:start.value,checkOut:end.value,los:(Date.parse(end.value)-Date.parse(start.value))/86400000,adults:guests,rooms,children:0}:{})
 const trip=url('https://vn.trip.com/hotels/dong-nai-hotel-detail-135524443/sala-lan-anh-hotel/',stay?{checkIn:start.value,checkOut:end.value,adult:guests,room:rooms}:{})
 const shared=[6,8].includes(id)
 return '<section class="finder">'+(typeof mapPhoto==='function'?mapPhoto(b):'')+'<strong>'+findTitle(b)+'</strong><p class="destination">'+destination(b)+'</p>'+
 outgoing(branchMap(b),(b[3]?'':t('Tìm trên ','Search ','搜索 '))+'Google Maps ↗','mapFirst')+
 (shared?'<p>'+t('Hotel 6 và 8 chung ghim. Hãy xác nhận số căn với lễ tân trước khi đặt xe.','Hotels 6 and 8 share a pin. Confirm the unit before booking a ride.','6 号与 8 号酒店共用定位点，叫车前请向前台确认楼号。')+'</p>':'')+
 '<button type="button" data-copy-place aria-live="polite">'+t('Sao chép địa chỉ','Copy address','复制地址')+'</button>'+
 '<h3>'+t('Đặt phòng','Book a stay','预订客房')+'</h3><div class="partner">'+
 (id===3?outgoing(agoda,'Agoda ↗'):'')+outgoing(booking,id===11?'Booking.com ↗':t('Tìm trên Booking.com','Search Booking.com','在 Booking.com 搜索')+' ↗')+
 (id===11?outgoing(trip,'Trip.com ↗'):'')+'</div>'+
 (id===11?'':'<p>'+t('Kiểm tra địa chỉ trong kết quả tìm kiếm.','Check the address in search results.','请核对搜索结果中的地址。')+'</p>')+
 '</section>'
}
let lastLocation
function finderPicker(b=(!page&&$('#place').options.length?branch():lastLocation||branches[0])){
 return '<label class="choosePlace">'+t('Chi nhánh','Location','分店')+'<select data-location>'+branches.map(item=>'<option value="'+item[0]+'" '+(item===b?'selected':'')+'>'+nameOf(item)+' · '+item[2]+'</option>').join('')+'</select></label>'+finderLinks(b)
}
function openFinder(b){
 lastLocation=b
 if(!page)selectHotel(b[0])
 openBox(finderPicker(b),'locationBox')
}
document.addEventListener('click',async e=>{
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
