// Separate public branch gallery. Only locally reviewed assets, associated with the supplied branch folder.
function hotelGalleryPhotos(id){
 const remote=publishedProperty(id)?.photos
 if(remote!==undefined)return remote.map(localizedBranchPhoto)
 const all=reviewedBranchGallery[String(id)]||[]
 const first=id===10?all.find(p=>p.src.endsWith('-frontage.webp')):all[0]
 const second=id===10?all.find(p=>p.src.endsWith('-bedroom-warm.webp')):id===12?all.find(p=>p.room):id===3?all.find(p=>p.src.endsWith('-bed-detail.webp')):all[1]
 const third=id===10?all.find(p=>p.src.endsWith('-lobby-overview.webp')):id===12?all.find(p=>p.src.endsWith('-reception.webp')):id===3?all.find(p=>p.src.endsWith('-bathroom.webp')):all[2]
 return [...new Set([first,second,third,...all].filter(Boolean))].map(localizedBranchPhoto)
}
function escapeHotel(value){return String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')}
const hotelPriorityIds=Object.freeze([10,12,16,18])
const hotelRateReference=Object.freeze({asOf:'02/01/2027',rows:[{name:'VIP',direct:790000,ota:1060000},{name:'Business Apartment',direct:890000,ota:1190000}]})
const hotelFactKeys=[
 ['wifi-free',['Wi-Fi miễn phí','Free Wi-Fi','免费 Wi-Fi']],
 ['air-conditioning',['Máy lạnh','Air conditioning','空调']],
 ['reception-24h',['Lễ tân 24/7','24-hour reception','24 小时前台']],
 ['free-parking-unspecified',['Đỗ xe miễn phí','Free parking','免费停车']],
 ['light-self-service-breakfast',['Bữa sáng nhẹ tự phục vụ','Light self-service breakfast','自助简餐']]
]
let hotelVerifiedAmenities=null
function hotelFacts(id){
 const row=hotelVerifiedAmenities?.properties?.find(p=>p.id===String(id))
 const selected=hotelFactKeys.filter(([key])=>row?row.statuses[key]==='yes':[10,12,16].includes(Number(id)))
 if(!selected.length)return '<p class="hotel-fact-note">'+t('Tiện ích cần xác nhận với lễ tân.','Confirm amenities with reception.','设施请向前台确认。')+'</p>'
 return '<ul class="hotel-fact-list" aria-label="'+t('Tiện ích đã xác nhận','Confirmed amenities','已核实设施')+'">'+selected.map(([,label])=>'<li><span aria-hidden="true">✓</span> '+t(...label)+'</li>').join('')+'</ul>'+
 (selected.some(([key])=>key==='light-self-service-breakfast')?'<p class="hotel-fact-note">'+t('Bánh và cà phê tự phục vụ. Không phải buffet hoặc nhà hàng.','Self-service bread and coffee; not a buffet or restaurant.','自助面包及咖啡，非自助餐或餐厅。')+'</p>':'')
}
async function refreshHotelFacts(){
 try{await loadSharedPropertyNames();if(!sharedAmenityPayload)return;const module=await import('/components/amenity-catalog.js');hotelVerifiedAmenities=module.verifyAmenityCatalog(sharedAmenityPayload);for(const el of document.querySelectorAll('[data-hotel-facts]'))el.innerHTML=hotelFacts(Number(el.dataset.hotelFacts))}catch{/* Owner-confirmed dated reference only. */}
}
const hotelVnd=n=>new Intl.NumberFormat(t('vi-VN','en-US','zh-CN')).format(n)+' ₫'
const hotelRateNotice=()=>t('Bảng giá tham khảo SaLa xác nhận ngày 02/01/2027. Không phải giá trực tiếp đang bán, giá theo ngày hoặc cam kết còn phòng; điều kiện, thuế, ưu đãi và giá cuối xác nhận với lễ tân hoặc kênh OTA.','SaLa-confirmed reference rates dated 02 Jan 2027. Not a live price, date-specific quote or availability promise; confirm final rates, taxes, offers and terms with reception or the OTA.','SaLa 于 2027 年 1 月 2 日确认的参考价格。非实时房价、指定日期报价或空房保证；最终价格、税费、优惠及条款请向前台或 OTA 核实。')
function hotelRates(){
 return '<section id="hotelRates" class="hotel-rates" aria-labelledby="hotelRatesHeading"><div class="hotel-section-intro"><span class="kicker">'+t('Hạng phòng & giá tham khảo','Room categories & reference rates','房型与参考价格')+'</span><h2 id="hotelRatesHeading">'+t('Hai lựa chọn cho chuyến đi của bạn','Two room categories for your stay','两种房型，满足不同住宿需求')+'</h2><p>'+t('Áp dụng tham chiếu cho Hotel 10, 12, 16 tại STC Long Thành; hạng phòng, cấu hình và giá cuối cần xác nhận theo ngày.','Reference for Hotels 10, 12 and 16 in STC Long Thanh; room configuration and final rates require date-specific confirmation.','参考适用于 STC 隆城 10、12、16 号酒店；具体房型、配置及价格请按日期确认。')+'</p></div><div class="hotel-rate-grid">'+hotelRateReference.rows.map((r,i)=>'<article><span class="hotel-rate-tag">'+(i===0?t('Lưu trú ngắn ngày','Short stays','短期住宿'):t('Công tác & lưu trú dài ngày','Business & extended stays','商务及长期住宿'))+'</span><h3>'+r.name+'</h3><p>'+ (i===0?t('Hạng Deluxe King trên OTA; xác nhận bố trí giường theo phòng.','Deluxe King category on OTAs; confirm the room’s bed setup.','OTA 豪华特大床房型；请确认具体床型。'):t('Hạng căn hộ hướng phố trên OTA; xác nhận bố trí, thiết bị và tiện ích riêng theo phòng.','City-view apartment category on OTAs; confirm room layout, equipment and facilities.','OTA 城市景观公寓房型；请确认布局、设备及独立设施。'))+'</p><dl class="hotel-rate-values"><div><dt>'+t('Đặt trực tiếp · tham khảo','Direct · reference','直订 · 参考')+'</dt><dd>'+hotelVnd(r.direct)+'</dd></div><div><dt>'+t('OTA chuẩn · tham khảo','OTA standard · reference','OTA 标准 · 参考')+'</dt><dd>'+hotelVnd(r.ota)+'</dd></div></dl><small>'+t('Đơn giá tham khảo/phòng/đêm','Reference per room, per night','参考每间每晚')+'</small></article>').join('')+'</div><p class="hotel-rate-notice">'+hotelRateNotice()+'</p></section>'
}
function hotelPageProfileReference(id,reference){
 if(!reference||![10,12,16].includes(Number(id)))return reference
 const direct=t('Giá trực tiếp tham khảo (02/01/2027): VIP 790.000 ₫; Business Apartment 890.000 ₫/phòng/đêm; OTA chuẩn tham khảo: VIP 1.060.000 ₫; Business Apartment 1.190.000 ₫/phòng/đêm. Xác nhận giá cuối, điều kiện và phòng trống trước khi đặt.','Reference rates (02 Jan 2027): direct VIP VND 790,000, Business Apartment VND 890,000; standard OTA VIP VND 1,060,000, Business Apartment VND 1,190,000 per room/night. Confirm final rates, terms and availability.','参考价格（2027 年 1 月 2 日）：直订 VIP 790,000 越南盾、商务公寓 890,000 越南盾；OTA 标准 VIP 1,060,000 越南盾、商务公寓 1,190,000 越南盾/间/晚。请确认最终价格、条款及空房。')
 return {...reference,description:t('VIP (Deluxe King) và Business Apartment (căn hộ hướng phố) theo danh mục OTA. Diện tích, bố trí và tiện ích cụ thể cần xác nhận với lễ tân.','VIP (Deluxe King) and Business Apartment (city-view apartment) from OTA categories. Confirm floor area, layout and specific facilities with reception.','OTA 房型：VIP（豪华特大床）和商务公寓（城市景观公寓）。面积、布局及具体设施请向前台核实。'),beds:t('Xác nhận cấu hình giường khi chọn phòng.','Confirm bed configuration for the selected room.','请确认所选客房的床型。'),equipment:t('Máy lạnh và Wi-Fi miễn phí; thiết bị khác cần xác nhận theo phòng.','Air conditioning and free Wi-Fi; confirm other in-room equipment.','空调及免费 Wi-Fi；其他客房设备请确认。'),services:t('Lễ tân 24/7; đỗ xe miễn phí.','24-hour reception; free parking.','24 小时前台；免费停车。'),rates:direct}
}
function hotelCard(b){
 const [id,region,address]=b,photos=hotelGalleryPhotos(id),busy=isRenovating(id),priority=hotelPriorityIds.includes(id)
 const name=branchTitle(b,'brand'),safe=escapeHotel
 const shot=(p,i)=>'<button type="button" class="hotel-shot" data-hotel-photo="'+id+'" data-photo-index="'+i+'" aria-label="'+safe(name+' · '+p.caption)+'"><img src="'+safe(p.src)+'" alt="'+safe(p.alt||p.caption)+'" loading="lazy" decoding="async" width="960" height="640"><span>'+safe(p.caption)+'</span></button>'
 const cover=photos.length?'<div class="hotel-preview'+(photos.length<3?' short':'')+'">'+photos.slice(0,3).map(shot).join('')+'</div>':'<div class="hotel-no-photo"><span>SaLa</span><p>'+noVerifiedPropertyPhoto()+'</p></div>'
 const actions=busy?'<a class="hotel-book hotel-contact" href="tel:+84898682868">'+t('Liên hệ thông tin','Contact reception','联系前台')+'</a>':'<a class="hotel-book" href="'+bookingLink(id)+'">'+t('Hỏi phòng trực tiếp','Enquire directly','直接询房')+' →</a>'
 return '<article class="hotel-card'+branchStatusClass(id)+(priority?' hotel-priority':'')+'" data-branch-card="'+id+'" id="hotel-'+id+'">'+cover+
 '<div class="hotel-card-body"><div class="hotel-eyebrow"><span>'+safe(regions[region])+(priority?' · STC':'')+'</span>'+(busy?branchStatusBadge(id):'<span class="hotel-active-badge">'+t('Tiếp nhận yêu cầu','Accepting enquiries','接受住宿咨询')+'</span>')+'</div><h3><button type="button" data-property-detail="'+id+'" aria-haspopup="dialog">'+propertyNameMarkup(b,'brand')+' <span aria-hidden="true">↗</span></button></h3><p class="hotel-address">'+safe(address)+', '+safe(regions[region])+', Đồng Nai</p>'+
 (buildingFloors(id)?'<p class="hotel-floors">'+safe(buildingFloors(id))+'</p>':'')+(busy?'<p class="hotel-status">'+renovationNote(id)+'</p>':'<div class="hotel-room-label"><strong>VIP · Business Apartment</strong><a href="#hotelRates">'+t('Xem giá tham khảo','Reference rates','参考房价')+' ↗</a></div><div data-hotel-facts="'+id+'">'+hotelFacts(id)+'</div>'+(id===16?'<p class="hotel-fact-note">'+hotel16NoStoreNote()+'</p>':''))+
 '<div class="hotel-card-actions">'+actions+'<button type="button" class="hotel-secondary" data-property-detail="'+id+'" aria-haspopup="dialog">'+t('Chi tiết','Details','详情')+'</button>'+
 outgoing(branchMap(b),(b[3]?t('Bản đồ','Map','地图'):t('Tìm trên Maps','Search Maps','搜索地图'))+' ↗','hotel-secondary')+
 (photos.length>3?'<button type="button" class="hotel-secondary" data-expand-hotel="'+id+'" aria-expanded="false" aria-controls="hotel-extra-'+id+'">'+t('Mở rộng','Expand','展开')+' · '+photos.length+' '+t('ảnh','photos','张照片')+' ＋</button>':'')+
 (photos.length&&photos.length<=3?'<button type="button" class="hotel-secondary" data-hotel-photo="'+id+'" data-photo-index="0">'+t('Xem ảnh','View photos','查看照片')+' · '+photos.length+'</button>':'')+'</div>'+
 (!busy?'<section class="bookingChannels hotel-card-channels" data-hotel="'+id+'">'+otaListingMarkup(id)+'<p class="hotel-enquiry-note">'+t('Đặt trực tiếp trực tuyến chưa mở. Giá và phòng trống do lễ tân hoặc OTA xác nhận.','Direct online checkout is not open. Reception or the OTA confirms availability and final rates.','尚未开放在线直订。房价与空房以前台或 OTA 确认为准。')+'</p></section>':'')+'</div>'+
 (photos.length>3?'<div id="hotel-extra-'+id+'" class="hotel-extra" hidden>'+photos.slice(3).map((p,i)=>shot(p,i+3)).join('')+'</div>':'')+'</article>'
}
function hotelHero(){
 const active=branches.filter(b=>!isRenovating(b[0])),closed=branches.filter(b=>isRenovating(b[0])),heroBranch=active.find(b=>hotelGalleryPhotos(b[0]).length),hero=heroBranch&&hotelGalleryPhotos(heroBranch[0])[0]
 return '<section class="hotel-hero"><div class="hotel-hero-copy"><span class="kicker">'+t('Lưu trú · Công tác · Khám phá','Stay · Work · Explore','住宿 · 商务 · 探索')+'</span><h1>'+t('Khách sạn tại Long Thành & Nhơn Trạch','Hotels in Long Thanh & Nhon Trach','隆城与仁泽酒店')+'</h1><p>'+t('Chọn chỗ ở gần nơi làm việc, khu công nghiệp hoặc dự án sân bay Long Thành. Khám phá ảnh thực tế, tiện ích đã xác minh và các kênh hỏi phòng đúng từng cơ sở.','Choose accommodation near your work site, industrial park or the Long Thanh Airport project. Explore actual photos, verified amenities and matched enquiry channels.','按工作地点、工业园区或隆城机场项目选择住宿，查看分店实景、已核实设施和正确咨询渠道。')+'</p><div class="hotel-hero-actions"><a class="hotel-book" href="#hotelDirectory">'+t('Khám phá khách sạn','Explore hotels','探索酒店')+' ↓</a><a class="hotel-secondary" href="'+pageUrl('corporate-stays')+'#quote">'+t('Báo giá doanh nghiệp','Corporate enquiry','企业询价')+'</a></div><div class="hotel-hero-stats"><div><strong>'+active.length+'</strong><span>'+t('Cơ sở tiếp nhận yêu cầu','Locations accepting enquiries','接受咨询的分店')+'</span></div><div><strong>'+closed.length+'</strong><span>'+t('Cơ sở đang nâng cấp','Locations under renovation','升级中的分店')+'</span></div></div></div><figure class="hotel-hero-visual">'+(hero?'<img src="'+escapeHotel(hero.src)+'" alt="'+escapeHotel(hero.alt||hero.caption)+'" width="1280" height="854" fetchpriority="high"><figcaption>'+propertyNameMarkup(heroBranch,'brand')+' · '+escapeHotel(hero.caption)+'</figcaption>':'<div class="hotel-no-photo"><span>SaLa</span><p>'+noVerifiedPropertyPhoto()+'</p></div>')+'</figure></section>'
}
function hotelDirectory(){
 const stc=hotelPriorityIds.map(id=>branches.find(b=>b[0]===id)).filter(Boolean),open=stc.filter(b=>!isRenovating(b[0])),paused=stc.filter(b=>isRenovating(b[0])),otherOpen=branches.filter(b=>!isRenovating(b[0])&&!hotelPriorityIds.includes(b[0])),otherClosed=branches.filter(b=>isRenovating(b[0])&&!hotelPriorityIds.includes(b[0])),longThanhClosed=otherClosed.filter(b=>b[1]===0),remaining=otherClosed.filter(b=>b[1]!==0);
 return '<section id="hotelDirectory" class="hotel-directory" aria-labelledby="hotelDirectoryTitle"><div class="hotel-directory-heading"><div><span class="kicker">'+t('Cụm khách sạn nổi bật','Featured hotel cluster','重点酒店群')+'</span><h2 id="hotelDirectoryTitle">STC Long Thành</h2><p>'+((open.length?t('Tiếp nhận yêu cầu: ','Accepting enquiries: ','接受住宿咨询：')+open.map(b=>'Hotel '+b[0]).join(' · ')+'. ':'')+(paused.length?t('Đang nâng cấp, chưa nhận đặt phòng: ','Under renovation, not taking bookings: ','正在升级，暂不接受预订：')+paused.map(b=>'Hotel '+b[0]).join(' · ')+'. ':'')+t('Chọn từng khách sạn để xem ảnh và chi tiết.','Select a hotel for photos and details.','请选择酒店查看图片及详情。'))+'</p></div><div class="hotel-directory-actions"><button class="hotel-secondary" type="button" data-expand-all="true">'+t('Mở rộng tất cả ảnh','Expand all photos','展开全部照片')+'</button><button class="hotel-secondary" type="button" data-expand-all="false">'+t('Thu nhỏ tất cả ảnh','Collapse all photos','收起全部照片')+'</button></div></div><div class="hotel-grid hotel-active-grid">'+open.map(hotelCard).join('')+'</div>'+
 (paused.length?'<div class="hotel-paused-section"><h3>'+t('Cùng khu vực STC · đang nâng cấp','Also in STC · under renovation','STC 同一区域 · 正在升级')+'</h3><div class="hotel-grid hotel-paused-grid">'+paused.map(hotelCard).join('')+'</div></div>':'')+
 hotelRates()+
 (otherOpen.length?'<div class="hotel-paused-section"><h2>'+t('Các cơ sở tiếp nhận yêu cầu khác','Other locations accepting enquiries','其他接受咨询的分店')+'</h2><div class="hotel-grid">'+otherOpen.map(hotelCard).join('')+'</div></div>':'')+
 (longThanhClosed.length?'<div class="hotel-paused-section"><h2>'+t('Long Thành · các cơ sở tạm ngừng','Long Thanh · temporarily paused locations','隆城 · 暂停营业分店')+'</h2><div class="hotel-grid hotel-paused-grid">'+longThanhClosed.map(hotelCard).join('')+'</div></div>':'')+
 (remaining.length?'<details class="hotel-renovation"><summary>'+t('Nhơn Trạch · các cơ sở đang nâng cấp','Nhon Trach · locations under renovation','仁泽 · 正在升级的分店')+' · '+remaining.length+'</summary><div class="hotel-grid">'+remaining.map(hotelCard).join('')+'</div></details>':'')+'</section>'
}
function hotelJourney(){
 return '<section class="hotel-journey"><h2>'+t('Từ chuyến công tác đến kỳ lưu trú dài ngày','From business trips to extended stays','从商务出差到长期住宿')+'</h2><div class="hotel-journey-grid">'+[
 [t('01 · Chọn cơ sở','01 · Choose a property','01 · 选择分店'),t('Đối chiếu địa chỉ và ghim bản đồ theo nơi làm việc thực tế.','Check the address and map pin against your actual work site.','按实际工作地点核对地址及地图定位。')],
 [t('02 · Hỏi hạng phòng','02 · Enquire about a room','02 · 咨询房型'),t('Gửi ngày đến, ngày đi, số khách và số phòng; lễ tân hoặc OTA xác nhận giá cuối.','Provide dates, guests and room count; reception or the OTA confirms the final rate.','提供入住、退房日期、人数及房间数；价格以前台或 OTA 确认为准。')],
 [t('03 · Xác nhận trước khi đến','03 · Confirm before arrival','03 · 抵达前确认'),t('Nhận phòng tham chiếu từ 14:00, trả phòng đến 12:00. Xác nhận giờ đến muộn, thanh toán và chính sách hủy theo kênh.','Reference check-in from 14:00, checkout by 12:00. Confirm late arrival, payment and cancellation conditions with the channel.','参考入住时间 14:00 起，退房至 12:00。迟到、付款及取消条款请向所选渠道确认。')]
 ].map(([h,p])=>'<article><h3>'+h+'</h3><p>'+p+'</p></article>').join('')+'</div><div class="hotel-corporate-cta"><div><h3>'+t('Doanh nghiệp, đoàn chuyên gia và lưu trú theo tháng','Companies, expert groups and monthly stays','企业、专家团队及月租住宿')+'</h3><p>'+t('Trao đổi nhu cầu dài hạn hoặc nhiều phòng. Báo giá và xác nhận phòng được xử lý riêng; không phải đặt phòng tự động.','Discuss multi-room or extended stays. Quotes and room confirmations are handled separately, not automatically.','欢迎咨询多房间或长期住宿。报价及客房确认另行处理，并非自动预订。')+'</p></div><a class="hotel-book" href="'+pageUrl('corporate-stays')+'#quote">'+t('Yêu cầu báo giá','Request a quote','申请报价')+' →</a></div><div class="hotel-help-bar"><a href="tel:+84898682868">'+t('Gọi lễ tân','Call reception','致电前台')+' · 0898 682 868</a>'+outgoing('https://zalo.me/1886389659070157583','Zalo OA ↗','link')+'<a href="'+pageUrl('help-center')+'">'+t('Trung tâm trợ giúp','Help Center','帮助中心')+' →</a></div></section>'
}
function localizeHotelChannels(){
 for(const link of document.querySelectorAll('.hotel-card-channels .otaLink:not([data-hotel-label])')){
  const name=link.textContent.replace(/\s*↗\s*$/,'').trim()
  link.dataset.hotelLabel='true'
  link.textContent=t('Xem phòng trên '+name,name+' · View rooms','在 '+name+' 查看客房')+' ↗'
 }
}
let hotelChannelObserver
function renderHotelLanding(){
 const ownTab=$('#explore .choices a[aria-current="page"]');if(ownTab)ownTab.parentElement.prepend(ownTab) // Page-local hotel priority; do not reorder shared sections.
 const archive='<details class="hotel-legacy"><summary>'+t('Danh mục phòng & dịch vụ đã đăng trước đây (tham khảo)','Previously posted room & service catalogue (reference)','旧客房及服务目录（仅供参考）')+'</summary><p class="hotel-rate-notice">'+t('Danh mục lưu trữ; giá và dịch vụ không phải thông tin đang bán. Chỉ sử dụng các kênh xác minh ở trên để hỏi phòng.','Archived catalogue; prices and services are not current offers. Use the reviewed channels above for room enquiries.','存档目录，价格及服务并非当前销售内容。请使用上方已核实渠道咨询客房。')+'</p>'+catalog(['rooms','extras'])+'</details>'
 $('#feature').innerHTML=hotelHero()+hotelDirectory()+hotelJourney()+archive
 bindFeature();localizeHotelChannels();hotelChannelObserver?.disconnect();hotelChannelObserver=new MutationObserver(localizeHotelChannels);hotelChannelObserver.observe($('#feature'),{childList:true,subtree:true});void refreshHotelFacts()
}
function openPropertyDetails(b,trigger){
 showRoomDetail(b,null,null,null,trigger,true,hotelGalleryPhotos(b[0]))
}
// Use the existing property details dialog on this page. The booking homepage's map card is not required here.
function mapPhoto(b){
 const cover=hotelGalleryPhotos(b[0])[0]
 return cover?'<div class="mapPhoto propertyPhotoStatic"><img src="'+escapeHotel(cover.src)+'" alt="'+escapeHotel(cover.caption)+'"><span>'+escapeHotel(cover.caption)+'</span></div>':''
}
function toggleHotelGallery(id,open){
 const button=document.querySelector('[data-expand-hotel="'+id+'"]'),extra=document.getElementById('hotel-extra-'+id)
 if(!button||!extra)return
 extra.hidden=!open;button.setAttribute('aria-expanded',String(open))
 button.textContent=(open?t('Thu nhỏ','Collapse','收起'):t('Mở rộng','Expand','展开'))+' · '+hotelGalleryPhotos(Number(id)).length+' '+t('ảnh','photos','张照片')+(open?' −':' ＋')
}
document.addEventListener('click',e=>{
 const expand=e.target.closest('[data-expand-hotel]')
 if(expand){toggleHotelGallery(expand.dataset.expandHotel,expand.getAttribute('aria-expanded')!=='true');return}
 const all=e.target.closest('[data-expand-all]')
 if(all){document.querySelectorAll('[data-expand-hotel]').forEach(b=>toggleHotelGallery(b.dataset.expandHotel,all.dataset.expandAll==='true'));return}
 const shot=e.target.closest('[data-hotel-photo]')
 if(shot){
  const id=Number(shot.dataset.hotelPhoto),photos=hotelGalleryPhotos(id),index=Number(shot.dataset.photoIndex)
  if(!photos[index])return
  photo(index,photos.map(p=>p.src),i=>'Hotel '+String(id).padStart(2,'0')+' · '+(i+1)+' / '+photos.length+' · '+photos[i].caption)
  dialog.addEventListener('close',()=>shot.focus({preventScroll:true}),{once:true})
 }
})
