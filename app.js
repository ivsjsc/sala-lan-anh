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
 const values=[hotel.value,fmt(start.value),fmt(end.value),counts()]
 all('.val').forEach((e,i)=>e.innerHTML=values[i]+icon(3))
}
for(const e of [start,end,hotel])e.onchange=fields
const pictures=['sala2.jpg','sala1.jpg','sala3.jpg','room0.jpg','room1.jpg','room2.jpg','sala6.jpg','sala0.jpg','sala4.jpg']
function caption(i){return t(['Sala Lan Anh Hotel 10','Mặt tiền khách sạn','Sala Lan Anh Hotel 16','Phòng nghỉ · Long Thành','Phòng giường đôi','Sảnh lễ tân · Long Thành','Không gian và tiện ích','Lễ trao giải năm 2025','Chứng nhận Top 10'],['Sala Lan Anh Hotel 10','Hotel exterior','Sala Lan Anh Hotel 16','Guest room · Long Thành','Double room','Reception · Long Thành','Spaces and facilities','2025 awards ceremony','Top 10 certificate'],['Sala Lan Anh Hotel 10','酒店外观','Sala Lan Anh Hotel 16','客房 · Long Thành','双人房','前台 · Long Thành','环境与设施','2025 年颁奖典礼','十强证书'])[i]}
const hero=$('.hero'), background=$('#heroFilm'), motion=$('#motion')
const portrait=matchMedia('(max-width: 760px) and (orientation: portrait)')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const network=navigator.connection
const limitMotion=()=>reduced.matches||network?.saveData||['slow-2g','2g','3g'].includes(network?.effectiveType)
let visible=false, ready=false, stopped=limitMotion(), failed=false

function motionLabel(){
 const label=stopped?t('Phát video nền','Play background video','播放背景视频'):t('Tạm dừng video nền','Pause background video','暂停背景视频')
 motion.title=label
 motion.setAttribute('aria-label',label)
 motion.classList.toggle('paused',stopped)
 motion.hidden=failed||slide!==0
}
function syncFilm(){
 motionLabel()
 if(failed||stopped||slide!==0||document.hidden||!visible||!ready||dialog.open){
  background.pause()
  return
 }
 if(!background.hasAttribute('src')){
  background.muted=true
  background.src=portrait.matches?'media/hero-mobile.mp4':'media/hero-wide.mp4'
 }
 if(background.paused)background.play().catch(err=>{
  if(err.name==='AbortError')return
  stopped=true
  motionLabel()
 })
}
background.addEventListener('playing',()=>background.classList.add('playing'))
background.addEventListener('error',()=>{
 failed=true
 background.classList.remove('playing')
 motionLabel()
})
motion.onclick=()=>{
 stopped=!stopped
 ready=true
 visible=true
 syncFilm()
}
new IntersectionObserver(([entry])=>{
 visible=entry.isIntersecting
 syncFilm()
}).observe(hero)
document.addEventListener('visibilitychange',syncFilm)
new MutationObserver(syncFilm).observe(dialog,{attributes:true,attributeFilter:['open']})
function motionPreference(){
 if(limitMotion()){stopped=true;syncFilm()}
}
reduced.addEventListener('change',motionPreference)
network?.addEventListener('change',motionPreference)
const poster=$('.hero picture img')
poster.decode().catch(()=>{}).then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
 ready=true
 syncFilm()
})))

function show(i){
 slide=i
 $('.credit').textContent=i?caption(i):''
 const alternate=$('#alternate')
 if(i){
  alternate.src=pictures[i]
  alternate.alt=caption(i)
 }
 alternate.hidden=!i
 hero.classList.toggle('alternate',!!i)
 syncFilm()
 all('.bars button').forEach((b,j)=>{b.classList.toggle('active',j===i);b.setAttribute('aria-pressed',j===i);b.setAttribute('aria-label',t('Ảnh ','Image ','图片 ')+(j+1))})
 $('#tag').textContent=i?t('Khép lại ngày dài trong không gian ấm cúng','A quiet retreat at the end of the day','结束忙碌的一天，享受温馨时光'):t('Một khoảng bình yên giữa lòng Đồng Nai','A peaceful escape in the heart of Đồng Nai','在同奈省中心，享一隅宁静')
}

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
function services(){
 const area=$('#services')
 const expanded=all('#services details').map(d=>d.open)
 area.innerHTML='<div><div class="kicker">Sala Lan Anh</div><h2>'+t('Dịch vụ & tiện ích','Services & amenities','服务与设施')+'</h2><p>'+t('Chọn dịch vụ bạn muốn hỏi cùng phòng nghỉ. Lễ tân sẽ xác nhận tình trạng phục vụ, thời gian và phụ phí tại chi nhánh bạn chọn.','Select services to include in your room enquiry. Ask reception to confirm availability, hours and any fees at your location.','请选择想随客房一同咨询的服务。前台将确认所选分店的服务供应情况、开放时间和附加费用。')+'</p><img loading="lazy" src="sala6.jpg" alt="'+caption(6)+'"></div><div>'+groups.map((g,k)=>'<details '+((expanded[k]??(k===0))?'open':'')+'><summary>'+t(g[0],g[1],g[4])+'</summary><div>'+t(g[2],g[3],g[5]).split('|').map((item,i)=>{const key=k+'-'+i;return '<label><input type="checkbox" value="'+key+'" '+(chosen.has(key)?'checked':'')+'>'+item+'</label>'}).join('')+'</div></details>').join('')+'<a class="cta" href="#book"></a><p class="sources">'+t('Danh mục tham khảo từ ','Reference listings from ','信息来源：')+'<a target="_blank" rel="noopener" href="https://www.agoda.com/en-nz/sala-lan-anh-long-thanh/hotel/long-thanh-vn.html">Agoda</a>, <a target="_blank" rel="noopener" href="https://vn.trip.com/hotels/dong-nai-hotel-detail-135524443/sala-lan-anh-hotel/">Trip.com</a>, <a target="_blank" rel="noopener" href="https://topbestviet.com/vi/luu-tru/sala-lan-anh-hotel/">TopBestViet</a>.</p></div>'
 const update=()=>$('#services .cta').textContent=t('Chọn ngày lưu trú','Select dates','选择入住日期')+(chosen.size?' · '+chosen.size+t(' mục đã chọn',' selected',' 项已选'):'')
 area.onchange=e=>{if(e.target.checked)chosen.add(e.target.value);else chosen.delete(e.target.value);update()}
 update()
}

const branch=()=>branches[hotel.selectedIndex]
function selectHotel(id){
 hotel.selectedIndex=branches.findIndex(b=>b[0]===id)
 fields()
}
function directory(){
 const previous=hotel.value
 hotel.innerHTML=regions.map((r,k)=>'<optgroup label="'+r+'">'+branches.filter(b=>b[1]===k).map(b=>'<option value="'+nameOf(b)+'">Hotel '+b[0]+' · '+b[2]+'</option>').join('')+'</optgroup>').join('')
 if(branches.some(b=>nameOf(b)===previous))hotel.value=previous
 $('#locations').innerHTML='<div class="kicker">Sala Lan Anh</div><h2>'+t('Hệ thống khách sạn','Hotel locations','酒店分店')+'</h2><p>'+t('Chọn tên khách sạn để đặt phòng hoặc mở bản đồ bằng biểu tượng vị trí. Hotel 6 và 8 dùng chung điểm bản đồ, vui lòng kiểm tra số căn với lễ tân.','Select a hotel to book or use the pin for directions. Hotels 6 and 8 share a map pin. Confirm the unit with reception.','点击酒店名称预订，或点击地图图标查看路线。6 号与 8 号酒店共用一个定位点，请向前台确认具体楼号。')+'</p><div class="branches">'+columns(false)+'</div>'
 all('[data-hotel]').forEach(a=>{
 a.onclick=()=>selectHotel(+a.dataset.hotel)
 a.nextElementSibling.setAttribute('aria-label','Google Maps · Hotel '+a.dataset.hotel)
 })
 $('#timeIn').textContent=t('Giờ đến dự kiến','Estimated arrival','预计到达时间')
 $('#timeOut').textContent=t('Giờ đi dự kiến','Estimated departure','预计离店时间')
}
function partners(){
 const [id,k,addr]=branch(), arrival=start.value, departure=end.value
 const query='Sala Lan Anh Hotel '+id+' '+addr+' '+regions[k]+' Đồng Nai'
 const url=(base,params)=>base+'?'+new URLSearchParams(params)
 const booking=url(id===11?'https://www.booking.com/hotel/vn/sala-lan-anh-dong-nai.html':'https://www.booking.com/searchresults.html',{...(id===11?{}:{ss:query}),checkin:arrival,checkout:departure,group_adults:guests,no_rooms:rooms,group_children:0})
 const agoda=url('https://www.agoda.com/vi-vn/sala-lan-anh-long-thanh/hotel/long-thanh-vn.html',{checkIn:arrival,checkOut:departure,los:(Date.parse(departure)-Date.parse(arrival))/86400000,adults:guests,rooms,children:0})
 const trip=url('https://vn.trip.com/hotels/dong-nai-hotel-detail-135524443/sala-lan-anh-hotel/',{checkIn:arrival,checkOut:departure,adult:guests,room:rooms})
 return '<div class="partner">'+(id===3?outgoing(agoda,'Agoda · Hotel 3','cta'):'')+outgoing(booking,id===11?'Booking.com · Hotel 11':t('Tìm trên Booking.com','Search Booking.com','在 Booking.com 搜索'),'cta')+(id===11?outgoing(trip,'Trip.com · Hotel 11','cta'):'')+'</div><p class="notice">'+t('Kiểm tra lại địa chỉ, ngày, phòng và số khách trên ứng dụng hoặc website đối tác. Tìm kiếm có thể trả về khách sạn khác. Số khách được tính là người lớn. Giờ dự kiến và dịch vụ cần báo riêng cho lễ tân.','Verify the address, dates, rooms and guests on the partner site or app. Search may show other properties. Guests are counted as adults. Confirm times and services separately with reception.','请在合作平台核对地址、日期、房间数和人数。搜索结果可能包含其他酒店。所有住客均按成人计算，请另向前台确认到离店时间及服务。')+'</p>'
}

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
 const filmLabel=t('Xem video giới thiệu','Watch introduction','观看介绍视频')+' · 0:34'
 all('.watch').forEach(el=>el.textContent=filmLabel)
 all('.intro .watch,.preview').forEach(el=>el.onclick=playIntro)
 directory()
 services()
 all('.controls button').forEach((b,i)=>{b.innerHTML=icon(i+4);b.setAttribute('aria-label',t(['Ảnh trước','Ảnh sau'],['Previous','Next'],['上一张','下一张'])[i]);b.onclick=()=>show(1-slide)})
 all('.bars button').forEach((b,i)=>b.onclick=()=>show(i))
 show(slide)
 all('.cap').forEach((e,i)=>{let name=t(['Chi nhánh','Nhận phòng','Trả phòng','Khách & phòng'],['Location','Check-in','Check-out','Guests & rooms'],['分店','入住日期','退房日期','人数与房间'])[i];e.innerHTML=icon([0,1,1,2][i])+name;if(i<3)e.parentElement.lastElementChild.setAttribute('aria-label',name)})
 fields()
 $('form .cta').innerHTML=icon(7)+t('Đặt phòng','Book now','立即预订')
 $('#stay div').innerHTML='<div class="kicker">Sala Lan Anh</div><h2>'+t('Kỳ nghỉ tại Đồng Nai','Your stay in Đồng Nai','入住同奈省')+'</h2><p>'+t('Bạn đến công tác ở Nhơn Trạch hay ghé Long Thành cùng gia đình? Chọn điểm dừng gần lịch trình của bạn, sau đó trao đổi với lễ tân về loại giường, giờ đến và những yêu cầu riêng.','Visiting Nhơn Trạch for work or Long Thành with family? Choose the location closest to your plans and discuss beds, arrival time and special requests with reception.','到 Nhơn Trạch 出差，或与家人游览 Long Thành？请选择靠近目的地的分店，并与前台确认床型、到店时间和特别需求。')+'</p><a href="#locations" class="link">'+t('Chọn chi nhánh','Choose a location','选择分店')+'</a>'
 $('#award').innerHTML='<div class="awards"><button><img loading="lazy" src="sala0.jpg" alt="'+caption(7)+'"></button><button><img loading="lazy" src="sala4.jpg" alt="'+caption(8)+'"></button></div><div><div class="kicker">Sala Lan Anh Hotel</div><h2>'+t('Top 10 Thương hiệu xuất sắc Châu Á 2025','Top 10 Asia Excellent Brand 2025','2025 年亚洲十大卓越品牌')+'</h2><button class="link">'+t('Xem chứng nhận','View certificate','查看证书')+'</button></div>'
 all('#award button').forEach((b,i)=>b.onclick=()=>photo(i?8:7,pictures,caption))
 $('#gallery').innerHTML='<h2>'+t('Thư viện ảnh','Gallery','相册')+'</h2><div class="gallery">'+pictures.slice(0,7).map((p,i)=>'<button><img loading="lazy" src="'+p+'" alt=""><small>'+caption(i)+'</small></button>').join('')+'</div><p class="sources">'+t('Ảnh phòng và sảnh từ ','Room and lobby photos from ','客房与大堂图片来自 ')+'<a href="https://www.agoda.com/vi-vn/sala-lan-anh-long-thanh/hotel/long-thanh-vn.html" target="_blank" rel="noopener">Agoda</a> · <a href="https://topbestviet.com/vi/luu-tru/sala-lan-anh-hotel/" target="_blank" rel="noopener">TopBestViet</a>. '+t('Tiện ích và cách bài trí có thể khác nhau giữa các chi nhánh.','Amenities and layouts vary by location.','各分店的设施和布局有所不同。')+'</p>'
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
 const summary='Sala Lan Anh · '+hotel.value+' · '+branch()[2]+'\n'+fmt(start.value)+' '+$('#eta').value+' – '+fmt(end.value)+' '+$('#etd').value+' · '+((Date.parse(end.value)-Date.parse(start.value))/86400000)+t(' đêm',' night(s)',' 晚')+'\n'+counts()+(chosen.size?'\n'+t('Vui lòng kiểm tra dịch vụ và phụ phí cho các mục sau. ','Please confirm availability and charges for the following. ','请确认以下服务是否提供及相关费用：')+selectedNames():'')
 const request=t('Xin chào, cho tôi hỏi phòng trống và tổng giá cho kỳ nghỉ sau được không?','Hello, could you confirm availability and the total price for this stay?','您好，请问以下日期有空房吗？住宿总价是多少？')+'\n'+summary
 openBox('<div class="kicker">Sala Lan Anh</div><h2>'+t('Chọn kênh đặt phòng','Choose a booking channel','选择预订渠道')+'</h2><p>'+summary.replaceAll('\n','<br>')+'</p>'+partners()+'<p>'+t('Vui lòng liên hệ lễ tân để kiểm tra phòng trống và giá. Phòng chưa được giữ.','Contact reception for rates and availability. No room has been reserved.','请联系前台确认房价及空房情况。目前尚未为您保留房间。')+'</p><a class="cta" href="tel:+84898682868">'+t('Gọi ','Call ','致电 ')+'0898 682 868</a><button class="link">'+t('Sao chép yêu cầu đặt phòng','Copy booking enquiry','复制询房信息')+'</button>'+social())
 const direct=document.createElement('div')
 $('.partner').before(direct)
 showDirectBooking(direct,branch()[0],{checkin:start.value,checkout:end.value,adults:guests,rooms})
 const email=document.createElement('a')
 email.className='link'
 email.textContent=t('Soạn email hỏi phòng','Draft email enquiry','撰写询房邮件')
 email.href=$('#contact a[href^="mailto:"]').href+'?subject='+encodeURIComponent(t('Hỏi phòng · ','Room enquiry · ','客房咨询 · ')+hotel.value)+'&body='+encodeURIComponent(request)
 $('#content button').after(email)
 $('#content button').onclick=async function(){try{await navigator.clipboard.writeText(request);this.textContent=t('Đã sao chép','Copied','已复制')}catch{let a=document.createElement('textarea');a.value=request;a.rows=6;a.style.width='100%';box.append(a);a.select()}}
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
