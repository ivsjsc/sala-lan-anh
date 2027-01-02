document.body.insertAdjacentHTML('afterbegin','<header class="siteHeader dark" aria-label="Sala Lan Anh"><a class="brand" href="#top"><img src="/sala5.jpg" alt=""><span>SALA LAN ANH<small>HOTEL & VILLAS</small></span></a><nav id="siteNav"></nav><div class="actions"><label class="language"><span aria-hidden="true"></span><select id="lang"><option value="vi" lang="vi">Tiếng Việt</option><option value="zh" lang="zh-Hans">简体中文</option><option value="en" lang="en">English</option></select></label><a class="cta" href="#book" id="bookNow"></a><button id="menu" aria-controls="siteNav" aria-expanded="false" aria-label="Menu">☰</button></div></header>')
const header=$('body > header.siteHeader')
const standaloneHeader=document.body.classList.contains('helpPage')||document.body.classList.contains('policyPage')
const marks=['M4 10h15v3a7 7 0 0 1-7 7h-1a7 7 0 0 1-7-7zM19 11h1a3 3 0 0 1-2 6M3 22h18M8 7q-2-2 0-5M13 7q-2-2 0-5','M2 21v-9h20v9M4 12V5h16v7M7 12V9h10v3M2 17h20M12 9v3','M12 20Q2 21 2 10Q10 11 12 20Q22 21 22 10Q14 11 12 20M12 18Q5 10 12 3Q19 10 12 18M6 21h12','M3 19l6-6m-4 8 6-6M8 13Q4 9 10 4Q15 0 20 5Q24 10 18 15Q14 19 10 15ZM3 19l2 2M15 19a3 3 0 1 0 6 0a3 3 0 1 0-6 0','M3 8h18l1 13H2zM8 11V6a4 4 0 0 1 8 0v5','M2 7H22V21H2ZM8 7V3H16V7M2 12Q12 16 22 12M12 12V16']
function renderHeader(){
 header.querySelector('.brand').href=homeLink('top')
 const names=serviceNames()
 const current=page||'index'
 const corporate=typeof segments==='function'
 const hotelKey='khach-san'
 const hotelNav='<a class="hotelPriority" href="'+pageUrl(hotelKey)+'" '+(page===hotelKey?'aria-current="page"':'')+'>'+names[sections.indexOf(hotelKey)]+'</a>'
 const policyNames=[
 ['chinh-sach-bao-mat',t('Bảo mật dữ liệu','Privacy policy','隐私政策')],
 ['dieu-kien-dat-phong',t('Điều kiện đặt phòng','Booking terms','预订条款')],
 ['gia-va-thanh-toan',t('Giá và thanh toán','Rates & payment','价格及付款')],
 ['huy-phong-va-hoan-tien',t('Hủy phòng và hoàn tiền','Cancellation & refunds','取消及退款')],
 ['giai-quyet-khieu-nai',t('Giải quyết khiếu nại','Complaints','投诉处理')]
 ]
 const policyNav='<details class="discover policyDiscover"><summary>'+t('Chính sách','Policies','政策')+icon(3)+'</summary><div>'+policyNames.map(([key,label])=>'<a href="'+pageUrl(key)+'" '+(page===key?'aria-current="page"':'')+'>'+label+'</a>').join('')+'</div></details>'
 const discoverLinks=sections.map((key,i)=>key===hotelKey?'':'<a href="'+pageUrl(key)+'">'+names[i]+'</a>').join('')+'<a href="'+pageUrl('resort')+'">'+resorts.label()+' '+resorts.year+'</a>'

 if($('#explore'))$('#explore').innerHTML='<div class="choices">'+sections.map((key,i)=>'<a href="'+pageUrl(key)+'" '+(key===page?'aria-current="page"':'')+'><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+marks[i]+'"/></svg>'+names[i]+'</a>').join('')+'</div>'
 if(!page&&$('#explore'))$('#explore').insertAdjacentHTML('afterbegin',`
  <a class="businessSpot" href="${pageUrl('corporate-stays')}">
   <span><small>LONG THÀNH · NHƠN TRẠCH</small><strong>${corporateTitle()}</strong>
   <span>${t('Chọn khách sạn và yêu cầu báo giá cho đoàn','Find a hotel and request a group quote','选择酒店并咨询团队住宿报价')} →</span></span>
  </a>`)
 $('#siteNav').innerHTML='<a href="'+homeLink('top')+'">'+t('Trang chủ','Home','首页')+'</a>'+hotelNav+'<details class="discover"><summary>'+t('Khám phá','Explore','探索')+icon(3)+'</summary><div>' +discoverLinks+partnershipLink()+'<a href="'+pageUrl('dong-hanh')+'" '+(page==='dong-hanh'?'aria-current="page"':'')+'>'+t('Đồng hành · Tuyển dụng','Careers','加入我们')+'</a>'+'<a href="'+homeLink('gallery')+'">'+t('Thư viện ảnh','Gallery','相册')+'</a><a href="'+pageUrl('help-center')+'">'+t('Trung tâm trợ giúp','Help Center','帮助中心')+'</a><a href="/tai-khoan?lang='+language+'">'+t('Tài khoản & giỏ lưu trú','Account & saved stays','账户及住宿收藏')+'</a></div></details>'+
  aboutLink()+'<a href="'+pageUrl('tin-tuc')+'" '+(page==='tin-tuc'?'aria-current="page"':'')+'>'+t('Tin tức','News','新闻')+'</a>'+
  '<a href="'+pageUrl('resort')+'" '+(page==='resort'?'aria-current="page"':'')+'>'+resorts.label()+'</a>'+
  policyNav+['services','locations','contact'].map((key,i)=>'<a href="'+(key==='contact'?(standaloneHeader?(document.body.classList.contains('helpPage')?'#support':homeLink('contact')):'#contact'):homeLink(key))+'">'+t(['Tiện ích','Chi nhánh','Liên hệ'],['Amenities','Locations','Contact'],['设施','分店','联系我们'])[i]+'</a>').join('')
 for(const a of all('#siteNav a')){
  const target=new URL(a.getAttribute('href'),location.origin).pathname
  if(target==='/'+current||(!page&&a.getAttribute('href')==='#top'))a.setAttribute('aria-current','page')
  if(corporate&&target==='/corporate-stays')a.classList.add('activeGroup')
 }
 $('#siteNav .discover:not(.policyDiscover)').classList.toggle('activeGroup',corporate||!!$('#siteNav .discover:not(.policyDiscover) a[aria-current]'))
 $('.policyDiscover').classList.toggle('activeGroup',policyNames.some(([key])=>key===page))
 $('#siteNav').setAttribute('aria-label',t('Điều hướng chính','Main navigation','主导航'))
 $('#bookNow').href=homeLink('book')
 $('.language span').innerHTML=icon(6)+t('VI','EN','中文')+icon(3)
 $('#lang').value=language
 $('#lang').setAttribute('aria-label',t('Ngôn ngữ','Language','语言'))
 $('#menu').setAttribute('aria-label',t('Trình đơn','Menu','菜单'))
 $('#bookNow').textContent=t('Hỏi phòng','Room enquiry','客房咨询')
 header.lang=t('vi','en','zh-Hans')


}
function dismissNavigation(e){
 if(!header.contains(e.target)||e.target.closest('.language,.brand,#bookNow'))setMenu(false)
 else for(const group of all('#siteNav details.discover'))if(!group.contains(e.target))group.open=false
}
document.addEventListener('click',dismissNavigation)
document.addEventListener('focusin',dismissNavigation)
matchMedia('(max-width:1320px)').addEventListener('change',()=>setMenu(false))
function setMenu(open){
 header.classList.toggle('open',open)
 $('#menu').setAttribute('aria-expanded',String(open))
 if(!open)for(const group of all('#siteNav details.discover'))group.open=false
}
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return
 if(header.classList.contains('open'))$('#menu').focus()
 else $('#siteNav details[open] summary')?.focus()
 setMenu(false)
})
$('#menu').onclick=e=>{
 const open=!header.classList.contains('open')
 setMenu(open)
 if(open&&e.detail===0)$('#siteNav a').focus()
}
header.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)})
$('#lang').onchange=e=>{
 setMenu(false)
 language=e.target.value
 try{localStorage.setItem(languageKey,language)}catch{}
 const url=new URL(location.href)
 url.searchParams.set('lang',language)
 // News locale changes must navigate to the actual translated SSR route so
 // canonical/OG/article text stay aligned. Standalone help and policies reload
 // their own language shell; legal body remains authoritative Vietnamese.
 if(page==='tin-tuc'||standaloneHeader){if(language==='vi')url.searchParams.delete('lang');location.assign(url.href);return}
 try{history.replaceState(history.state,'',url)}catch{}
 renderSite()
}
function updateHeader(){header.classList.add('dark')}
window.addEventListener('scroll',updateHeader)
updateHeader()

if(standaloneHeader){renderHeader();document.body.classList.add('unifiedHeaderReady')}
