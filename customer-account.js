'use strict';
const API='/api/customer/v1', by=id=>document.getElementById(id)
const locales=['vi','en','zh']
let locale=new URLSearchParams(location.search).get('lang');if(!locales.includes(locale)){try{locale=localStorage.getItem('sala-customer-language')}catch{}if(!locales.includes(locale))locale='vi'}
const strings={
 vi:{hotels:'Khách sạn',corporate:'Doanh nghiệp',language:'Ngôn ngữ',title:'Kỳ lưu trú của bạn',intro:'Lưu thông tin liên hệ, lên kế hoạch lưu trú và quản lý yêu cầu trong cùng một tài khoản.',loading:'Đang kiểm tra kết nối tài khoản…',loginTitle:'Chào mừng bạn',loginDesc:'Đăng nhập bằng tài khoản Google để tạo hoặc truy cập hồ sơ khách hàng. Không cần tạo mật khẩu riêng.',google:'Đăng nhập với Google',privacyHint:'Chỉ sử dụng thông tin cơ bản của tài khoản Google; không yêu cầu quyền đọc Gmail. Đọc chính sách bảo mật trước khi tiếp tục.',privacy:'Chính sách bảo mật',guest:'Tiếp tục xem khách sạn không cần đăng nhập →',logout:'Đăng xuất',profile:'Hồ sơ cá nhân',name:'Họ và tên',phone:'Điện thoại (không bắt buộc)',email:'Email Google đã xác minh',save:'Lưu thông tin',minimal:'Không nhập thông tin thẻ, CCCD hoặc hộ chiếu ở đây.',cart:'Giỏ lưu trú',cartHint:'Lưu kế hoạch lưu trú bạn quan tâm. Đây không phải giữ phòng hoặc xác nhận giá.',hotel:'Cơ sở',arrival:'Ngày nhận phòng',departure:'Ngày trả phòng',adults:'Số người lớn',rooms:'Số phòng',add:'Thêm vào giỏ',pricePending:'Giá và tồn phòng sẽ do HotelCare xác nhận sau khi mở đặt phòng trực tiếp.',bookingClosed:'Đặt phòng trực tiếp chưa mở',enquiry:'Gửi yêu cầu báo giá doanh nghiệp →',history:'Lịch sử đặt phòng',historyHint:'Chỉ hiển thị booking đã được hệ thống xác nhận. Không xem giỏ lưu trú là booking.',privacyControls:'Quyền riêng tư',deleteNote:'Có thể xóa hồ sơ và giỏ lưu trú tài khoản này. Khi có booking thật, dữ liệu giao dịch sẽ có quy trình lưu trữ riêng.',delete:'Xóa hồ sơ và giỏ',help:'Trung tâm trợ giúp',disabled:'Khu vực tài khoản chưa mở. Bạn vẫn có thể xem khách sạn và hỏi phòng không cần đăng nhập.',authError:'Không xác nhận được tài khoản Google. Vui lòng đăng nhập lại.',saved:'Đã lưu thông tin.',added:'Đã lưu vào giỏ.',removed:'Đã bỏ khỏi giỏ.',empty:'Chưa có kế hoạch lưu trú trong giỏ.',remove:'Bỏ khỏi giỏ',nights:'đêm',roomNights:'đêm phòng',items:'kỳ lưu trú',historyClosed:'Chưa mở lịch sử booking trực tuyến.',error:'Thao tác chưa hoàn tất. Vui lòng thử lại.',confirmDelete:'Xóa hồ sơ và toàn bộ giỏ lưu trú của tài khoản này? Bạn phải đăng nhập lại để tạo hồ sơ mới.',deleted:'Đã xóa hồ sơ và giỏ lưu trú.',signedOut:'Đã đăng xuất.'},
 en:{hotels:'Hotels',corporate:'Corporate',language:'Language',title:'Your stays',intro:'Save contact details, plan stays and manage enquiries in one account.',loading:'Checking account availability…',loginTitle:'Welcome',loginDesc:'Sign in with Google to create or access your customer account. No separate password is needed.',google:'Sign in with Google',privacyHint:'Only basic Google account information is used; we do not request access to Gmail. Read our privacy policy before continuing.',privacy:'Privacy policy',guest:'Continue browsing without signing in →',logout:'Sign out',profile:'Personal profile',name:'Full name',phone:'Phone (optional)',email:'Verified Google email',save:'Save profile',minimal:'Do not enter card details or identity documents here.',cart:'Saved stays',cartHint:'Save stays you are considering. This does not hold rooms or confirm prices.',hotel:'Property',arrival:'Check-in',departure:'Check-out',adults:'Adults',rooms:'Rooms',add:'Add to saved stays',pricePending:'HotelCare will confirm rates and availability when direct booking opens.',bookingClosed:'Direct booking is not open',enquiry:'Request a corporate quote →',history:'Booking history',historyHint:'Only confirmed bookings belong here. Saved stays are not bookings.',privacyControls:'Privacy controls',deleteNote:'You can delete this profile and saved stays. Actual booking records will have separate retention rules when available.',delete:'Delete profile and saved stays',help:'Help Center',disabled:'Customer accounts are not open yet. You can still browse and enquire without signing in.',authError:'Google sign-in could not be confirmed. Please try again.',saved:'Profile saved.',added:'Stay saved.',removed:'Stay removed.',empty:'No saved stays.',remove:'Remove',nights:'nights',roomNights:'room nights',items:'stays',historyClosed:'Online booking history is not open yet.',error:'The request did not complete. Please retry.',confirmDelete:'Delete this profile and all saved stays? You will need to sign in again to create a new profile.',deleted:'Profile and saved stays deleted.',signedOut:'Signed out.'},
 zh:{hotels:'酒店',corporate:'企业住宿',language:'语言',title:'您的住宿计划',intro:'在同一账户中保存联系资料、规划住宿并管理咨询。',loading:'正在检查账户服务…',loginTitle:'欢迎',loginDesc:'使用 Google 登录以创建或访问客户账户，无需单独密码。',google:'使用 Google 登录',privacyHint:'仅使用基本 Google 账户信息，不请求读取 Gmail 的权限。继续前请阅读隐私政策。',privacy:'隐私政策',guest:'无需登录，继续浏览酒店 →',logout:'退出登录',profile:'个人资料',name:'姓名',phone:'电话（选填）',email:'已验证的 Google 邮箱',save:'保存资料',minimal:'请勿在此填写银行卡或身份证件资料。',cart:'收藏住宿',cartHint:'保存您考虑的住宿计划，不代表保留客房或确认价格。',hotel:'分店',arrival:'入住日期',departure:'退房日期',adults:'成人数',rooms:'房间数',add:'添加住宿计划',pricePending:'开放直订后，价格及房态由 HotelCare 确认。',bookingClosed:'尚未开放直订',enquiry:'企业询价 →',history:'预订记录',historyHint:'仅显示系统已确认的预订；收藏不等于预订。',privacyControls:'隐私管理',deleteNote:'可删除本账户资料和收藏住宿。正式预订记录将适用单独的保留规则。',delete:'删除资料与收藏',help:'帮助中心',disabled:'账户服务尚未开放，仍可无需登录浏览和咨询酒店。',authError:'无法确认 Google 登录，请重试。',saved:'已保存资料。',added:'已收藏住宿。',removed:'已删除收藏。',empty:'暂无收藏住宿。',remove:'删除',nights:'晚',roomNights:'间夜',items:'个住宿计划',historyClosed:'尚未开放在线预订记录。',error:'操作未完成，请重试。',confirmDelete:'删除本账户资料及所有收藏住宿？创建新资料需重新登录。',deleted:'已删除资料和收藏。',signedOut:'已退出登录。'}
}
const t=k=>strings[locale][k]||strings.vi[k], el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n}
let state=null,properties=[],busy=false
function translate(){document.documentElement.lang=locale==='zh'?'zh-Hans':locale;by('locale').value=locale;document.querySelectorAll('[data-i]').forEach(n=>n.textContent=t(n.dataset.i));if(state)render(state)}
by('locale').onchange=()=>{locale=by('locale').value;try{localStorage.setItem('sala-customer-language',locale)}catch{}translate()}
const notice=k=>by('notice').textContent=t(k)
async function request(path,method='GET',body){const r=await fetch(API+path,{method,credentials:'same-origin',cache:'no-store',headers:body?{'Content-Type':'application/json'}:{},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(15000)});const data=await r.json();if(!r.ok){const e=Error(data.error);e.status=r.status;throw e}return data}
function today(){return new Date(Date.now()+7*3600000).toISOString().slice(0,10)}
const nights=item=>Math.round((Date.parse(item.departure)-Date.parse(item.arrival))/86400000)
const propertyName=id=>'Sala Lan Anh Hotel '+id
function seedCart(){
 const q=new URLSearchParams(location.search)
 const fields={hotel:q.get('hotel'),arrival:q.get('arrival')||q.get('checkin'),departure:q.get('departure')||q.get('checkout'),adults:q.get('adults'),rooms:q.get('rooms')}
 // Preserve only non-PII stay selections across OAuth redirect, no tokens/customer data.
 if(fields.hotel&&properties.includes(Number(fields.hotel))){try{sessionStorage.setItem('sala-customer-prefill',JSON.stringify(fields))}catch{}}
 let seed=fields
 if(!fields.hotel){try{seed=JSON.parse(sessionStorage.getItem('sala-customer-prefill'))||fields}catch{}}
 if(properties.includes(Number(seed.hotel)))by('hotel').value=String(Number(seed.hotel))
 for(const k of ['arrival','departure'])if(/^\d{4}-\d{2}-\d{2}$/.test(seed[k]||'')&&seed[k]>=today())by(k).value=seed[k]
 for(const k of ['adults','rooms'])if(/^\d{1,3}$/.test(seed[k]||''))by(k).value=seed[k]
}
function render(data){
 state=data
 by('login').hidden=true;by('dashboard').hidden=false
 by('greeting').textContent=data.profile.name||data.profile.email
 by('verifiedEmail').textContent=data.profile.email
 by('profileName').value=data.profile.name;by('profileEmail').value=data.profile.email;by('profilePhone').value=data.profile.phone
 const rows=by('cartList');rows.replaceChildren()
 let totals=0
 for(const item of data.cart){const days=nights(item);totals+=days*item.rooms
  const row=el('article',undefined,'cartEntry'),info=el('div')
  info.append(el('strong',propertyName(item.property)),el('p',item.arrival+' → '+item.departure),el('p',days+' '+t('nights')+' · '+item.rooms+' × '+days+' = '+days*item.rooms+' '+t('roomNights'),'muted'))
  const remove=el('button',t('remove'),'secondary');remove.type='button';remove.onclick=()=>action(async()=>render(await request('/cart/'+encodeURIComponent(item.id),'DELETE')),'removed');row.append(info,remove);rows.append(row)
 }
 if(!data.cart.length)rows.append(el('p',t('empty'),'muted'))
 by('cartSummary').textContent=data.cart.length+' '+t('items')+' · '+totals+' '+t('roomNights')
 by('history').textContent=t('historyClosed')
}
async function action(fn,success){if(busy)return;busy=true;const buttons=[...document.querySelectorAll('#dashboard button:not(:disabled)')];buttons.forEach(b=>b.disabled=true);try{await fn();notice(success)}catch(e){if(e.status===401){state=null;by('dashboard').hidden=true;by('login').hidden=false}notice('error')}finally{busy=false;buttons.forEach(b=>b.disabled=false)}}
by('profileForm').onsubmit=e=>{e.preventDefault();action(async()=>render(await request('/profile','PUT',{name:by('profileName').value.trim(),phone:by('profilePhone').value.trim()})),'saved')}
by('cartForm').onsubmit=e=>{e.preventDefault();if(by('departure').value<=by('arrival').value){notice('error');return}
 action(async()=>{render(await request('/cart','POST',{property:Number(by('hotel').value),arrival:by('arrival').value,departure:by('departure').value,adults:Number(by('adults').value),rooms:Number(by('rooms').value)}));try{sessionStorage.removeItem('sala-customer-prefill')}catch{}},'added')}
by('arrival').onchange=()=>{by('departure').min=by('arrival').value||today();if(by('departure').value<=by('arrival').value)by('departure').value=''}
async function end(deleteIt){await request(deleteIt?'/account':'/logout',deleteIt?'DELETE':'POST',deleteIt?{confirm:true}:undefined);state=null;by('dashboard').hidden=true;by('profileForm').reset();by('cartList').replaceChildren();by('greeting').textContent='';by('verifiedEmail').textContent='';try{sessionStorage.removeItem('sala-customer-prefill')}catch{}by('login').hidden=false}
by('logout').onclick=()=>action(()=>end(false),'signedOut')
by('deleteAccount').onclick=()=>{if(confirm(t('confirmDelete')))action(()=>end(true),'deleted')}
;(async()=>{
 translate();by('arrival').min=today();by('departure').min=today()
 try{
  const config=await request('/config');properties=Array.isArray(config.properties)?config.properties.filter(n=>[10,12,16].includes(n)):[]
  by('hotel').replaceChildren(...properties.map(id=>new Option(propertyName(id),String(id))))
  seedCart()
  if(!config.enabled){by('login').hidden=false;notice('disabled');return}
  by('googleLogin').disabled=false
  try{render(await request('/me'));await request('/bookings');by('notice').textContent=''}
  catch(e){by('login').hidden=false;by('dashboard').hidden=true;if(e.status===401){by('notice').textContent='';if(new URLSearchParams(location.search).get('auth')==='failed')notice('authError')}else notice('error')}
 }catch{by('login').hidden=false;notice('disabled')}
})()
