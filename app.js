const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],dialog=$('dialog'),box=$('#content'),hotel=$('#place'),start=$('#arrival'),end=$('#departure'),header=$('header')
let english=false,slide=0,guests=2,rooms=1
const t=(vi,en)=>english?en:vi
const paths=['M20 10Q20 16 12 22Q4 16 4 10A8 8 0 1 1 20 10M15 10A3 3 0 1 1 9 10A3 3 0 1 1 15 10','M4 5H20V21H4ZM8 3V7M16 3V7M4 10H20M8 14H10M14 14H16M8 17H10','M16 8A4 4 0 1 1 8 8A4 4 0 1 1 16 8M4 21V19Q4 14 12 14T20 19V21','M6 9L12 15L18 9','M15 5L8 12L15 19','M9 5L16 12L9 19','M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M2 12H22M12 2Q3 12 12 22Q21 12 12 2','M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L21 21']
const icon=i=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[i]+'"/></svg>'
const next=d=>new Date(Date.parse(d)+86400000).toISOString().slice(0,10)
start.min=start.value=new Date(Date.now()+25200000).toISOString().slice(0,10)
end.min=end.value=next(start.value)
const fmt=d=>d?d.split('-').reverse().join('/'):'—'
function counts(g=guests,r=rooms){return g+t(' khách, ',' guest'+(g>1?'s':'')+', ')+r+t(' phòng',' room'+(r>1?'s':''))}
function fields(){
 end.min=next(start.value||start.min)
 if(end.value<end.min)end.value=end.min
 const values=[hotel.value,fmt(start.value),fmt(end.value),counts()]
 all('.val').forEach((e,i)=>e.innerHTML=values[i]+icon(3))
}
for(const e of [start,end,hotel])e.onchange=fields
const pictures=['sala2.jpg','sala1.jpg','sala3.jpg','room0.jpg','room1.jpg','room2.jpg','sala6.jpg','sala0.jpg','sala4.jpg']
function caption(i){return t(['Sala Lan Anh Hotel 10','Mặt tiền khách sạn','Sala Lan Anh Hotel 16','Phòng nghỉ · Long Thành','Phòng giường đôi','Sảnh lễ tân · Long Thành','Không gian và tiện ích','Lễ trao giải năm 2025','Chứng nhận Top 10'],['Sala Lan Anh Hotel 10','Hotel exterior','Sala Lan Anh Hotel 16','Guest room · Long Thành','Double room','Reception · Long Thành','Spaces and facilities','2025 awards ceremony','Top 10 certificate'])[i]}
function show(i){
 $('.credit').textContent=caption(i)
 $('.hero img').alt=caption(i)
 slide=i
 $('.hero img').src=pictures[i]
 all('.bars button').forEach((b,j)=>{b.classList.toggle('active',j===i);b.setAttribute('aria-label',t('Ảnh ','Image ')+(j+1))})
 $('#tag').textContent=i?t('Khép lại ngày dài trong không gian ấm cúng','A quiet retreat at the end of the day'):t('Một khoảng bình yên giữa lòng Đồng Nai','A peaceful escape in the heart of Đồng Nai')
}

const groups=[
 ['Phòng nghỉ & tiện nghi','Rooms & amenities','Phòng gia đình|Phòng không hút thuốc|Phòng cách âm|Phòng dành cho khách dễ dị ứng|Điều hòa|Wi-Fi|Thang máy|Bếp chung|Máy pha trà và cà phê','Family rooms|Non-smoking rooms|Soundproof rooms|Allergy-friendly rooms|Air conditioning|Wi-Fi|Lift|Shared kitchen|Tea and coffee maker'],
 ['Ăn uống','Dining','Nhà hàng|Cà phê|Quầy bar và đồ ăn nhẹ|Bữa sáng tại phòng|Phục vụ tại phòng|Bữa ăn và buffet cho trẻ em|Bữa trưa đóng hộp|Trái cây|Rượu vang và champagne|Giao thực phẩm','Restaurant|Café|Bar and snacks|In-room breakfast|Room service|Children’s meals and buffet|Packed lunch|Fruit|Wine and champagne|Grocery delivery'],
 ['Thư giãn & vận động','Wellness & fitness','Hồ bơi|Phòng tập gym|Xông hơi|Bể sục|Spa và massage|Ghế massage|Làm tóc và chăm sóc sắc đẹp|Tủ đồ phòng tập|Khu tắm ngoài trời','Pool|Gym|Sauna|Hot tub|Spa and massage|Massage chair|Hair and beauty services|Gym lockers|Open-air bath'],
 ['Đưa đón & đỗ xe','Transport & parking','Đón tại sân bay|Đưa ra sân bay|Xe đưa đón theo yêu cầu|Thuê ô tô|Bãi đỗ xe và nhà xe','Airport pickup|Airport drop-off|Shuttle service|Car hire|Parking and garage'],
 ['Giải trí & khám phá','Leisure & activities','Bida|Karaoke|Giải trí buổi tối|Tour đi bộ|Đi bộ đường dài ngoài khuôn viên','Billiards|Karaoke|Evening entertainment|Walking tours|Off-site hiking'],
 ['Lễ tân & hỗ trợ khách','Reception & guest support','Lễ tân 24 giờ|Nhận và trả phòng nhanh|Nhận và trả phòng riêng|Giữ hành lý|Tủ khóa|Hỗ trợ đặc biệt từ lễ tân|Đổi ngoại tệ|Xuất hóa đơn|Cửa chắn an toàn cho trẻ nhỏ','24-hour reception|Express check-in and check-out|Private check-in and check-out|Luggage storage|Lockers|Concierge|Currency exchange|Invoices|Child safety gates'],
 ['Buồng phòng & công tác','Housekeeping & business','Dọn phòng hằng ngày|Giặt quần áo|Là ủi|Giặt khô|Sấy quần áo|Fax và photocopy','Daily housekeeping|Laundry|Ironing|Dry cleaning|Clothes drying|Fax and photocopy']
]
const chosen=new Set()
function selectedNames(){return [...chosen].map(key=>{let [g,i]=key.split('-');return groups[g][english?3:2].split('|')[i]}).join(', ')}
function services(){
 const area=$('#services')
 const expanded=all('#services details').map(d=>d.open)
 area.innerHTML='<div><div class="kicker">Sala Lan Anh</div><h2>'+t('Dịch vụ & tiện ích','Services & amenities')+'</h2><p>'+t('Chọn dịch vụ bạn muốn hỏi cùng phòng nghỉ. Lễ tân sẽ xác nhận tình trạng phục vụ, thời gian và phụ phí tại chi nhánh bạn chọn.','Select services to include in your room enquiry. Ask reception to confirm availability, hours and any fees at your location.')+'</p><img loading="lazy" src="sala6.jpg" alt="'+caption(6)+'"></div><div>'+groups.map((g,k)=>'<details '+((expanded[k]??(k===0))?'open':'')+'><summary>'+t(g[0],g[1])+'</summary><div>'+t(g[2],g[3]).split('|').map((item,i)=>{const key=k+'-'+i;return '<label><input type="checkbox" value="'+key+'" '+(chosen.has(key)?'checked':'')+'>'+item+'</label>'}).join('')+'</div></details>').join('')+'<a class="cta" href="#book"></a><p class="sources">'+t('Danh mục tham khảo từ ','Reference listings from ')+'<a target="_blank" rel="noopener" href="https://www.agoda.com/en-nz/sala-lan-anh-long-thanh/hotel/long-thanh-vn.html">Agoda</a>, <a target="_blank" rel="noopener" href="https://vn.trip.com/hotels/dong-nai-hotel-detail-135524443/sala-lan-anh-hotel/">Trip.com</a>, <a target="_blank" rel="noopener" href="https://topbestviet.com/vi/luu-tru/sala-lan-anh-hotel/">TopBestViet</a>.</p></div>'
 const update=()=>$('#services .cta').textContent=t('Chọn ngày lưu trú','Select dates')+(chosen.size?' · '+chosen.size+t(' mục đã chọn',' selected'):'')
 area.onchange=e=>{if(e.target.checked)chosen.add(e.target.value);else chosen.delete(e.target.value);update()}
 update()
}

const regions=['Long Thành','Nhơn Trạch']
const branches=[
 [3,0,'Nguyễn Hữu Cảnh',''],
 [10,0,'8.8–8.10 · STC Long Thành','BGD6ripibrAuuYeB8'],
 [12,0,'LKP 2.1–2.3 · STC Long Thành','MWB5gpTjsbGW32xT9'],
 [16,0,'LKP 20.1–20.3 · STC, Bình Sơn 2','ix4z387X87AbWHEKA'],
 [18,0,'LKP 8.5 · STC, Thanh Bình','BoPKwPvVXZbmA91h9'],
 [1,1,'Phước An','https://g.page/salalananh?share'],
 [5,1,'20–21 Huỳnh Văn Nghệ, Hiệp Phước','bGiqcTNFMLN72CXz7'],
 [6,1,'B1–B3 · Thăng Long Home, ĐT25B','AcBk1G74hmM9svwv8'],
 [8,1,'B1–B3, C36–C38 · Thăng Long Home, ĐT25B','AcBk1G74hmM9svwv8'],
 [11,1,'366 Nguyễn Văn Ký, Phước An','dfS9EYP55h6U8D2W8']
]
const branch=()=>branches[hotel.selectedIndex]
const nameOf=b=>'Hotel '+b[0]+' · '+regions[b[1]]
const outgoing=(url,text,cls='')=>'<a class="'+cls+'" href="'+url+'" target="_blank" rel="noopener noreferrer">'+text+'</a>'
const social=()=>'<div class="social">'+outgoing('https://www.facebook.com/salalananh/','Facebook')+outgoing('https://m.me/salalananh','Messenger')+outgoing('https://zalo.me/0898682868',t('Tra số trên Zalo','Look up on Zalo'))+'</div><small>'+t('Chưa xác minh tài khoản Zalo. Hãy kiểm tra tên trước khi nhắn.','Zalo account unverified. Check the profile before messaging.')+'</small>'
function directory(){
 const previous=hotel.value
 hotel.innerHTML=regions.map((r,k)=>'<optgroup label="'+r+'">'+branches.filter(b=>b[1]===k).map(b=>'<option value="'+nameOf(b)+'">Hotel '+b[0]+' · '+b[2]+'</option>').join('')+'</optgroup>').join('')
 if(branches.some(b=>nameOf(b)===previous))hotel.value=previous
 const columns=foot=>regions.map((region,k)=>'<div><h3>'+region+'</h3>'+branches.filter(b=>b[1]===k).map(b=>{
 const [id,,address,short]=b
 const map=short.startsWith('https')?short:short?'https://maps.app.goo.gl/'+short:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('Sala Lan Anh Hotel '+id+' '+address+' '+region+' Đồng Nai')
 return '<div class="branchRow"><a href="#book" data-hotel="'+id+'"><strong>Hotel '+id+'</strong><span>'+address+'</span></a>'+outgoing(map,icon(0)+(foot?'':' Maps'),'pin')+'</div>'
 }).join('')+'</div>').join('')
 $('#locations').innerHTML='<div class="kicker">Sala Lan Anh</div><h2>'+t('Hệ thống khách sạn','Hotel locations')+'</h2><p>'+t('Chọn tên khách sạn để đặt phòng hoặc mở bản đồ bằng biểu tượng vị trí. Hotel 6 và 8 dùng chung điểm bản đồ, vui lòng kiểm tra số căn với lễ tân.','Select a hotel to book or use the pin for directions. Hotels 6 and 8 share a map pin. Confirm the unit with reception.')+'</p><div class="branches">'+columns(false)+'</div>'
 $('#contact').innerHTML='<div class="footgrid"><div>'+$('.brand').outerHTML+'<p>'+t('Liên hệ đặt phòng','Reservations')+'</p><a class="tel" href="tel:+84898682868">0898 682 868</a><a href="mailto:salalananhhotel@gmail.com">salalananhhotel@gmail.com</a>'+social()+'</div>'+columns(true)+'</div><div class="footnote">'+t('Vui lòng gọi để xác nhận tình trạng hoạt động của Villa 2, Villa 4, Hotel 9 và Sala Lan Anh Luxury Hotel.','Please call to confirm the operating status of Villa 2, Villa 4, Hotel 9 and Sala Lan Anh Luxury Hotel.')+' <a href="#top">'+t('Về đầu trang','Back to top')+'</a></div>'
 all('[data-hotel]').forEach(a=>{
 a.onclick=()=>{hotel.selectedIndex=branches.findIndex(b=>b[0]===+a.dataset.hotel);fields()}
 a.nextElementSibling.setAttribute('aria-label','Google Maps · Hotel '+a.dataset.hotel)
 })
 $('#timeIn').textContent=t('Giờ đến dự kiến','Estimated arrival')
 $('#timeOut').textContent=t('Giờ đi dự kiến','Estimated departure')
}
function partners(){
 const [id,k,addr]=branch(), arrival=start.value, departure=end.value
 const query='Sala Lan Anh Hotel '+id+' '+addr+' '+regions[k]+' Đồng Nai'
 const url=(base,params)=>base+'?'+new URLSearchParams(params)
 const booking=url(id===11?'https://www.booking.com/hotel/vn/sala-lan-anh-dong-nai.html':'https://www.booking.com/searchresults.html',{...(id===11?{}:{ss:query}),checkin:arrival,checkout:departure,group_adults:guests,no_rooms:rooms,group_children:0})
 const agoda=url('https://www.agoda.com/vi-vn/sala-lan-anh-long-thanh/hotel/long-thanh-vn.html',{checkIn:arrival,checkOut:departure,los:(Date.parse(departure)-Date.parse(arrival))/86400000,adults:guests,rooms,children:0})
 const trip=url('https://vn.trip.com/hotels/dong-nai-hotel-detail-135524443/sala-lan-anh-hotel/',{checkIn:arrival,checkOut:departure,adult:guests,room:rooms})
 return '<div class="partner">'+(id===3?outgoing(agoda,'Agoda · Hotel 3','cta'):'')+outgoing(booking,id===11?'Booking.com · Hotel 11':t('Tìm trên Booking.com','Search Booking.com'),'cta')+(id===11?outgoing(trip,'Trip.com · Hotel 11','cta'):'')+'</div><p class="notice">'+t('Kiểm tra lại địa chỉ, ngày, phòng và số khách trên ứng dụng hoặc website đối tác. Tìm kiếm có thể trả về khách sạn khác. Số khách được tính là người lớn. Giờ dự kiến và dịch vụ cần báo riêng cho lễ tân.','Verify the address, dates, rooms and guests on the partner site or app. Search may show other properties. Guests are counted as adults. Confirm times and services separately with reception.')+'</p>'
}

const sections=['sala-coffee','khach-san','massage','lan-anh-club-pickleball','mua-sam']
const serviceNames=()=>[t('Lan Anh Coffee & Nhà hàng','Lan Anh Coffee & Restaurant'),t('Khách sạn','Hotels'),'Lan Anh Beauty Center','Lan Anh Club Pickleball','Lan Anh Mart']
const marks=['M4 10h15v3a7 7 0 0 1-7 7h-1a7 7 0 0 1-7-7zM19 11h1a3 3 0 0 1-2 6M3 22h18M8 7q-2-2 0-5M13 7q-2-2 0-5','M2 21v-9h20v9M4 12V5h16v7M7 12V9h10v3M2 17h20M12 9v3','M12 20Q2 21 2 10Q10 11 12 20Q22 21 22 10Q14 11 12 20M12 18Q5 10 12 3Q19 10 12 18M6 21h12','M3 19l6-6m-4 8 6-6M8 13Q4 9 10 4Q15 0 20 5Q24 10 18 15Q14 19 10 15ZM3 19l2 2M15 19a3 3 0 1 0 6 0a3 3 0 1 0-6 0','M3 8h18l1 13H2zM8 11V6a4 4 0 0 1 8 0v5']
const menuItems=[
 ['Trà chanh','Lemon tea',38],['Trà đào','Peach tea',45],['Cà phê đen không đường','Unsweetened black coffee',25],['Cà phê đen có đường/sữa','Coffee with sugar or milk',29],
 ['Tàu hũ tươi (100 g)','Fresh tofu (100 g)',12],['Tàu hũ tươi (170 g)','Fresh tofu (170 g)',22],['Mì xào bò','Stir-fried noodles with beef',70],['Bún xào thịt heo','Stir-fried rice noodles with pork',70],['Mì xào thịt heo','Stir-fried noodles with pork',70],['Bánh mì ốp la','Baguette with fried eggs',70],['Bò kho bánh mì','Beef stew with baguette',70],['Phở bò – heo','Beef or pork pho',70]
]
function detail(){
 const i=Math.max(0,sections.indexOf(location.hash.slice(1)))
 const call=(phone,label)=>'<a class="cta" href="tel:+84'+phone.replaceAll(' ','').slice(1)+'">'+label+' · '+phone+'</a>'
 const map=place=>outgoing('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(place+' Long Thành Đồng Nai'),'Google Maps','link')
 const menu=(from,to,label)=>'<div><h3>'+label+'</h3>'+menuItems.slice(from,to).map(([vi,en,price])=>'<div class="dish"><span>'+t(vi,en)+'</span><b>'+price+'.000 ₫</b></div>').join('')+'</div>'
 const data=[
 [t('Thực đơn tham khảo','Sample menu'),t('Giá từ thực đơn cũ. Vui lòng hỏi lại món và giá tại cơ sở trước khi gọi món.','Prices are from an earlier menu. Please confirm availability and current prices before ordering.'),call('0898 682 868',t('Hỏi lễ tân','Reception'))],
 ['Long Thành & Nhơn Trạch',t('Chọn cơ sở gần điểm đến, xem đường đi và so sánh giá phòng trên các kênh đặt phòng.','Choose a location, get directions and compare rates on booking sites.'),'<a class="cta" href="#book">'+t('Đặt phòng','Book now')+'</a><a class="link" href="#locations">'+t('Xem chi nhánh','View locations')+'</a>'],
 [t('Viện Thẩm mỹ Quốc tế Sala','Sala International Beauty Center'),t('Liên hệ trực tiếp với trung tâm trên đường Nguyễn Hữu Cảnh, Long Thành để hỏi dịch vụ làm đẹp, chi phí và lịch hẹn.','Contact the center on Nguyễn Hữu Cảnh Street in Long Thành to ask about beauty services, fees and appointments.'),call('0898 683 968',t('Hỏi lịch hẹn','Appointments'))+map('Viện Thẩm mỹ Quốc tế Sala Nguyễn Hữu Cảnh')],
 [t('Đặt sân tại Long Thành','Book a court in Long Thành'),t('Sân ở 318 Nguyễn Hữu Cảnh, Long Thành. Chọn ngày và khung giờ trên KiotViet, sau đó kiểm tra giá và xác nhận của câu lạc bộ.','Find the club at 318 Nguyễn Hữu Cảnh, Long Thành. Choose a date and time on KiotViet, then check the rate and club confirmation.'),outgoing('https://booksalon.kiotviet.vn/d4ec6c9d',t('Đặt sân qua KiotViet','Book on KiotViet'),'cta')+map('Lan Anh Club Pickleball 318 Nguyễn Hữu Cảnh')],
 ['24GO MART',t('Nước uống, bánh kẹo và thực phẩm đóng gói cho chuyến đi. Gọi cửa hàng để hỏi sản phẩm còn bán, giá và điểm mua gần bạn.','Find drinks, snacks and packaged foods for your trip. Call the store for current stock, prices and nearby locations.'),call('0896 861 268',t('Gọi cửa hàng','Call store'))]
 ][i]
 all('.choices a').forEach((a,k)=>a.setAttribute('aria-current',k===i?'true':'false'))
 $('#feature').innerHTML='<div class="featureHead"><div><div class="kicker">'+data[0]+'</div><h2>'+serviceNames()[i]+'</h2><p>'+data[1]+'</p></div><div class="featureLinks">'+data[2]+'</div></div>'+(i===0?'<div class="food">'+menu(0,4,t('Thức uống','Drinks'))+menu(4,12,t('Món ăn','Food'))+'</div>':'')
}
function explore(){
 const names=serviceNames()
 const links=sections.map((key,i)=>'<a href="#'+key+'">'+names[i]+'</a>').join('')
 $('#explore').innerHTML=sections.map(k=>'<span class="jump" id="'+k+'"></span>').join('')+'<div class="choices">'+sections.map((k,i)=>'<a href="#'+k+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+marks[i]+'"/></svg>'+names[i]+'</a>').join('')+'</div><div id="feature" aria-live="polite"></div>'
 $('#contact').insertAdjacentHTML('afterbegin','<div class="footAreas">'+links+'</div>')
 $('nav').innerHTML='<a href="#top">'+t('Trang chủ','Home')+'</a><details class="discover"><summary>'+t('Khám phá','Explore')+icon(3)+'</summary><div>'+links+'</div></details>'+['stay','services','locations','gallery','contact'].map((k,i)=>'<a href="#'+k+'">'+t(['Khách sạn','Tiện ích','Chi nhánh','Thư viện ảnh','Liên hệ'],['Hotels','Amenities','Locations','Gallery','Contact'])[i]+'</a>').join('')
 detail()
}
window.addEventListener('hashchange',()=>{if(sections.includes(location.hash.slice(1))){detail();$('#explore').scrollIntoView()}})
document.addEventListener('click',e=>{if(!e.target.closest('.discover summary'))$('.discover').open=false})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('.discover').open=false;header.classList.remove('open')}})

function render(){
 directory()
 services()
 $('#close').setAttribute('aria-label',t('Đóng','Close'));document.documentElement.lang=t('vi','en')
 explore()
 $('#lang').innerHTML=icon(6)+t('VI','EN')+icon(3)
 $('#lang').title=t('Switch to English','Chuyển sang tiếng Việt')
 $('#bookNow').textContent=t('Đặt phòng','Book now')

 all('.controls button').forEach((b,i)=>{b.innerHTML=icon(i+4);b.setAttribute('aria-label',t(['Ảnh trước','Ảnh sau'],['Previous','Next'])[i]);b.onclick=()=>show(1-slide)})
 all('.bars button').forEach((b,i)=>b.onclick=()=>show(i))
 show(slide)
 all('.cap').forEach((e,i)=>{let name=t(['Chi nhánh','Nhận phòng','Trả phòng','Khách & phòng'],['Location','Check-in','Check-out','Guests & rooms'])[i];e.innerHTML=icon([0,1,1,2][i])+name;if(i<3)e.parentElement.lastElementChild.setAttribute('aria-label',name)})
 fields()
 $('form .cta').innerHTML=icon(7)+t('Đặt phòng','Book now')
 $('#stay div').innerHTML='<div class="kicker">Sala Lan Anh</div><h2>'+t('Kỳ nghỉ tại Đồng Nai','Your stay in Đồng Nai')+'</h2><p>'+t('Bạn đến công tác ở Nhơn Trạch hay ghé Long Thành cùng gia đình? Chọn điểm dừng gần lịch trình của bạn, sau đó trao đổi với lễ tân về loại giường, giờ đến và những yêu cầu riêng.','Visiting Nhơn Trạch for work or Long Thành with family? Choose the location closest to your plans and discuss beds, arrival time and special requests with reception.')+'</p><a href="#locations" class="link">'+t('Chọn chi nhánh','Choose a location')+'</a>'
 $('#award').innerHTML='<div class="awards"><button><img loading="lazy" src="sala0.jpg" alt="'+caption(7)+'"></button><button><img loading="lazy" src="sala4.jpg" alt="'+caption(8)+'"></button></div><div><div class="kicker">Sala Lan Anh Hotel</div><h2>'+t('Top 10 Thương hiệu xuất sắc Châu Á 2025','Top 10 Asia Excellent Brand 2025')+'</h2><button class="link">'+t('Xem chứng nhận','View certificate')+'</button></div>'
 all('#award button').forEach((b,i)=>b.onclick=()=>photo(i?8:7))
 $('#gallery').innerHTML='<h2>'+t('Thư viện ảnh','Gallery')+'</h2><div class="gallery">'+pictures.slice(0,7).map((p,i)=>'<button><img loading="lazy" src="'+p+'" alt=""><small>'+caption(i)+'</small></button>').join('')+'</div><p class="sources">'+t('Ảnh phòng và sảnh từ ','Room and lobby photos from ')+'<a href="https://www.agoda.com/vi-vn/sala-lan-anh-long-thanh/hotel/long-thanh-vn.html" target="_blank" rel="noopener">Agoda</a> · <a href="https://topbestviet.com/vi/luu-tru/sala-lan-anh-hotel/" target="_blank" rel="noopener">TopBestViet</a>. '+t('Tiện ích và cách bài trí có thể khác nhau giữa các chi nhánh.','Amenities and layouts vary by location.')+'</p>'
 all('.gallery button').forEach((b,i)=>b.onclick=()=>photo(i))
}
function openBox(html,mode=''){dialog.className=mode;box.innerHTML=html;if(!dialog.open)dialog.showModal()}
function photo(i){openBox('<img src="'+pictures[i]+'" alt=""><div class="line"><button>'+icon(4)+'</button>'+caption(i)+'<button>'+icon(5)+'</button></div>','photo');all('.photo .line button').forEach((b,j)=>b.onclick=()=>photo((i+(j?1:-1)+pictures.length)%pictures.length))}
$('.field').onclick=()=>{
 let nums=[guests,rooms]
 function draw(){
 openBox('<h2>'+t('Khách & phòng','Guests & rooms')+'</h2>'+nums.map((n,i)=>'<div class="line">'+t(['Số khách','Số phòng'],['Guests','Rooms'])[i]+'<div><button>−</button>'+n+'<button>+</button></div></div>').join('')+'<button class="cta">'+t('Áp dụng','Apply')+'</button>')
 all('.line button').forEach((b,i)=>b.onclick=()=>{let k=i>>1;nums[k]=Math.max(1,nums[k]+(i%2?1:-1));nums[1]=Math.min(...nums);draw()})
 $('#content .cta').onclick=()=>{[guests,rooms]=nums;fields();dialog.close()}
 }draw()
}
$('#book').onsubmit=e=>{
 e.preventDefault()
 const summary='Sala Lan Anh · '+hotel.value+' · '+branch()[2]+'\n'+fmt(start.value)+' '+$('#eta').value+' – '+fmt(end.value)+' '+$('#etd').value+' · '+((Date.parse(end.value)-Date.parse(start.value))/86400000)+t(' đêm',' night(s)')+'\n'+counts()+(chosen.size?'\n'+t('Vui lòng kiểm tra dịch vụ và phụ phí cho các mục sau. ','Please confirm availability and charges for the following. ')+selectedNames():'')
 const request=t('Xin chào, cho tôi hỏi phòng trống và tổng giá cho kỳ nghỉ sau được không?','Hello, could you confirm availability and the total price for this stay?')+'\n'+summary
 openBox('<div class="kicker">Sala Lan Anh</div><h2>'+t('Chọn kênh đặt phòng','Choose a booking channel')+'</h2><p>'+summary.replaceAll('\n','<br>')+'</p>'+partners()+'<p>'+t('Vui lòng liên hệ lễ tân để kiểm tra phòng trống và giá. Phòng chưa được giữ.','Contact reception for rates and availability. No room has been reserved.')+'</p><a class="cta" href="tel:+84898682868">'+t('Gọi ','Call ')+'0898 682 868</a><button class="link">'+t('Sao chép yêu cầu đặt phòng','Copy booking enquiry')+'</button>'+social())
 $('#content button').onclick=async function(){try{await navigator.clipboard.writeText(request);this.textContent=t('Đã sao chép','Copied')}catch{let a=document.createElement('textarea');a.value=request;a.rows=6;a.style.width='100%';box.append(a);a.select()}}
}
$('#menu').onclick=()=>header.classList.toggle('open')
header.addEventListener('click',e=>{if(e.target.closest('a'))header.classList.remove('open')})
$('#lang').onclick=()=>{english=!english;render()}
$('#close').onclick=()=>dialog.close()
window.onscroll=()=>header.classList.toggle('dark',scrollY>35)
window.onscroll()
render()
