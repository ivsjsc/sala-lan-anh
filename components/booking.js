// Public configuration only. Enable each branch after verifying its VND rates and slug.
const bookingSites={}

async function showDirectBooking(target,id,stay){
 const site=bookingSites[id]
 if(!site||!site.property||!site.slug)return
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
 target.append(link,status)
 const note=t('Số khách được tính là người lớn. Báo riêng giờ đến, giờ đi và dịch vụ cho lễ tân.','Guests are counted as adults. Confirm times and services separately with reception.','所有住客均按成人计算。请另向前台确认到离店时间和服务。')
 // The multi-room engine collects the party per room. Never multiply a single-room quote.
 if(stay.rooms!==1){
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
  const available=rows.filter(row=>row.available&&!row.needs_confirmation&&row.rooms_left>0)
  const totals=available.map(row=>row.plans?.[0]?.amount_after_tax).filter(value=>Number.isSafeInteger(value)&&value>0)
  let label=t('Vui lòng xác nhận giá và tình trạng phòng với lễ tân.','Please confirm rates and availability with reception.','请向前台确认房价及空房情况。')
  if(totals.length){
   const price=new Intl.NumberFormat(t('vi-VN','en-US','zh-CN'),{style:'currency',currency:'VND'}).format(Math.min(...totals))
   label=t('Từ '+price+' cho cả kỳ nghỉ. Phòng chưa được giữ.','From '+price+' for the stay. No room has been reserved.','本次住宿总价 '+price+' 起。尚未为您保留房间。')
  }else if(!rows.some(row=>row.available)){
   label=t('Chưa tìm thấy phòng phù hợp. Thử ngày khác hoặc liên hệ lễ tân.','No matching rooms found. Try different dates or contact reception.','未找到合适的客房。请更改日期或联系前台。')
  }
  status.textContent=label+' '+note
 }catch{
  status.textContent=t('Chưa kiểm tra được phòng trống. Vui lòng liên hệ lễ tân.','Availability could not be checked. Please contact reception.','暂时无法查询空房，请联系前台。')
 }finally{
  clearTimeout(timer)
  dialog.removeEventListener('close',cancel)
 }
}
