// Public configuration only. Enable each branch after verifying its VND rates and slug.
const bookingSites={}

async function showDirectBooking(target,id,stay){
 const site=bookingSites[id]
 const property=branches.find(b=>b[0]===id)
 if(!property||isRenovating(id))return
 const profile=detailButton(t('Xem thông tin chi nhánh','View property details','查看分店详情'),()=>showRoomDetail(property,stay,null,null,profile))
 profile.classList.add('propertyDetailsButton')
 target.append(profile)
 if([10,12,16].includes(id)){
  const saved=roomElement('a',t('Lưu vào giỏ lưu trú','Save to your stays','收藏住宿'),'stay-action')
  const url=new URL('/tai-khoan',location.origin)
  url.search=new URLSearchParams({lang:language,hotel:String(id),arrival:stay.checkin,departure:stay.checkout,adults:String(stay.adults),rooms:String(stay.rooms)})
  saved.href=url.href;target.append(saved)
 }
 if(id===3&&stay.rooms===1&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).get('pilot')==='hotel3'){
  const url=new URL('https://pms.salalananh.com/direct')
  url.hash=new URLSearchParams({hotel:'3',arrival:stay.checkin,departure:stay.checkout,adults:stay.adults,rooms:'1'})
  const preview=roomElement('a','TEST 03 · Kiểm tra giá và tồn trên PMS','cta')
  preview.href=url.href
  preview.target='_blank'
  preview.rel='noopener noreferrer'
  target.append(preview)
  return
 }
 if(!site||!site.property||!site.slug){
  target.append(roomElement('p',t('Chi nhánh này chưa kết nối tồn phòng trực tuyến. Hãy hỏi lễ tân để xác nhận giá và phòng trống.','Online availability is not connected for this hotel. Ask reception for rates and rooms.','该分店尚未连接在线房态，请向前台确认价格和空房。'),'stay-alert'))
  return
 }
 let origin
 try{origin=new URL(site.origin)}catch{return}
 if(origin.protocol!=='https:'&&!(origin.protocol==='http:'&&origin.hostname==='127.0.0.1'&&location.hostname==='127.0.0.1'))return
 const link=document.createElement('a')
 const url=new URL('/kamra/book',origin)
 url.search=new URLSearchParams({...stay,property:site.slug,children:0})
 link.href=url.href
 link.className='cta'
 link.target='_blank'
 link.rel='noopener noreferrer'
 link.textContent=t('Xem phòng và đặt trực tiếp','View rooms and book direct','查看客房并直接预订')
 const status=document.createElement('p')
 status.className='notice'
 status.setAttribute('role','status')
 target.append(status)
 const note=t('Số khách được tính là người lớn. Báo riêng giờ đến, giờ đi và dịch vụ cho lễ tân.','Guests are counted as adults. Confirm times and services separately with reception.','所有住客均按成人计算。请另向前台确认到离店时间和服务。')
 // The multi-room engine collects the party per room. Never multiply a single-room quote.
 if(stay.rooms!==1){
  target.append(link)
  status.textContent=t('Chọn khách cho từng phòng ở bước tiếp theo. ','Select guests per room in the next step. ','请在下一步选择每间房的入住人数。')+note
  return
 }
 status.textContent=t('Đang kiểm tra phòng trống…','Checking availability…','正在查询空房…')
 const api=new URL('/api/method/kamra.public_api.search_stay',origin)
 api.search=new URLSearchParams({property:site.property,check_in_date:stay.checkin,check_out_date:stay.checkout,adults:stay.adults,children:0})
 const controller=new AbortController()
 const cancel=()=>controller.abort()
 const timer=setTimeout(cancel,8000)
 dialog.addEventListener('close',cancel,{once:true})
 try{
  const response=await fetch(api,{credentials:'omit',cache:'no-store',signal:controller.signal,redirect:'error'})
  if(!response.ok)throw Error('Availability unavailable')
  const {message:rows}=await response.json()
  if(!Array.isArray(rows)||rows.some(row=>typeof row?.available!=='boolean'))throw Error('Invalid availability')
  const offers=[]
  const text=value=>typeof value==='string'?value.trim():''
  rows.forEach((row,i)=>{
   if(!row.available||row.needs_confirmation||!Number.isSafeInteger(row.rooms_left)||row.rooms_left<1||!Array.isArray(row.plans))return
   for(const plan of row.plans){
    if(!Number.isSafeInteger(plan?.amount_after_tax)||plan.amount_after_tax<=0||
     (plan.currency&&plan.currency!=='VND')||(row.currency&&row.currency!=='VND'))continue
    offers.push({title:text(row.room_type_name)||text(row.room_type)||t('Hạng phòng ','Room type ','房型 ')+(i+1),
     description:text(row.description),beds:text(row.bed_type),capacityLabel:Number.isInteger(row.max_occupancy)&&row.max_occupancy>0?String(row.max_occupancy):'',
     left:row.rooms_left,total:plan.amount_after_tax,
     plan:(text(plan.rate_plan_name)||text(plan.rate_plan)||t('Giá phòng','Room rate','房价'))+t(' · Đã gồm thuế',' · Tax included',' · 含税'),
     terms:[text(plan.rate_plan_name)||text(plan.rate_plan),text(plan.cancellation_policy)||t('Kiểm tra điều kiện hủy trên trang đặt phòng trước khi xác nhận.','Check cancellation terms before confirming.','确认前请查看取消条款。')].join(' ')})
   }
  })
  if(offers.length){
   status.textContent=t('Chưa giữ phòng. Chọn lại đúng hạng và giá trên trang đặt phòng.','No hold yet. Reselect the room and rate at checkout.','尚未保留房间，请在预订页面重新选择房型和价格。')+' '+note
   roomResults(target,offers.sort((a,b)=>a.total-b.total),offer=>{
    const list=target.querySelector('.offer-browser')
    const review=roomElement('div','','stay-body')
    const back=roomElement('button',t('Đổi phòng','Change room','更换客房'),'stay-action')
    back.onclick=()=>{review.replaceWith(list);list.querySelector('button').focus()}
    review.append(roomElement('h3',offer.title),roomElement('p',offer.plan),
     roomElement('strong',offer.total.toLocaleString('vi-VN')+' ₫'),roomElement('p',offer.terms),
     link,back)
    list.replaceWith(review)
    link.focus()
   },property,stay)
  }else if(rows.some(row=>row.available)){
   status.textContent=t('Cần xác nhận giá với lễ tân.','Confirm rates with reception.','请向前台确认价格。')
  }else{
   status.textContent=t('Không còn phòng phù hợp. Hãy đổi ngày hoặc chi nhánh.','No matching rooms. Try other dates or hotels.','没有合适的房间，请更改日期或分店。')
  }
 }catch{
  status.textContent=t('Chưa kiểm tra được phòng trống. Vui lòng liên hệ lễ tân.','Availability could not be checked. Please contact reception.','暂时无法查询空房，请联系前台。')
  if(!controller.signal.aborted||dialog.open){
   const retry=roomElement('button',t('Thử lại','Retry','重试'),'stay-action')
   retry.onclick=()=>{target.replaceChildren();showDirectBooking(target,id,stay)}
   target.append(retry)
  }
 }finally{
  clearTimeout(timer)
  dialog.removeEventListener('close',cancel)
 }
}
function addBookingLink(target,stay,lang){
 if(isRenovating(stay.hotel))return
 const preview=location.hostname==='127.0.0.1'&&document.querySelector('#lab')
 const url=preview?new URL('/sala-web.html',location.href):new URL('https://zalo.salalananh.com/')
 url.hash='stay?'+new URLSearchParams({...stay,lang})
 const link=document.createElement('a')
 link.className='cta'
 link.href=url.href
 link.rel='noreferrer'
 link.textContent=t('Tiếp tục với Sala Booking','Continue with Sala Booking','继续前往 Sala Booking')
 const hint=document.createElement('p')
 hint.className='notice'
 hint.textContent=t('Kiểm tra lại kỳ nghỉ và gửi yêu cầu cho lễ tân. Chưa giữ phòng.','Review your stay and enquire with reception. No room is held.','核对入住信息并咨询前台。尚未保留房间。')
 target.append(link,hint)
}
function roomElement(tag,text,style){
 const el=document.createElement(tag)
 el.textContent=text
 if(style)el.className=style
 return el
}
function roomResults(target,offers,onSelect,property,stay){
 target.append(offerBrowser(offers,offer=>{
  const card=roomElement('article','','stay-card')
  const [photo]=branchPhotos(property[0])
  if(photo){
   const img=new Image()
   img.alt=photo.caption
   img.src=photo.src
   img.onerror=()=>img.remove()
   card.append(img,roomElement('small',t('Ảnh danh mục chi nhánh','Property catalogue photo','分店目录照片')+' · '+photo.caption,'room-caption'))
  }
  const body=roomElement('div','','stay-body')
  const details=detailButton(t('Xem chi tiết phòng','View room details','查看客房详情'),()=>showRoomDetail(property,stay,offer,onSelect,details))
  details.setAttribute('aria-label',details.textContent+' · '+offer.title)
  card.onclick=e=>{if(!e.target.closest('button'))details.click()}
  const price=new Intl.NumberFormat(t('vi-VN','en-US','zh-CN'),{style:'currency',currency:'VND'}).format(offer.total)
  const select=roomElement('button',t('Chọn phòng','Select room','选择客房'),'cta')
  select.type='button'
  select.onclick=()=>onSelect(offer)
  body.append(roomElement('small',t('Còn ','Available rooms: ','剩余 ')+offer.left+t(' phòng','',' 间')),
   roomElement('h3',offer.title),roomElement('p',offer.plan),details,
   roomElement('strong',price),roomElement('small',t('Tổng cả kỳ nghỉ','Total for the stay','入住总价')),select)
  card.append(body)
  return card
 }))
}
