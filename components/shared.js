const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const page=document.body.dataset.page
const initialSeo={title:document.title,description:$('meta[name=description]')?.content}
const intentData=$('#pageIntentData')?JSON.parse($('#pageIntentData').textContent):null
const params=new URLSearchParams(location.search)
const languages=['vi','zh','en']
const languageKey='sala.language'
let language=params.get('lang')
if(language==='zh-CN'||language==='zh-Hans')language='zh'
if(!languages.includes(language)){
 try{language=localStorage.getItem(languageKey)}catch{}
 if(!languages.includes(language))language='vi'
}
const t=(vi,en,zh)=>language==='zh'?zh:language==='en'?en:vi
const paths=['M20 10Q20 16 12 22Q4 16 4 10A8 8 0 1 1 20 10M15 10A3 3 0 1 1 9 10A3 3 0 1 1 15 10','M4 5H20V21H4ZM8 3V7M16 3V7M4 10H20M8 14H10M14 14H16M8 17H10','M16 8A4 4 0 1 1 8 8A4 4 0 1 1 16 8M4 21V19Q4 14 12 14T20 19V21','M6 9L12 15L18 9','M15 5L8 12L15 19','M9 5L16 12L9 19','M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M2 12H22M12 2Q3 12 12 22Q21 12 12 2','M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L21 21']
const icon=i=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[i]+'"/></svg>'
const regions=['Long Thành','Nhơn Trạch']
const branches=[
 [3,0,'Nguyễn Hữu Cảnh',''],
 [10,0,'8.8-8.9-8.10 · STC Long Thành','BGD6ripibrAuuYeB8'],
 [12,0,'LKP 2.1-2.2-2.3 · STC Long Thành','MWB5gpTjsbGW32xT9'],
 [16,0,'LKP 20.1-20.2-20.3 · STC, Bình Sơn 2','ix4z387X87AbWHEKA'],
 [18,0,'LKP 8.5 · STC, Thanh Bình','BoPKwPvVXZbmA91h9'],
 [1,1,'Phước An','https://g.page/salalananh?share'],
 [5,1,'20–21 Huỳnh Văn Nghệ, Hiệp Phước','bGiqcTNFMLN72CXz7'],
 [6,1,'B1-B2-B3 · Thăng Long Home, ĐT25B','AcBk1G74hmM9svwv8'],
 [8,1,'B1-B2-B3, C36-C37-C38 · Thăng Long Home, ĐT25B','AcBk1G74hmM9svwv8'],
 [11,1,'366 Nguyễn Văn Ký, Phước An','dfS9EYP55h6U8D2W8']
]
// Owner-confirmed temporary renovation status. Reopening: update this shared list, the static homepage/franchise copy and the status QA together.
const renovatingBranchIds=Object.freeze([3,1,5,6,8,11,18])
const isRenovating=id=>renovatingBranchIds.includes(Number(id))
const renovationLabel=id=>Number(id)===3?t('Tạm ngừng nhận đặt phòng để sửa chữa','Temporarily closed for renovation','暂停预订以进行维修'):t('Đang nâng cấp','Under renovation','升级改造中')
const renovationNote=id=>Number(id)===3?t('Hotel 03 tạm ngừng nhận đặt phòng để sửa chữa. Chưa công bố ngày mở lại; vui lòng liên hệ lễ tân hoặc chọn cơ sở khác.','Hotel 03 is temporarily closed for renovation. A reopening date has not been announced; contact reception or choose another hotel.','3号酒店因维修暂时停止接受预订，恢复日期尚未公布。请联系前台或选择其他酒店。'):t('Khách sạn đang sửa chữa và nâng cấp, tạm ngừng nhận yêu cầu đặt phòng trên website. Vui lòng liên hệ lễ tân để được hỗ trợ.','This hotel is under renovation and is not accepting website booking enquiries for now. Please contact reception for assistance.','该酒店正在升级改造，官网暂时停止接受该酒店的预订咨询。如需帮助，请联系前台。')
const branchStatusBadge=id=>isRenovating(id)?'<span class="branchStatus">'+renovationLabel(id)+'</span>':''
const branchStatusClass=id=>isRenovating(id)?' propertyRenovating':''
const buildingFloors=id=>[10,16].includes(Number(id))?t('4 tầng (1 trệt và 3 lầu)','4 floors (ground floor + floors 1–3)','4 层（地面层及楼上 1–3 层）'):Number(id)===12?t('4 tầng (tầng 1–4)','4 floors (floors 1–4)','4 层（第 1–4 层）'):''
// Only public identity titles are overlaid; stable IDs, locations, pins and closures stay local.
let sharedPropertyNames=null,sharedNamesRequest=null,sharedAmenityPayload=null,sharedAmenityModule=null
const escapeNameHtml=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const branchTitle=(b,format='short')=>{
 const title=sharedPropertyNames?.get(String(b[0]))||(format==='brand'?'Sala Lan Anh Hotel '+String(b[0]).padStart(2,'0'):'Hotel '+b[0])
 const displayTitle=title.replace(/\bSaLa\b/g,'Sala')
 return format==='full'?displayTitle+' · '+regions[b[1]]:displayTitle
}
const nameOf=b=>branchTitle(b,'full')
const propertyNameMarkup=(b,format='short')=>'<span data-sala-property-name="'+b[0]+'" data-name-format="'+format+'">'+escapeNameHtml(branchTitle(b,format))+'</span>'
function validateSharedPropertyNames(payload){
 const d=payload?.directory,ids=branches.map(b=>String(b[0]))
 if(payload?.schemaVersion!==1||!d||!Array.isArray(d.ids)||d.ids.length!==ids.length||new Set(d.ids).size!==ids.length||!ids.every(id=>d.ids.includes(id))||!['legacy-verified','website-reviewed'].includes(d.dataState?.identity)||!d.titles||typeof d.titles!=='object'||Array.isArray(d.titles)||Object.keys(d.titles).length!==ids.length)return null
 const names=new Map()
 for(const id of ids){
  const title=d.titles[id]
  if(typeof title!=='string'||!title.trim()||title.length>100||/[\x00-\x1f\x7f]/.test(title))return null
  names.set(id,title.trim())
 }
 return names
}
function refreshSharedPropertyNames(){
 for(const node of all('[data-sala-property-name]')){
  const b=branches.find(b=>String(b[0])===node.dataset.salaPropertyName)
  if(b)node.textContent=branchTitle(b,node.dataset.nameFormat)
 }
 for(const button of all('[data-find]')){
  const b=branches.find(b=>String(b[0])===button.dataset.find)
  if(b)button.setAttribute('aria-label',findTitle(b))
 }
 for(const button of all('[data-hotel-photo][data-photo-index]')){
  const b=branches.find(b=>String(b[0])===button.dataset.hotelPhoto),caption=button.querySelector('span')
  if(b&&caption)button.setAttribute('aria-label',branchTitle(b,'brand')+' · '+caption.textContent)
 }
 for(const option of all('select[data-location] option')){
  const b=branches.find(b=>String(b[0])===option.value)
  if(b)option.textContent=nameOf(b)+' · '+b[2]+(isRenovating(b[0])?' · '+renovationLabel(b[0]):'')
 }
 for(const node of all('[data-sala-find-title]')){
  const b=branches.find(b=>String(b[0])===node.dataset.salaFindTitle)
  if(b)node.textContent=findTitle(b)
 }
 if(typeof refreshHomePropertyNames==='function')refreshHomePropertyNames()
}
function amenitySummaryMarkup(b){return '<small class="salaAmenitySummary" data-sala-amenity-summary="'+b[0]+'">'+t('Tiện ích: Chưa xác minh','Amenities: Not verified','设施：未核实')+'</small>'}
async function refreshSharedAmenities(){
 try{
  sharedAmenityModule??=import('/components/amenity-catalog.js')
  const m=await sharedAmenityModule,locale=m.amenityLocale(language),copy=m.AMENITY_TEXT[locale]
  let catalog
  try{if(sharedAmenityPayload)catalog=m.verifyAmenityCatalog(sharedAmenityPayload)}catch{}
  for(const n of all('[data-sala-amenity-summary]')){
   const c=m.amenitySummary(m.amenityProperty(catalog,n.dataset.salaAmenitySummary))
   n.textContent=c.yes?c.yes+' '+copy.available:copy.unknown
  }
  for(const host of all('[data-sala-amenity-panel]')){
   const id=host.dataset.salaAmenityPanel,row=m.amenityProperty(catalog,id),counts=m.amenitySummary(row)
   const create=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
   const labels={yes:copy.yes,no:copy.no,'not-applicable':copy.na,unknown:copy.unknown}
   const line=item=>{const d=create('div',undefined,'salaAmenityRow');d.dataset.status=row.statuses[item.id];d.append(create('span',item.label[locale]),create('b',labels[row.statuses[item.id]]));if(row.notes[item.id])d.append(create('small',row.notes[item.id][locale]));return d}
   const known=m.AMENITY_GROUPS.flatMap(g=>g.items).filter(x=>row.statuses[x.id]!=='unknown')
   const oldExpanded=host.querySelector('.salaAmenityAll')?.open??false,expanded=new Set([...host.querySelectorAll('details[data-group][open]')].map(x=>x.dataset.group))
   host.replaceChildren(create('h3',copy.heading),create('p',counts.yes+counts.no+counts['not-applicable']+'/150 '+copy.confirmed+' · '+counts.unknown+' '+copy.pending,'salaAmenityTotals'))
   if(!catalog)host.append(create('p',copy.unavailable,'salaAmenityNotice'))
   host.append(create('p',copy.room,'salaAmenityNotice'))
   if(known.length){const verified=create('div',undefined,'salaAmenityVerified');for(const item of known)verified.append(line(item));host.append(verified)}
   const full=create('details',undefined,'salaAmenityAll');full.open=oldExpanded
   full.append(create('summary',copy.full))
   for(const group of m.AMENITY_GROUPS){const d=create('details',undefined,'salaAmenityGroup');d.dataset.group=group.id;d.open=expanded.has(group.id);d.append(create('summary',group.label[locale]+' · '+group.items.length));for(const item of group.items)d.append(line(item));full.append(d)}
   host.append(full)
  }
  for(const n of all('[data-legacy-amenity-reference]'))n.hidden=!!catalog
 }catch{/* Static UI continues with explicit not-verified wording. */}
}
function mountAmenityPanel(parent,id){
 const host=document.createElement('section');host.className='salaAmenityPanel';host.dataset.salaAmenityPanel=id
 host.textContent=t('Tiện ích: Chưa xác minh','Amenities: Not verified','设施：未核实')
 parent.append(host);void refreshSharedAmenities()
}
function loadSharedPropertyNames(){
 if(sharedNamesRequest)return sharedNamesRequest
 sharedNamesRequest=(async()=>{
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),3500)
  try{
   const r=await fetch('https://zalo.salalananh.com/api/public/directory',{method:'GET',credentials:'omit',redirect:'error',cache:'no-store',headers:{Accept:'application/json'},signal:controller.signal})
   if(!r.ok||!/^application\/json(?:;|$)/i.test(r.headers.get('content-type')||''))return false
   const reader=r.body?.getReader();if(!reader)return false
   const decoder=new TextDecoder(),parts=[];let length=0
   for(;;){const {done,value}=await reader.read();if(done)break;length+=value.length;if(length>900000){await reader.cancel();return false}parts.push(decoder.decode(value,{stream:true}))}
   parts.push(decoder.decode());const payload=JSON.parse(parts.join('')),names=validateSharedPropertyNames(payload)
   if(!names)return false
   sharedPropertyNames=names;sharedAmenityPayload=payload.directory.amenityCatalog??null;refreshSharedPropertyNames();void refreshSharedAmenities();return true
  }catch{return false}finally{clearTimeout(timer)}
 })()
 return sharedNamesRequest
}
// Hotel 16 staff confirmed the property has no convenience store. Other services are not implied.
const hotel16NoStoreNote=()=>t('Hotel 16 không có cửa hàng tiện lợi trong khuôn viên.','Hotel 16 has no on-site convenience store.','16 号酒店内没有便利店。')
const noVerifiedPropertyPhoto=()=>t('Chưa có ảnh được xác minh riêng cho chi nhánh này.','No verified photos for this property yet.','暂无该分店的已核实照片。')

const outgoing=(url,text,cls='')=>'<a class="'+cls+'" href="'+url+'" target="_blank" rel="noopener noreferrer">'+text+'</a>'
const sections=['sala-coffee','khach-san','massage','lan-anh-club-pickleball','mua-sam','corporate-stays']
const aboutTitle=()=>t('Về chúng tôi','About us','关于我们')
const partnershipTitle=()=>t('Hợp tác - Thương mại','Partnerships & Trade','合作与商务')
const aboutLink=()=>'<a href="'+pageUrl('ve-chung-toi')+'" '+(page==='ve-chung-toi'?'aria-current="page"':'')+'>'+aboutTitle()+'</a>'
const partnershipLink=()=>'<a href="'+pageUrl('hop-tac-thuong-mai')+'" '+(page==='hop-tac-thuong-mai'||page==='nhuong-quyen'?'aria-current="page"':'')+'>'+partnershipTitle()+'</a>'
const corporateTitle=()=>t('Lưu trú chuyên gia & doanh nghiệp','Corporate & Expert Stays','企业及专家住宿')
const serviceNames=()=>[t('Lan Anh Coffee & Nhà hàng','Lan Anh Coffee & Restaurant','Lan Anh 咖啡厅与餐厅'),t('Khách sạn','Hotels','酒店'),...(language==='zh'?['Lan Anh 美容中心','Lan Anh 匹克球俱乐部','Lan Anh 便利店']:['Lan Anh Beauty Center','Lan Anh Club Pickleball','Lan Anh Mart']),corporateTitle()]

function pageUrl(key,hotelId){
 const query=new URLSearchParams()
 if(language!=='vi')query.set('lang',language)
 if(hotelId)query.set('hotel',hotelId)
 return (key==='index'?'/':'/'+key)+(query.size?'?'+query:'')
}
const homeLink=id=>(page?pageUrl('index'):'')+'#'+id
const bookingLink=id=>isRenovating(id)?null:(page?pageUrl('index',id)+'#book':'#book')
const resorts={
 year:2027,
 projects:[{id:'long-an',name:'Long An Resort'},{id:'phu-my',name:'Phú Mỹ Resort'}],
 label:()=>t('Resort','Resorts','度假村'),
 opening:()=>t('Dự kiến khai trương năm ','Expected to open in ','预计于 ')+resorts.year+t('','',' 年开业'),
 goal:()=>t('Resort hướng tới hạng 4 sao','Resorts targeting a four-star rating','以四星级为目标的度假村')
}
const sectionLinks=()=>sections.map((key,i)=>'<a href="'+pageUrl(key)+'">'+serviceNames()[i]+'</a>').join('')+
 '<a href="'+pageUrl('resort')+'">'+resorts.label()+' '+resorts.year+'</a>'
const columns=foot=>regions.map((region,k)=>'<div><h3>'+region+'</h3>'+branches.filter(b=>b[1]===k).map(b=>{
 const [id,,address,short]=b
 const map=branchMap(b)
 const identity='<strong>'+propertyNameMarkup(b)+'</strong><span>'+address+'</span>'+branchStatusBadge(id)
 const title=isRenovating(id)?'<div class="branchIdentity">'+identity+'</div>':'<a class="branchIdentity" href="'+bookingLink(id)+'" data-hotel="'+id+'">'+identity+'</a>'
 return '<div class="branchRow'+branchStatusClass(id)+'" data-property-id="'+id+'">'+title+outgoing(map,'<span aria-label="Google Maps · Hotel '+id+'">'+icon(0)+'</span>'+(foot?'':' Maps'),'pin')+findButton(b)+'</div>'
 }).join('')+'</div>').join('')

function renderSite(){
 document.documentElement.lang=t('vi','en','zh-Hans')
 renderHeader()
 renderFooter()
 renderContact()
 render()
 renderPageIntent()
 updateMetadata()
 void loadSharedPropertyNames();void refreshSharedAmenities()
}

// The static Vietnamese topic is visible as a no-JS fallback. The same content is rendered here in the chosen UI language.
function renderPageIntent(){
 if(!intentData)return
 $('#pageIntentContext')?.remove()
 const section=document.createElement('section')
 section.id='pageIntentContext';section.className='seoIntent';section.setAttribute('aria-labelledby','pageIntentHeading')
 const heading=document.createElement('h2');heading.id='pageIntentHeading';heading.textContent=t(...intentData.heading);section.append(heading)
 for(const paragraph of intentData.paragraphs){const p=document.createElement('p');p.textContent=t(...paragraph);section.append(p)}
 const related=document.createElement('div');related.className='seoIntentLinks';related.setAttribute('aria-label',t('Xem thêm','Explore more','查看更多'))
 for(const item of intentData.links){const link=document.createElement('a');link.href=pageUrl(item.key);link.textContent=t(...item.label);related.append(link)}
 section.append(related)
 if(intentData.sources.length){const p=document.createElement('p');p.className='seoIntentSource';for(const item of intentData.sources){const link=document.createElement('a');link.href=item.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent=t(...item.label)+' ↗';p.append(link)}section.append(p)}
 $('main').append(section)
}

function updateMetadata(){
 // News shares are fixed server-rendered canonical metadata; UI translations are view preferences.
 if(page==='tin-tuc')return
 const meta=$('meta[name="description"]')
 if(!page){
  document.title=t(initialSeo.title,'Sala Lan Anh Hotel & Villas | Hotels in Đồng Nai','Sala Lan Anh Hotel & Villas | 同奈省酒店')
  meta.content=t(initialSeo.description,'Official Sala Lan Anh Hotel & Villas website. Browse hotels, villas and services in Long Thành and Nhơn Trạch, Đồng Nai. Call reception at 0898 682 868.','Sala Lan Anh Hotel & Villas 官方网站。查看同奈省隆城和仁泽的酒店、别墅及服务。前台电话 0898 682 868。')
 }
 // The static Vietnamese HTML is the one indexable canonical. Client translations are view preferences.
 if(intentData){document.title=t(...intentData.title);meta.content=t(...intentData.description)}
 if(language==='vi'){document.title=initialSeo.title;meta.content=initialSeo.description}
 const canonical=$('link[rel="canonical"]')
 $('meta[property="og:url"]').content=canonical.href
 $('meta[property="og:title"]').content=document.title
 $('meta[property="og:description"]').content=meta.content
 $('meta[property="og:locale"]').content=t('vi_VN','en_US','zh_CN')
}

const destination=b=>'Sala Lan Anh Hotel '+b[0]+', '+b[2]+', '+regions[b[1]]+', Đồng Nai'
const branchMap=b=>b[3].startsWith('https:')?b[3]:b[3]?'https://maps.app.goo.gl/'+b[3]:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(destination(b))
const findTitle=b=>t('Tìm ','Find ','查找 ')+nameOf(b)+t(' trên…',' on…','…')
const findButton=b=>'<button type="button" class="findBranch" data-find="'+b[0]+'" aria-haspopup="dialog" aria-label="'+escapeNameHtml(findTitle(b))+'">'+t('Tìm trên…','Find on…','查找…')+'</button>'

// Owner-approved concept illustrations, not photographs of operating resorts.
// Clip the scenic area of the existing design; the localized copy remains live text.
function resortMockupVisual(id){
 if(!['long-an','phu-my'].includes(id))return ''
 return `<div class="resortMockupVisual" aria-hidden="true"><img src="media/resort-${id}-mockup.webp" alt="" width="1344" height="1792" loading="lazy" decoding="async"></div>`
}
const resortMockupLabel=()=>t('Hình minh họa dự án dự kiến · Chưa mở bán, không nhận cọc','Planned project illustration · No bookings or deposits','拟议项目示意图 · 尚不接受预订或订金')
function upcomingResorts(){
 return `<section class="resortShowcase" id="resorts" aria-labelledby="resortTitle">
  <div class="kicker">Sala Lan Anh · ${resorts.year}</div>
  <h2 id="resortTitle">${resorts.goal()}</h2>
  <div class="resortList">${resorts.projects.map(({name,id})=>`<article><a class="resortMockupCard" href="${pageUrl('resort')}#${id}">
   ${resortMockupVisual(id)}
   <small class="resortMockupLabel">${resortMockupLabel()}</small>
   <div class="resortMockupCopy"><h3 lang="vi">${name}</h3><span>${resorts.opening()} →</span></div>
  </a></article>`).join('')}</div>
  <a class="resortMore" href="${pageUrl('resort')}">${t('Khám phá hai dự án','Explore both projects','探索两个项目')} →</a>
 </section>`
}
