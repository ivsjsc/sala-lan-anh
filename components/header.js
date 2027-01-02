document.body.insertAdjacentHTML('afterbegin','<header><a class="brand" href="#top"><img src="/sala5.jpg" alt=""><span>SALA LAN ANH<small>HOTEL & VILLAS</small></span></a><nav id="siteNav"></nav><div class="actions"><label class="language"><span aria-hidden="true"></span><select id="lang"><option value="vi" lang="vi">Tiếng Việt</option><option value="zh" lang="zh-Hans">简体中文</option><option value="en" lang="en">English</option></select></label><a class="cta" href="#book" id="bookNow"></a><button id="menu" aria-controls="siteNav" aria-expanded="false" aria-label="Menu">☰</button></div></header>')
const header=$('header')
const marks=['M4 10h15v3a7 7 0 0 1-7 7h-1a7 7 0 0 1-7-7zM19 11h1a3 3 0 0 1-2 6M3 22h18M8 7q-2-2 0-5M13 7q-2-2 0-5','M2 21v-9h20v9M4 12V5h16v7M7 12V9h10v3M2 17h20M12 9v3','M12 20Q2 21 2 10Q10 11 12 20Q22 21 22 10Q14 11 12 20M12 18Q5 10 12 3Q19 10 12 18M6 21h12','M3 19l6-6m-4 8 6-6M8 13Q4 9 10 4Q15 0 20 5Q24 10 18 15Q14 19 10 15ZM3 19l2 2M15 19a3 3 0 1 0 6 0a3 3 0 1 0-6 0','M3 8h18l1 13H2zM8 11V6a4 4 0 0 1 8 0v5','M2 7H22V21H2ZM8 7V3H16V7M2 12Q12 16 22 12M12 12V16']
function renderHeader(){
 header.querySelector('.brand').href=homeLink('top')
 const names=serviceNames()
 const current=page||'index'
 const corporate=typeof segments==='function'
 const hotelKey='khach-san'
 const hotelNav='<a class="hotelPriority" href="'+pageUrl(hotelKey)+'" '+(page===hotelKey?'aria-current="page"':'')+'>'+names[sections.indexOf(hotelKey)]+'</a>'
 const discoverLinks=sections.map((key,i)=>key===hotelKey?'':'<a href="'+pageUrl(key)+'">'+names[i]+'</a>').join('')+'<a href="'+pageUrl('resort')+'">'+resorts.label()+' '+resorts.year+'</a>'

 $('#explore').innerHTML='<div class="choices">'+sections.map((key,i)=>'<a href="'+pageUrl(key)+'" '+(key===page?'aria-current="page"':'')+'><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+marks[i]+'"/></svg>'+names[i]+'</a>').join('')+'</div>'
 if(!page)$('#explore').insertAdjacentHTML('afterbegin',`
  <a class="businessSpot" href="${pageUrl('corporate-stays')}">
   <span><small>LONG THÀNH · NHƠN TRẠCH</small><strong>${corporateTitle()}</strong>
   <span>${t('Chọn khách sạn và yêu cầu báo giá cho đoàn','Find a hotel and request a group quote','选择酒店并咨询团队住宿报价')} →</span></span>
  </a>`)
 $('nav').innerHTML='<a href="'+homeLink('top')+'">'+t('Trang chủ','Home','首页')+'</a>'+hotelNav+'<details class="discover"><summary>'+t('Khám phá','Explore','探索')+icon(3)+'</summary><div>' +discoverLinks+partnershipLink()+'<a href="'+pageUrl('dong-hanh')+'" '+(page==='dong-hanh'?'aria-current="page"':'')+'>'+t('Đồng hành · Tuyển dụng','Careers','加入我们')+'</a>'+'<a href="'+homeLink('gallery')+'">'+t('Thư viện ảnh','Gallery','相册')+'</a><a href="'+pageUrl('help-center')+'">'+t('Trung tâm trợ giúp','Help Center','帮助中心')+'</a></div></details>'+
  aboutLink()+'<a href="'+pageUrl('tin-tuc')+'" '+(page==='tin-tuc'?'aria-current="page"':'')+'>'+t('Tin tức','News','新闻')+'</a>'+
  '<a href="'+pageUrl('resort')+'" '+(page==='resort'?'aria-current="page"':'')+'>'+resorts.label()+'</a>'+
  ['services','locations','contact'].map((key,i)=>'<a href="'+(key==='contact'?'#contact':homeLink(key))+'">'+t(['Tiện ích','Chi nhánh','Liên hệ'],['Amenities','Locations','Contact'],['设施','分店','联系我们'])[i]+'</a>').join('')
 for(const a of all('#siteNav a')){
  const target=a.getAttribute('href').split('?')[0]
  if(target===current+'.html'||(!page&&target==='#top'))a.setAttribute('aria-current','page')
  if(corporate&&target==='corporate-stays.html')a.classList.add('activeGroup')
 }
 $('.discover').classList.toggle('activeGroup',corporate||!!$('.discover a[aria-current]'))
 $('nav').setAttribute('aria-label',t('Điều hướng chính','Main navigation','主导航'))
 $('#bookNow').href=homeLink('book')
 $('.language span').innerHTML=icon(6)+t('VI','EN','中文')+icon(3)
 $('#lang').value=language
 $('#lang').setAttribute('aria-label',t('Ngôn ngữ','Language','语言'))
 $('#menu').setAttribute('aria-label',t('Trình đơn','Menu','菜单'))
 $('#bookNow').textContent=t('Hỏi phòng','Enquire about rooms','客房咨询')


}
function dismissNavigation(e){
 if(!header.contains(e.target)||e.target.closest('.language,.brand,#bookNow'))setMenu(false)
 else if(!e.target.closest('.discover'))$('.discover').open=false
}
document.addEventListener('click',dismissNavigation)
document.addEventListener('focusin',dismissNavigation)
matchMedia('(max-width:1150px)').addEventListener('change',()=>setMenu(false))
function setMenu(open){
 header.classList.toggle('open',open)
 $('#menu').setAttribute('aria-expanded',String(open))
 if(!open)$('.discover').open=false
}
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return
 if(header.classList.contains('open'))$('#menu').focus()
 else if($('.discover').open)$('.discover summary').focus()
 setMenu(false)
})
$('#menu').onclick=e=>{
 const open=!header.classList.contains('open')
 setMenu(open)
 if(open&&e.detail===0)$('nav a').focus()
}
header.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)})
$('#lang').onchange=e=>{
 setMenu(false)
 language=e.target.value
 try{localStorage.setItem(languageKey,language)}catch{}
 const url=new URL(location.href)
 url.searchParams.set('lang',language)
 try{history.replaceState(history.state,'',url)}catch{}
 renderSite()
}
function updateHeader(){header.classList.toggle('dark',!!page||scrollY>35)}
window.addEventListener('scroll',updateHeader)
updateHeader()
