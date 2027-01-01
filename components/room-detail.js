// Owner-approved branch gallery; descriptive captions are not room-type or amenity guarantees.
const reviewedBranchGallery=Object.freeze({
 "3": [
  {
   "src": "media/catalog-hotel-03-room-overview.webp",
   "caption": [
    "Phòng nghỉ – góc tổng thể",
    "Guest room overview",
    "客房全景"
   ],
   "cover": true,
   "room": true
  },
  {
   "src": "media/catalog-hotel-03-room-blue.webp",
   "caption": [
    "Phòng nghỉ – giường và rèm xanh",
    "Guest room with blue curtains",
    "蓝色窗帘客房"
   ],
   "cover": false,
   "room": true
  },
  {
   "src": "media/catalog-hotel-03-room-two-beds.webp",
   "caption": [
    "Phòng nghỉ – hai giường trong ảnh",
    "Guest room showing two beds",
    "展示两张床的客房"
   ],
   "cover": false,
   "room": true
  },
  {
   "src": "media/catalog-hotel-03-room-desk.webp",
   "caption": [
    "Góc bàn và thiết bị trong phòng",
    "In-room desk and fittings",
    "客房书桌与设备"
   ],
   "cover": false,
   "room": true
  },
  {
   "src": "media/catalog-hotel-03-bathroom.webp",
   "caption": [
    "Phòng tắm – bồn tắm trong ảnh",
    "Bathroom showing a bathtub",
    "展示浴缸的浴室"
   ],
   "cover": false,
   "room": false
  }
 ],
 "10": [
  {
   "src": "media/catalog-hotel-10-exterior.webp",
   "caption": [
    "Mặt tiền khu khách sạn",
    "Hotel frontage",
    "酒店外观"
   ],
   "cover": true,
   "room": false
  },
  {
   "src": "media/catalog-hotel-10-entrance.webp",
   "caption": [
    "Cửa vào khách sạn",
    "Hotel entrance",
    "酒店入口"
   ],
   "cover": false,
   "room": false
  },
  {
   "src": "media/catalog-hotel-10-room-two-beds.webp",
   "caption": [
    "Phòng nghỉ – hai giường trong ảnh",
    "Guest room showing two beds",
    "展示两张床的客房"
   ],
   "cover": false,
   "room": true
  },
  {
   "src": "media/catalog-hotel-10-room-overview.webp",
   "caption": [
    "Phòng nghỉ – góc nhìn toàn phòng",
    "Guest room overview",
    "客房全景"
   ],
   "cover": false,
   "room": true
  },
  {
   "src": "media/catalog-hotel-10-bathroom.webp",
   "caption": [
    "Phòng tắm",
    "Bathroom",
    "浴室"
   ],
   "cover": false,
   "room": false
  },
  {
   "src": "media/catalog-hotel-10-common-seating.webp",
   "caption": [
    "Góc ngồi khu vực chung",
    "Common-area seating",
    "公共区域座位"
   ],
   "cover": false,
   "room": false
  }
 ],
 "12": [
  {
   "src": "media/catalog-hotel-12-exterior.webp",
   "caption": [
    "Mặt tiền có biển Hotel 12",
    "Exterior with Hotel 12 signage",
    "带12号酒店标识的外观"
   ],
   "cover": true,
   "room": false
  },
  {
   "src": "media/catalog-hotel-12-signage.webp",
   "caption": [
    "Biển hiệu và góc mặt tiền",
    "Signage and hotel façade",
    "酒店标识与外观"
   ],
   "cover": false,
   "room": false
  },
  {
   "src": "media/catalog-hotel-12-reception.webp",
   "caption": [
    "Sảnh và quầy lễ tân",
    "Lobby and reception counter",
    "大堂与前台"
   ],
   "cover": false,
   "room": false
  },
  {
   "src": "media/catalog-hotel-12-common-lounge.webp",
   "caption": [
    "Khu ghế ngồi tại sảnh",
    "Lobby seating",
    "大堂休息区"
   ],
   "cover": false,
   "room": false
  },
  {
   "src": "media/catalog-hotel-12-room-overview.webp",
   "caption": [
    "Phòng nghỉ – cửa kính và giường",
    "Guest room with glazed doors and bed",
    "带玻璃门和床的客房"
   ],
   "cover": false,
   "room": true
  },
  {
   "src": "media/catalog-hotel-12-bathroom-bathtub.webp",
   "caption": [
    "Phòng tắm – bồn tắm trong ảnh",
    "Bathroom showing a bathtub",
    "展示浴缸的浴室"
   ],
   "cover": false,
   "room": false
  },
  {
   "src": "media/catalog-hotel-12-bathroom-shower.webp",
   "caption": [
    "Phòng tắm – khu vực tắm đứng",
    "Bathroom with shower area",
    "带淋浴区的浴室"
   ],
   "cover": false,
   "room": false
  }
 ]
})
function localizedBranchPhoto(photo){
 return {src:photo.src,caption:t(...photo.caption),reviewed:true}
}
function reviewedBranchCover(id){
 const cover=reviewedBranchGallery[String(id)]?.find(photo=>photo.cover)
 return cover?localizedBranchPhoto(cover):null
}
/* The catalogue links photos to listings, not to live PMS rate plans.
   Album sequence numbers and shared images cannot identify a property. */
function branchPhotos(id){
 if(Number(id)===16)return []
 const reviewed=reviewedBranchGallery[String(id)]
 if(reviewed){
  // Show a guest room first in the booking details; the directory has a separate cover.
  return [...reviewed.filter(p=>p.room),...reviewed.filter(p=>!p.room)].map(localizedBranchPhoto)
 }
 return roomListings.filter(r=>String(r.site)===String(id)&&
  roomListings.filter(other=>other.slug===r.slug).length===1&&products[r.slug])
  .map(r=>({src:'media/'+r.slug+'.jpg',caption:products[r.slug].name}))
}
function detailButton(label,run,style='stay-action'){
 const button=roomElement('button',label,style)
 button.type='button'
 button.onclick=run
 return button
}
function roomGallery(photos,property){
 const el=roomElement
 const area=el('div','','room-gallery'+(photos.some(photo=>photo.reviewed)?' reviewed-gallery':''))
 if(!photos.length){
  area.append(el('p',t('Chưa có ảnh được xác minh riêng cho chi nhánh này.','No verified photos for this property yet.','暂无该分店的已核实照片。'),'stay-alert'))
  return area
 }
 const main=detailButton('',()=>focusPhoto(),'room-main')
 const caption=el('p','','stay-summary')
 caption.setAttribute('aria-live','polite')
 const strip=el('div','','room-strip')
 const zoom=t('Phóng to ảnh','Enlarge photo','放大照片')
 function focusPhoto(){
  const full=area.classList.toggle('enlarged')
  main.setAttribute('aria-label',full?t('Thu nhỏ ảnh','Reduce photo','缩小照片'):zoom)
 }
 function show(i){
  const photo=photos[i]
  const img=new Image()
  img.alt=photo.caption
  img.decoding='async'
  img.onerror=()=>img.replaceWith(el('span',t('Không tải được ảnh','Photo unavailable','图片加载失败')))
  img.src=photo.src
  main.replaceChildren(img)
  caption.textContent=(i+1)+' / '+photos.length+' · '+photo.caption
  Array.from(strip.children).forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)))
 }
 main.setAttribute('aria-label',zoom)
 photos.forEach((photo,i)=>{
  const b=detailButton('',()=>show(i),'room-thumb')
  const img=new Image()
  img.alt=photo.caption
  img.loading='lazy'
  img.decoding='async'
  img.src=photo.src
  b.setAttribute('aria-label',photo.caption)
  b.append(img)
  strip.append(b)
 })
 show(0)
 area.append(main,caption)
 if(photos.length>1)area.append(strip)
 area.append(el('small',property+' · '+(photos.some(photo=>photo.reviewed)?t('Ảnh cơ sở do SaLa cung cấp. Chưa gắn với hạng phòng cụ thể hoặc xác nhận dịch vụ hiện có.','Property photos supplied by SaLa. Specific room types and current service availability are not confirmed.','SaLa 提供的分店照片。尚未确认具体房型或当前服务供应情况。'):t('Ảnh từ danh mục SaLa. Chưa xác minh ảnh đúng hạng đang chọn.','SaLa catalogue photos. Selected room type not verified.','SaLa 目录照片，尚未核实所选房型。'))))
 return area
}
function showRoomDetail(b,stay,offer,select,trigger,profileOnly=false){
 if(isRenovating(b[0])&&!profileOnly){openFinder(b);return}
 const busy=isRenovating(b[0]),wasOpen=dialog.open,oldMode=dialog.className,oldLabel=dialog.getAttribute('aria-labelledby')
 if(!wasOpen)openBox('','stay-results')
 dialog.className='stay-results'

 const el=roomElement
 const saved=document.createDocumentFragment()
 const scroll=dialog.scrollTop
 saved.append(...box.childNodes)
 const view=el('section','','room-detail')
 const missing=t('Chưa có thông tin xác minh','No verified information yet','暂无核实信息')
 const name=nameOf(b)
 const demo=offer?.simulation
 function back(){
  dialog.removeEventListener('cancel',escape)
  dialog.removeEventListener('close',dispose)
  if(!wasOpen){dialog.removeAttribute('aria-labelledby');dialog.close();trigger?.focus({preventScroll:true});return}
  dialog.className=oldMode
  if(oldLabel)dialog.setAttribute('aria-labelledby',oldLabel)
  else dialog.removeAttribute('aria-labelledby')
  box.replaceChildren(saved)
  trigger?.focus({preventScroll:true})
  dialog.scrollTop=scroll
 }
 function escape(e){e.preventDefault();back()}
 function dispose(){dialog.removeEventListener('cancel',escape);dialog.removeAttribute('aria-labelledby');if(!wasOpen)trigger?.focus({preventScroll:true})}
 dialog.addEventListener('cancel',escape)
 dialog.addEventListener('close',dispose,{once:true})
 const previous=detailButton(t('← Quay lại','← Back','← 返回'),back)
 view.append(previous)
 if(demo)view.append(el('div','MÔ PHỎNG · Giá, sức chứa và điều kiện chỉ dùng để thử. Không giữ phòng thật.','stay-alert'))
 view.dataset.propertyId=b[0]
 view.append(el('small',name))
 const heading=el('h2',offer?.title||t('Thông tin chỗ nghỉ','Property details','住宿详情'))
 heading.id='propertyDetailsTitle'
 dialog.setAttribute('aria-labelledby',heading.id)
 view.append(heading)
 if(busy)view.insertAdjacentHTML('beforeend',branchStatusBadge(b[0])+'<p class="stay-alert">'+renovationNote()+'</p>')
 if(stay){
  const nights=(Date.parse(stay.checkout)-Date.parse(stay.checkin))/86400000
  view.append(el('p',fmt(stay.checkin)+' → '+fmt(stay.checkout)+' · '+nights+t(' đêm · ',' nights · ',' 晚 · ')+counts(stay.adults,stay.rooms),'stay-summary'))
 }
 const grid=el('div','','room-columns')
 const info=el('div','','room-info')
 function group(parent,title,rows){
  const g=el('section','','room-group')
  g.append(el('h3',title))
  for(const [key,value] of rows){
   const line=el('div','','room-fact')
   line.append(el('b',key),el('span',value||missing))
   g.append(line)
  }
  parent.append(g)
  return g
 }
 const photos=branchPhotos(b[0])
 const categories=roomListings.filter(r=>r.site===b[0]&&b[0]!==16).map(r=>products[r.slug]?.name).filter(Boolean)
 if(categories.length){
  view.append(el('p',t('Danh mục SaLa tại ','SaLa listings at ','SaLa 目录 · ')+b[2]+' · '+categories.join(' · ')+
   t('. Đây là các hạng đã đăng, chưa xác nhận còn phòng.','. These listings do not confirm availability.','。以上房型不代表有空房。'),'stay-summary'))
 }
 grid.append(roomGallery(photos,name),info)
 view.append(grid)
 group(info,t('Trong phòng','Inside the room','客房信息'),[
  [t('Mô tả','Description','描述'),offer?.description],
  [t('Giường','Beds','床型'),offer?.beds],
  [t('Sức chứa','Capacity','入住人数'),offer?.capacityLabel],
  [t('Phòng tắm','Bathroom','浴室'),offer?.bathroom],
  [t('Thiết bị & Internet','Equipment & internet','设备和网络'),offer?.equipment]
 ])
 group(info,t('Tiện ích chỗ nghỉ','Property facilities','住宿设施'),[
  ...(b[0]===16?[[t('Cửa hàng tiện lợi','Convenience store','便利店'),hotel16NoStoreNote()]]:[]),
  [t('Dịch vụ & đỗ xe','Services & parking','服务和停车')],
  [t('Ăn uống & bữa sáng','Dining & breakfast','餐饮和早餐')]
 ])
 const locationGroup=group(view,t('Vị trí & xung quanh','Location & surroundings','位置及周边'),[
  [t('Địa chỉ theo SaLa','SaLa directory address','SaLa 目录地址'),destination(b)],
  [t('Địa điểm & khoảng cách','Places & distances','周边及距离')]
 ])
 function link(label,url){
  const a=el('a',label,'stay-action')
  a.href=url;a.target='_blank';a.rel='noopener noreferrer'
  return a
 }
 if(b[0]===3){
  locationGroup.append(el('p',t('SaLa xác nhận địa chỉ Hotel 3 là Nguyễn Hữu Cảnh, Long Thành. Địa chỉ trên Booking.com đang chờ cập nhật; không dùng vị trí đó để chỉ đường. Ghim và lối vào chưa xác minh, vui lòng hỏi lễ tân trước khi đến.','SaLa confirms Hotel 3 is on Nguyễn Hữu Cảnh, Long Thành. The Booking.com address is pending correction; do not use it for directions. The map pin and entrance are unverified, so ask reception before travelling.','SaLa 已确认3号店地址为 Nguyễn Hữu Cảnh, Long Thành。Booking.com 地址正在等待更正，请勿用该位置导航。定位点及入口尚未核实，出发前请向前台确认。'),'stay-alert'))
 }
 const links=el('div','','stay-split')
 links.append(link(t('Tìm quanh đây','Explore nearby','搜索周边')+' ↗','https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(t('Địa điểm gần ','Places near ','附近景点 ')+destination(b))))
 locationGroup.insertAdjacentHTML('beforeend',mapPhoto(b,false))
 locationGroup.append(links)
 group(view,t('Giờ ở & chính sách','Times & policies','入住时间和政策'),[
  [t('Giờ bạn chọn','Requested times','所选时间'),stay?$('#eta').value+' → '+$('#etd').value+t(' · Chưa xác nhận',' · Not confirmed',' · 待确认'):null],
  [t('Giờ nhận / trả chính thức','Check-in / out rules','入住和退房时间')],
  [t('Trẻ em & giường phụ','Children & extra beds','儿童和加床')],
  [t('Đặt cọc & thanh toán','Deposit & payment','押金和付款')],
  [t('Giá & hủy phòng','Rate & cancellation','房价和取消'),offer?.terms]
 ])
 view.insertAdjacentHTML('beforeend',bookingChannels(b))
 view.append(link(t('Nguồn · Danh mục khách sạn SaLa','Source · SaLa hotel catalogue','来源 · SaLa 酒店目录')+' ↗',pageUrl('khach-san')))
 if(stay&&!busy){
 const footer=el('div','','room-total')
 footer.append(el('strong',offer?(demo?'Mô phỏng · ':'')+offer.total.toLocaleString('vi-VN')+' ₫':t('Chưa có báo giá','No quote yet','暂无报价')))
 footer.append(detailButton(select?t('Chọn phòng','Select room','选择客房'):t('Hỏi phòng','Enquire','咨询'),()=>{
  back()
  if(select){select(offer);dialog.scrollTop=0}
 },'cta'))
 view.append(footer)
 }
 box.append(view)
 dialog.scrollTop=0
 previous.focus({preventScroll:true})
}
