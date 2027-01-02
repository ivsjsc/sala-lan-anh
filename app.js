const hotel=$('#place'),start=$('#arrival'),end=$('#departure')
let slide=0,guests=2,rooms=1
const next=d=>new Date(Date.parse(d)+86400000).toISOString().slice(0,10)
start.min=start.value=new Date(Date.now()+25200000).toISOString().slice(0,10)
end.min=end.value=next(start.value)
const fmt=d=>d?d.split('-').reverse().join('/'):'—'
function counts(g=guests,r=rooms){return g+t(' khách, ',' guest'+(g>1?'s':'')+', ',' 位客人，')+r+t(' phòng',' room'+(r>1?'s':''),' 间房')}
function fields(){
 end.min=next(start.value||start.min)
 if(end.value<end.min)end.value=end.min
 chosenStay(branch())
 const busy=isRenovating(branch()[0]),submit=$('#book .cta')
 submit.disabled=busy
 submit.innerHTML=busy?renovationLabel(branch()[0]):icon(7)+t('Tìm phòng','Search rooms','搜索客房')
 if($('#services .cta'))updateServicesLink()
 $('#findStay').textContent=t('Địa chỉ & kênh liên hệ','Address & contact options','地址和联系方式')
 $('#findStay').onclick=()=>openFinder(branch())
 const values=[hotel.value,fmt(start.value),fmt(end.value),counts()]
 all('.val').forEach((e,i)=>e.innerHTML=escapeNameHtml(values[i])+icon(3))
}
for(const e of [start,end,hotel])e.onchange=fields
const pictures=['sala2.jpg','sala1.jpg','media/catalog-hotel-12-exterior.webp','room0.jpg','room1.jpg','room2.jpg','sala6.jpg','sala0.jpg','sala4.jpg']
function caption(i){return t(['Sala Lan Anh Hotel 10','Mặt tiền khách sạn','Sala Lan Anh Hotel 12','Phòng nghỉ · Long Thành','Phòng giường đôi','Sảnh lễ tân · Long Thành','Không gian và tiện ích','Lễ trao giải năm 2025','Chứng nhận Top 10'],['Sala Lan Anh Hotel 10','Hotel exterior','Sala Lan Anh Hotel 12','Guest room · Long Thành','Double room','Reception · Long Thành','Spaces and facilities','2025 awards ceremony','Top 10 certificate'],['Sala Lan Anh Hotel 10','酒店外观','Sala Lan Anh Hotel 12','客房 · Long Thành','双人房','前台 · Long Thành','环境与设施','2025 年颁奖典礼','十强证书'])[i]}
// The hero is curated separately from the broader reference gallery. Local, branded
// property photographs only; locations/room types are not implied by these examples.
const heroSlides=[
 {caption:['SaLa Lan Anh · Mặt tiền lúc chạng vạng','SaLa Lan Anh · Exterior at dusk','SaLa Lan Anh · 暮色外观']},
 {src:'media/hero-reception-warm.webp',caption:['Không gian lễ tân · Ảnh tham khảo','Reception · Reference photo','前台 · 参考照片'],position:'center 54%'},
 {src:'media/hero-hotel12-day.webp',caption:['SaLa Lan Anh Hotel 12 · Mặt tiền','SaLa Lan Anh Hotel 12 · Exterior','SaLa Lan Anh Hotel 12 · 外观'],position:'left center'},
 {src:'media/hotel-17.jpg',caption:['Phòng nghỉ · Ảnh tham khảo','Guest room · Reference photo','客房 · 参考照片'],position:'right center'}
]
const heroCaption=i=>t(...heroSlides[i].caption)
const hero=$('.hero'), media=$('.heroMedia'), motion=$('#motion')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const network=navigator.connection
const limitMotion=()=>reduced.matches||network?.saveData
const carouselDelay=6000, fadeDuration=700
let visible=false, stopped=Boolean(limitMotion()), hovering=false, timer=0, fadeTimer=0, requestVersion=0, pending=false
const frames=[$('.heroMedia picture')]
const imageFor=i=>i?frames[i]:frames[0].querySelector('img')
const canAuto=()=>!stopped&&!limitMotion()&&visible&&!hovering&&!document.hidden&&!dialog.open&&!media.matches(':focus-within')
function motionLabel(){
 const paused=stopped||limitMotion()
 const label=paused?t('Phát trình chiếu ảnh','Play photo slideshow','播放照片轮播'):t('Tạm dừng trình chiếu ảnh','Pause photo slideshow','暂停照片轮播')
 motion.title=label
 motion.setAttribute('aria-label',label)
 motion.classList.toggle('paused',paused)
 motion.disabled=Boolean(limitMotion())
 hero.classList.toggle('motionLimited',Boolean(limitMotion()))
}
function schedule(){
 clearTimeout(timer)
 motionLabel()
 if(canAuto()&&!pending)timer=setTimeout(()=>show(slide+1,false),carouselDelay)
}
function updateLabels(manual=false){
 $('.credit').setAttribute('aria-live',manual?'polite':'off')
 $('.credit').textContent=heroCaption(slide)
 for(let j=0;j<frames.length;j++)if(frames[j]){
  imageFor(j).alt=heroCaption(j)
  if(j===slide)frames[j].removeAttribute('aria-hidden')
  else frames[j].setAttribute('aria-hidden','true')
 }
 all('.bars button').forEach((b,j)=>{
  b.classList.toggle('active',j===slide)
  b.setAttribute('aria-pressed',j===slide)
  b.setAttribute('aria-label',t('Ảnh ','Image ','图片 ')+(j+1)+': '+heroCaption(j))
 })
 $('#heroHeadline').textContent=t('Điểm dừng chân tại Đồng Nai','Your place to stay in Đồng Nai','同奈省的理想住宿之选')
 $('#tag').textContent=t('Chỗ nghỉ thuận tiện cho chuyến công tác tại khu vực sân bay quốc tế Long Thành và các khu công nghiệp Long Thành, Nhơn Trạch.','A convenient base for business trips and longer stays in Long Thanh and Nhon Trach, around Long Thanh International Airport and nearby industrial parks.','为隆城、仁泽、隆城国际机场及周边工业园区的商务出行与长住提供便利住宿。')
 motionLabel()
}
async function show(i,manual=true){
 i=(i+heroSlides.length)%heroSlides.length
 clearTimeout(timer)
 const token=++requestVersion
 if(i===slide){pending=false;updateLabels(manual);schedule();return}
 pending=true
 const data=heroSlides[i]
 if(!frames[i]){
  const img=document.createElement('img')
  img.className='heroFrame'
  img.alt=heroCaption(i)
  img.setAttribute('aria-hidden','true')
  img.decoding='async'
  img.fetchPriority='low'
  img.style.objectPosition=data.position||'center'
  img.src=data.src
  if(data.srcset)img.srcset=data.srcset
  if(data.sizes)img.sizes=data.sizes
  frames[i]=img
  media.insertBefore(img,$('.heroMedia .shade'))
 }
 try{await imageFor(i).decode()}catch{
  if(token===requestVersion){pending=false;schedule()}
  return
 }
 if(token!==requestVersion)return
 if(!manual&&!canAuto()){pending=false;schedule();return}
 clearTimeout(fadeTimer)
 const prev=frames[slide], next=frames[i]
 for(const frame of frames)if(frame)frame.classList.remove('heroOutgoing','heroCurrent','heroEntering')
 prev.classList.add('heroOutgoing')
 next.classList.add('heroEntering')
 // Keep the existing image fully visible behind the decoded incoming image.
 // Commit a distinct start frame so opacity animates only when motion is allowed.
 void next.offsetWidth
 next.classList.add('heroCurrent')
 slide=i
 updateLabels(manual)
 pending=false
 const finish=()=>{prev.classList.remove('heroOutgoing');next.classList.remove('heroEntering')}
 if(limitMotion())finish();else fadeTimer=setTimeout(finish,fadeDuration+40)
 schedule()
}
motion.onclick=()=>{stopped=!stopped;schedule()}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(media)
document.addEventListener('visibilitychange',schedule)
new MutationObserver(schedule).observe(dialog,{attributes:true,attributeFilter:['open']})
function motionPreference(){if(limitMotion())stopped=true;schedule()}
reduced.addEventListener('change',motionPreference)
network?.addEventListener('change',motionPreference)
media.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovering=true;schedule()}})
media.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hovering=false;schedule()}})
media.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))stopped=true;schedule()})
media.addEventListener('focusout',()=>queueMicrotask(schedule))
media.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault()
  show(slide+(e.key==='ArrowRight'?1:-1))
 }
})
let gesture=null
media.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch'||e.target.closest('button'))return
 gesture={id:e.pointerId,x:e.clientX,y:e.clientY}
})
media.addEventListener('pointerup',e=>{
 if(gesture?.id!==e.pointerId)return
 const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y
 gesture=null
 if(Math.abs(dx)>46&&Math.abs(dx)>Math.abs(dy)*1.4)show(slide+(dx<0?1:-1))
})
media.addEventListener('pointercancel',()=>{gesture=null})

const groups=[
 ['Phòng nghỉ & tiện nghi','Rooms & amenities','Phòng gia đình|Phòng không hút thuốc|Phòng cách âm|Phòng dành cho khách dễ dị ứng|Điều hòa|Wi-Fi|Thang máy|Bếp chung|Máy pha trà và cà phê','Family rooms|Non-smoking rooms|Soundproof rooms|Allergy-friendly rooms|Air conditioning|Wi-Fi|Lift|Shared kitchen|Tea and coffee maker','客房与设施','家庭房|无烟房|隔音房|防过敏客房|空调|Wi-Fi|电梯|共用厨房|茶具与咖啡机'],
 ['Ăn uống','Dining','Nhà hàng|Cà phê|Quầy bar và đồ ăn nhẹ|Bữa sáng tại phòng|Phục vụ tại phòng|Bữa ăn và buffet cho trẻ em|Bữa trưa đóng hộp|Trái cây|Rượu vang và champagne|Giao thực phẩm','Restaurant|Café|Bar and snacks|In-room breakfast|Room service|Children’s meals and buffet|Packed lunch|Fruit|Wine and champagne|Grocery delivery','餐饮','餐厅|咖啡厅|酒吧与小吃|房内早餐|客房送餐|儿童餐及自助餐|打包午餐|水果|葡萄酒与香槟|杂货配送'],
 ['Thư giãn & vận động','Wellness & fitness','Hồ bơi|Phòng tập gym|Xông hơi|Bể sục|Spa và massage|Ghế massage|Làm tóc và chăm sóc sắc đẹp|Tủ đồ phòng tập|Khu tắm ngoài trời','Pool|Gym|Sauna|Hot tub|Spa and massage|Massage chair|Hair and beauty services|Gym lockers|Open-air bath','休闲与健身','游泳池|健身房|桑拿|热水按摩池|水疗与按摩|按摩椅|美发与美容|健身房储物柜|露天浴池'],
 ['Đưa đón & đỗ xe','Transport & parking','Đón tại sân bay|Đưa ra sân bay|Xe đưa đón theo yêu cầu|Thuê ô tô|Bãi đỗ xe và nhà xe','Airport pickup|Airport drop-off|Shuttle service|Car hire|Parking and garage','接送与停车','接机|送机|接驳车|租车|停车场与车库'],
 ['Giải trí & khám phá','Leisure & activities','Bida|Karaoke|Giải trí buổi tối|Tour đi bộ|Đi bộ đường dài ngoài khuôn viên','Billiards|Karaoke|Evening entertainment|Walking tours|Off-site hiking','娱乐与探索','台球|卡拉OK|晚间娱乐|步行导览|场外徒步'],
 ['Lễ tân & hỗ trợ khách','Reception & guest support','Lễ tân 24 giờ|Nhận và trả phòng nhanh|Nhận và trả phòng riêng|Giữ hành lý|Tủ khóa|Hỗ trợ đặc biệt từ lễ tân|Đổi ngoại tệ|Xuất hóa đơn|Cửa chắn an toàn cho trẻ nhỏ','24-hour reception|Express check-in and check-out|Private check-in and check-out|Luggage storage|Lockers|Concierge|Currency exchange|Invoices|Child safety gates','前台与宾客服务','24小时前台|快速入住与退房|私人入住与退房|行李寄存|储物柜|礼宾服务|货币兑换|发票|儿童安全门'],
 ['Buồng phòng & công tác','Housekeeping & business','Dọn phòng hằng ngày|Giặt quần áo|Là ủi|Giặt khô|Sấy quần áo|Fax và photocopy','Daily housekeeping|Laundry|Ironing|Dry cleaning|Clothes drying|Fax and photocopy','客房清洁与商务','每日清洁|洗衣|熨衣|干洗|衣物烘干|传真与复印']
]
const chosen=new Set()
function selectedNames(){return [...chosen].map(key=>{let [g,i]=key.split('-');return t(groups[g][2],groups[g][3],groups[g][5]).split('|')[i]}).join(', ')}
function updateServicesLink(){
 const link=$('#services .cta'),busy=isRenovating(branch()[0])
 const hotel16=branch()[0]===16
 const notice=$('#hotel16ServiceNote'),reference=$('#services img[data-general-reference]')
 if(notice){notice.hidden=!hotel16;notice.textContent=hotel16?hotel16NoStoreNote()+' '+t('Danh sách bên cạnh chỉ dùng để hỏi lễ tân, không xác nhận các tiện ích tại Hotel 16.','The list is for enquiries only; it does not confirm amenities at Hotel 16.','此列表仅供向前台咨询，不代表16号酒店已提供这些设施。'):''}
 if(reference)reference.hidden=hotel16
 link.href=busy?'#locations':'#book'
 link.textContent=busy?t('Chọn chi nhánh khác','Choose another location','选择其他分店'):t('Chọn ngày lưu trú','Select dates','选择入住日期')+(chosen.size?' · '+chosen.size+t(' mục đã chọn',' selected',' 项已选'):'')
}
function services(){
 const area=$('#services')
 const expanded=all('#services details').map(d=>d.open)
 area.innerHTML='<div><div class="kicker">Sala Lan Anh</div><h2>'+t('Dịch vụ & tiện ích','Services & amenities','服务与设施')+'</h2><p>'+t('Chọn dịch vụ bạn muốn hỏi cùng phòng nghỉ. Lễ tân sẽ xác nhận tình trạng phục vụ, thời gian và phụ phí tại chi nhánh bạn chọn.','Select services to include in your room enquiry. Ask reception to confirm availability, hours and any fees at your location.','请选择想随客房一同咨询的服务。前台将确认所选分店的服务供应情况、开放时间和附加费用。')+'</p><p id="hotel16ServiceNote" class="notice" hidden></p><img data-general-reference loading="lazy" src="sala6.jpg" alt="'+caption(6)+'"></div><div>'+groups.map((g,k)=>'<details '+((expanded[k]??(k===0))?'open':'')+'><summary>'+t(g[0],g[1],g[4])+'</summary><div>'+t(g[2],g[3],g[5]).split('|').map((item,i)=>{const key=k+'-'+i;return '<label><input type="checkbox" value="'+key+'" '+(chosen.has(key)?'checked':'')+'>'+item+'</label>'}).join('')+'</div></details>').join('')+'<a class="cta" href="#book"></a><p class="sources">'+t('Danh mục tham khảo từ ','Reference listings from ','信息来源：')+'<a target="_blank" rel="noopener" href="https://www.agoda.com/en-nz/sala-lan-anh-long-thanh/hotel/long-thanh-vn.html">Agoda</a>, '+(isRenovating(11)?'<span>Trip.com</span>':'<a target="_blank" rel="noopener" href="https://vn.trip.com/hotels/dong-nai-hotel-detail-135524443/sala-lan-anh-hotel/">Trip.com</a>')+', <a target="_blank" rel="noopener" href="https://topbestviet.com/vi/luu-tru/sala-lan-anh-hotel/">TopBestViet</a>.</p></div>'
 area.onchange=e=>{if(e.target.checked)chosen.add(e.target.value);else chosen.delete(e.target.value);updateServicesLink()}
 updateServicesLink()
}

const branch=()=>branches[hotel.selectedIndex]
function selectHotel(id){
 const index=branches.findIndex(b=>b[0]===id)
 if(index<0)return
 hotel.selectedIndex=index
 $('#areaDirectory')?.refresh()
 fields()
}
// A catalogue photograph is not proof of a room type or a property's exact entrance.
function branchVisual(b){
 const id=b[0], cover=reviewedBranchCover(id), own=branchPhotos(id)[0]
 if(cover)return [cover.src,cover.caption]
 if(id===16)return [null,t('Chưa có ảnh xác minh','No verified photo','暂无核实照片')]
 if(id===10)return ['sala2.jpg','Hotel '+id]
 if(own)return [own.src,t('Ảnh danh mục','Catalogue photo','目录图片')+' · Hotel '+id]
 const shared=roomListings.find(r=>r.site===id)
 if(shared)return ['media/'+shared.slug+'.jpg',t('Ảnh hạng phòng dùng chung','Shared room illustration','共用房型示意图')]
 return [({3:'room0.jpg',11:'room1.jpg',18:'room2.jpg'})[id]||'sala6.jpg',t('Ảnh minh họa SaLa','SaLa illustration','SaLa 示意图')]
}
const propertyEscape=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
function mapPhoto(b,interactive=true){
 const [src,label]=branchVisual(b)
 const action=t('Xem thông tin chi nhánh','View property details','查看分店详情')
 const placeholder=src?'':' propertyPhotoUnavailable'
 const inside=(src?'<img loading="lazy" src="'+src+'" alt="">':'')+'<span>'+propertyEscape(label)+'</span>'+(interactive?'<b>'+action+' →</b>':'')
 if(!interactive)return '<div class="mapPhoto propertyPhotoStatic'+placeholder+'">'+inside+'</div>'
 return '<button type="button" class="mapPhoto propertyPhoto'+placeholder+'" data-property-detail="'+b[0]+'" aria-haspopup="dialog" aria-label="'+action+' · '+escapeNameHtml(nameOf(b))+(src?'':' · '+propertyEscape(label))+'">'+inside+'</button>'
}
function openPropertyDetails(b,trigger){
 if(dialog.open&&dialog.classList.contains('stay-results')&&box.querySelector('.propertyDetailsButton')&&Number(box.querySelector('.bookingChannels')?.dataset.hotel)===b[0]){
  // The booking header uses exactly the same detail view and stay as the text action.
  showRoomDetail(b,{checkin:start.value,checkout:end.value,adults:guests,rooms},null,null,trigger)
  return
 }
 showRoomDetail(b,null,null,null,trigger,true)
}

function branchHint(b){
 const id=b[0]
 if(id===3)return t('Địa chỉ: Nguyễn Hữu Cảnh, Long Thành. Ghim và lối vào chưa xác minh; hãy hỏi lễ tân.','Address: Nguyễn Hữu Cảnh, Long Thành. Map pin and entrance are unverified; ask reception.','地址：Nguyễn Hữu Cảnh, Long Thành。定位点及入口尚未核实，请向前台确认。')
 if(id===16)return hotel16NoStoreNote()+' '+t('Hỏi lễ tân về hạng phòng và tiện nghi được xác nhận.','Ask reception to confirm room types and amenities.','请向前台确认房型和设施。')
 if(id===6||id===8)return t('Hotel 6 và 8 chung ghim. Xác nhận số căn trước khi đến.','Shared pin for Hotels 6 and 8. Confirm the unit first.','6 与 8 号店共用定位点，请确认楼号。')
 const listings=roomListings.filter(r=>r.site===id)
 if(listings.length)return t('Trong danh mục · ','Listed rooms · ','目录房型 · ')+listings.map(r=>products[r.slug].name.split(' (')[0].replace(' STC 10','')).join(' · ')
 return id===18?t('Khu STC · Đối chiếu số căn 8.5.','STC · Look for unit 8.5.','STC · 请核对 8.5 号。'):t('Tiến Lộc Nhơn Trạch · Đối chiếu số 366 khi đặt xe.','Tiến Lộc Nhơn Trạch · Use No. 366 for pickup.','Tiến Lộc Nhơn Trạch · 约车时请确认 366 号。')
}
function chosenStay(b){
 $('#pickHotel').setAttribute('aria-label',t('Chọn khu vực và chi nhánh','Select area and hotel','选择区域和分店')+' · '+nameOf(b))
 $('#chosenStay').classList.toggle('propertyRenovating',isRenovating(b[0]))
 $('#chosenStay').innerHTML=mapPhoto(b)+'<div><strong>'+propertyNameMarkup(b)+'</strong><small>'+b[2]+'</small>'+branchStatusBadge(b[0])+'<small>'+ (isRenovating(b[0])?renovationNote(b[0]):branchHint(b))+'</small></div>'
}
function branchBrowser(root,picking){
 let area=picking?branch()[1]:-1
 const labels=[t('Tất cả','All','全部'),...regions]
 const title=t('Chọn khu vực','Choose an area','选择区域')
 const search=t('Tìm theo tên, số hoặc đường','Search by hotel or street','按酒店或街道搜索')
 root.innerHTML='<div class="areaBar"><div role="group" aria-label="'+title+'">'+labels.map((r,i)=>'<button type="button" data-region="'+(i-1)+'">'+r+' <small>'+branches.filter(b=>!i||b[1]===i-1).length+'</small></button>').join('')+'</div><input type="search" aria-label="'+search+'" placeholder="'+search+'"></div><div class="areaCards"></div>'
 const input=root.querySelector('input'),cards=root.querySelector('.areaCards')
 const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d').replace(/\b0+(?=\d)/g,'').trim()
 function update(){
  root.querySelectorAll('[data-region]').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.region)===area))
  const words=clean(input.value).split(/\s+/)
  const number=clean(input.value).match(/^(?:hotel\s*)?(\d+)$/)
  const rows=branches.filter(b=>(area<0||area===b[1])&&(number&&branches.some(item=>String(item[0])===number[1])?String(b[0])===number[1]:words.every(word=>/^\d+$/.test(word)?String(b[0])===word||clean(b[2]).split(/\D+/).includes(word):clean(destination(b)+' '+nameOf(b)).includes(word))))
  cards.innerHTML=rows.map(b=>{
   const current=b===branch(),busy=isRenovating(b[0])
   const label=busy?renovationLabel(b[0]):current?t('Đã chọn','Selected','已选'):t('Chọn chi nhánh','Select hotel','选择分店')
   return '<article class="areaCard'+branchStatusClass(b[0])+'" data-property-id="'+b[0]+'">'+mapPhoto(b)+'<div><small>'+regions[b[1]]+'</small><h3>'+propertyNameMarkup(b)+'</h3><p>'+b[2]+'</p>'+branchStatusBadge(b[0])+amenitySummaryMarkup(b)+'<small>'+branchHint(b)+'</small><div class="areaActions"><button type="button" data-pick="'+b[0]+'" aria-label="'+label+' · '+escapeNameHtml(branchTitle(b))+'" aria-pressed="'+current+'" '+(busy?'disabled':'')+'>'+(!busy&&current?'✓ ':'')+label+'</button>'+(!picking||busy?findButton(b):'')+'</div></div></article>'
  }).join('')||'<p role="status">'+t('Không tìm thấy chi nhánh.','No hotels found.','未找到分店。')+' <button type="button" class="link" data-reset>'+t('Xem tất cả','Show all','查看全部')+'</button></p>'
  void refreshSharedAmenities()
 }
 input.oninput=()=>{area=-1;update()}
 root.onclick=e=>{
  const btn=e.target.closest('button')
  if(!btn)return
  if(btn.hasAttribute('data-region')||btn.hasAttribute('data-reset')){
   area=Number(btn.dataset.region??-1);input.value='';update()
   root.querySelector('[data-region="'+area+'"]').focus({preventScroll:true})
  }
  if(btn.dataset.pick){
   if(isRenovating(btn.dataset.pick))return
   if(picking)dialog.close()
   selectHotel(Number(btn.dataset.pick))
   $('#pickHotel').focus({preventScroll:true})
   if(!picking)$('#book').scrollIntoView({block:'center'})
  }
 }
 root.refresh=update
 update()
}
function chooseArea(){
 openBox('<div class="kicker">Sala Lan Anh</div><h2 id="chooseTitle">'+t('Chọn khu vực','Choose an area','选择区域')+'</h2><div class="areaPicker"></div>','areaDialog')
 dialog.setAttribute('aria-labelledby','chooseTitle')
 dialog.addEventListener('close',()=>dialog.removeAttribute('aria-labelledby'),{once:true})
 branchBrowser($('.areaPicker'),true)
 dialog.scrollTop=0
}
function directory(){
 const previous=hotel.selectedIndex
 hotel.innerHTML=regions.map((r,k)=>'<optgroup label="'+r+'">'+branches.filter(b=>b[1]===k).map(b=>'<option value="'+escapeNameHtml(nameOf(b))+'" '+(isRenovating(b[0])?'disabled':'')+'>'+escapeNameHtml(branchTitle(b))+' · '+b[2]+(isRenovating(b[0])?' · '+renovationLabel(b[0]):'')+'</option>').join('')+'</optgroup>').join('')
 if(previous>=0&&previous<branches.length)hotel.selectedIndex=previous
 $('#locations').innerHTML='<div class="kicker">Sala Lan Anh</div><h2>'+t('Hệ thống khách sạn','Hotel locations','酒店分店')+'</h2><div id="areaDirectory"></div>'
 branchBrowser($('#areaDirectory'),false)
 $('#pickHotel').onclick=chooseArea
 all('#contact .branchRow a[data-hotel]').forEach(a=>{
 a.onclick=()=>selectHotel(+a.dataset.hotel)
 a.nextElementSibling.setAttribute('aria-label','Google Maps · Hotel '+a.dataset.hotel)
 })
 $('#timeIn').textContent=t('Giờ đến dự kiến','Estimated arrival','预计到达时间')
 $('#timeOut').textContent=t('Giờ đi dự kiến','Estimated departure','预计离店时间')
}
function refreshHomePropertyNames(){
 for(const [i,b] of branches.entries()){
  const option=hotel.options[i];if(!option)continue
  option.value=nameOf(b)
  option.textContent=branchTitle(b)+' · '+b[2]+(isRenovating(b[0])?' · '+renovationLabel(b[0]):'')
 }
 $('#areaDirectory')?.refresh()
 if($('.areaPicker'))$('.areaPicker').refresh()
 fields()
}
function partners(){return bookingChannels(branch())}

function playIntro(){
 const title=t('Giới thiệu Sala Lan Anh','Introducing Sala Lan Anh','Sala Lan Anh 酒店介绍')
 openBox('<h2>'+title+'</h2><video controls playsinline preload="none" poster="media/sala-intro.jpg" src="media/sala-intro.mp4"></video><a download href="media/sala-intro.mp4">'+t('Tải video','Download video','下载视频')+'</a>','introFilm')
 const video=box.querySelector('video')
 video.setAttribute('aria-label',title)
 dialog.addEventListener('close',()=>{
  video.pause()
  video.removeAttribute('src')
  video.load()
  video.remove()
 },{once:true})
 video.play().catch(()=>{ /* Native controls remain available. */ })
}
function render(){
 $('#resortPreview').innerHTML=upcomingResorts()
 $('.heroPrimary').innerHTML=t('Chọn chi nhánh','Choose a location','选择分店')+' <span aria-hidden="true">→</span>'
 $('.heroContact').textContent=t('Liên hệ lễ tân','Contact reception','联系前台')
 $('.hero .kicker').textContent=t('LONG THÀNH · NHƠN TRẠCH','LONG THÀNH · NHƠN TRẠCH','隆城 · 仁泽')
 const filmLabel=t('Xem video giới thiệu','Watch introduction','观看介绍视频')+' · 0:34'
 all('.watch').forEach(el=>el.textContent=filmLabel)
 all('.intro .watch,.preview').forEach(el=>el.onclick=playIntro)
 directory()
 services()
 all('.controls button').forEach((b,i)=>{b.innerHTML=icon(i+4);b.setAttribute('aria-label',t(['Ảnh trước','Ảnh sau'],['Previous','Next'],['上一张','下一张'])[i]);b.onclick=()=>show(slide+(i?1:-1))})
 all('.bars button').forEach((b,i)=>b.onclick=()=>show(i))
 updateLabels()
 schedule()
 all('.cap').forEach((e,i)=>{let name=t(['Chi nhánh','Nhận phòng','Trả phòng','Khách & phòng'],['Location','Check-in','Check-out','Guests & rooms'],['分店','入住日期','退房日期','人数与房间'])[i];e.innerHTML=icon([0,1,1,2][i])+name;if(i<3)e.parentElement.lastElementChild.setAttribute('aria-label',name)})
 fields()
 $('#stay div').innerHTML='<div class="kicker">Sala Lan Anh</div><h2>'+t('Kỳ nghỉ tại Đồng Nai','Your stay in Đồng Nai','入住同奈省')+'</h2><p>'+t('Bạn đến công tác ở Nhơn Trạch hay ghé Long Thành cùng gia đình? Chọn điểm dừng gần lịch trình của bạn, sau đó trao đổi với lễ tân về loại giường, giờ đến và những yêu cầu riêng.','Visiting Nhơn Trạch for work or Long Thành with family? Choose the location closest to your plans and discuss beds, arrival time and special requests with reception.','到 Nhơn Trạch 出差，或与家人游览 Long Thành？请选择靠近目的地的分店，并与前台确认床型、到店时间和特别需求。')+'</p><a href="#locations" class="link">'+t('Chọn chi nhánh','Choose a location','选择分店')+'</a>'
 $('#award').innerHTML='<div class="awards"><button><img loading="lazy" src="sala0.jpg" alt="'+caption(7)+'"></button><button><img loading="lazy" src="sala4.jpg" alt="'+caption(8)+'"></button></div><div><div class="kicker">Sala Lan Anh Hotel</div><h2>'+t('Top 10 Thương hiệu xuất sắc Châu Á 2025','Top 10 Asia Excellent Brand 2025','2025 年亚洲十大卓越品牌')+'</h2><button class="link">'+t('Xem chứng nhận','View certificate','查看证书')+'</button></div>'
 all('#award button').forEach((b,i)=>b.onclick=()=>photo(i?8:7,pictures,caption))
 $('#gallery').innerHTML='<h2>'+t('Thư viện ảnh','Gallery','相册')+'</h2><div class="gallery">'+pictures.slice(0,7).map((p,i)=>'<button><img loading="lazy" src="'+p+'" alt="'+caption(i)+'"><small>'+caption(i)+'</small></button>').join('')+'</div><p class="sources">'+t('Ảnh phòng và sảnh từ ','Room and lobby photos from ','客房与大堂图片来自 ')+'<a href="https://www.agoda.com/vi-vn/sala-lan-anh-long-thanh/hotel/long-thanh-vn.html" target="_blank" rel="noopener">Agoda</a> · <a href="https://topbestviet.com/vi/luu-tru/sala-lan-anh-hotel/" target="_blank" rel="noopener">TopBestViet</a>. '+t('Tiện ích và cách bài trí có thể khác nhau giữa các chi nhánh.','Amenities and layouts vary by location.','各分店的设施和布局有所不同。')+'</p>'
 all('.gallery button').forEach((b,i)=>b.onclick=()=>photo(i,pictures,caption))
}
$('.field').onclick=()=>{
 let nums=[guests,rooms]
 function draw(){
 openBox('<h2>'+t('Khách & phòng','Guests & rooms','人数与房间')+'</h2>'+nums.map((n,i)=>'<div class="line">'+t(['Số khách','Số phòng'],['Guests','Rooms'],['人数','房间数'])[i]+'<div><button>−</button>'+n+'<button>+</button></div></div>').join('')+'<button class="cta">'+t('Áp dụng','Apply','确定')+'</button>')
 all('.line button').forEach((b,i)=>b.onclick=()=>{let k=i>>1;nums[k]=Math.max(1,nums[k]+(i%2?1:-1));nums[1]=Math.min(...nums);draw()})
 $('#content .cta').onclick=()=>{[guests,rooms]=nums;fields();dialog.close()}
 }draw()
}
$('#book').onsubmit=e=>{
 e.preventDefault()
 if(isRenovating(branch()[0])){openFinder(branch());return}
 const summary='Sala Lan Anh · '+hotel.value+' · '+branch()[2]+'\n'+fmt(start.value)+' '+$('#eta').value+' – '+fmt(end.value)+' '+$('#etd').value+' · '+((Date.parse(end.value)-Date.parse(start.value))/86400000)+t(' đêm',' night(s)',' 晚')+'\n'+counts()+(chosen.size?'\n'+t('Vui lòng kiểm tra dịch vụ và phụ phí cho các mục sau. ','Please confirm availability and charges for the following. ','请确认以下服务是否提供及相关费用：')+selectedNames():'')
 const request=t('Xin chào, cho tôi hỏi phòng trống và tổng giá cho kỳ nghỉ sau được không?','Hello, could you confirm availability and the total price for this stay?','您好，请问以下日期有空房吗？住宿总价是多少？')+'\n'+summary
 openBox('<div class="kicker">Sala Lan Anh</div><h2>'+t('Chọn kênh đặt phòng','Choose a booking channel','选择预订渠道')+'</h2><p>'+escapeNameHtml(summary).replaceAll('\n','<br>')+'</p>'+partners()+'<p>'+t('Vui lòng liên hệ lễ tân để kiểm tra phòng trống và giá. Phòng chưa được giữ.','Contact reception for rates and availability. No room has been reserved.','请联系前台确认房价及空房情况。目前尚未为您保留房间。')+'</p><button class="link">'+t('Sao chép yêu cầu đặt phòng','Copy booking enquiry','复制询房信息')+'</button>'+social())
 dialog.className='stay-results'
 box.querySelector('h2').insertAdjacentHTML('afterend',mapPhoto(branch()))
 const direct=document.createElement('div')
 $('.bookingChannels').before(direct)
 const inventory=document.createElement('div')
 direct.append(inventory)
 showDirectBooking(inventory,branch()[0],{checkin:start.value,checkout:end.value,adults:guests,rooms})
 const email=document.createElement('a')
 email.className='link'
 email.textContent=t('Soạn email hỏi phòng','Draft email enquiry','撰写询房邮件')
 email.href=$('#contact a[href^="mailto:"]').href+'?subject='+encodeURIComponent(t('Hỏi phòng · ','Room enquiry · ','客房咨询 · ')+hotel.value)+'&body='+encodeURIComponent(request)
 $('#content button.link').after(email)
 $('#content button.link').onclick=async function(){try{await navigator.clipboard.writeText(request);this.textContent=t('Đã sao chép','Copied','已复制')}catch{let a=document.createElement('textarea');a.value=request;a.rows=6;a.style.width='100%';box.append(a);a.select()}}
}

function followLegacyLink(){
 const key=location.hash.slice(1)
 if(sections.includes(key))location.replace(pageUrl(key))
}
window.addEventListener('hashchange',followLegacyLink)
followLegacyLink()
renderSite()
const requestedHotel=Number(params.get('hotel'))
if(branches.some(b=>b[0]===requestedHotel))selectHotel(requestedHotel)
// Static first paint; only refresh data-bearing cards, not the user's open dialog.
loadPublishedPropertyCatalog().then(ok=>{
 if(!ok)return
 const refresh=()=>{$('#areaDirectory')?.refresh();chosenStay(branch())}
 if(dialog.open)dialog.addEventListener('close',refresh,{once:true})
 else refresh()
})
