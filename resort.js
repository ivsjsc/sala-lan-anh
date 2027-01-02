const {projects,year}=resorts
const artKeys=['horizon',...projects.map(p=>p.id)]
const artPath=(i,width)=>'media/resort-'+artKeys[i]+'-'+width+'.webp'
const concept=()=>t('Tranh ý tưởng','Concept artwork','概念插画')
const captions=()=>[
 t('Bình minh trên những dải đồi xanh','Sunrise over blue ridges','蓝色山峦上的晨曦'),
 t('Sắc ngọc của mặt nước ban mai','Jade reflections at daybreak','晨光中的碧波'),
 t('Ánh đồng cuối ngày trên nền chàm','Copper light against indigo at dusk','暮色中的铜金与靛蓝')
]
function artwork(i,hero=false){
 const width=i?1440:1800
 return `<img width="${width}" height="${width*.6}" alt="${concept()} · ${captions()[i]}"
  src="${artPath(i,720)}" srcset="${artPath(i,720)} 720w, ${artPath(i,width)} ${width}w"
  sizes="${hero?'100vw':'(min-width: 800px) 52vw, 94vw'}" ${hero?'fetchpriority="high"':'loading="lazy"'}>`
}
function projectPanel({name,id},i){
 const content=[
  [t('Gần thiên nhiên, dành thời gian cho nhau','Closer to nature, more time together','亲近自然，享受相聚时光'),
   t('Định hướng ý tưởng: một điểm đến xanh cho gia đình, những kỳ nghỉ cuối tuần và các chuyến đi tìm lại nhịp sống chậm. Cảm hứng sông nước, đồng quê được thể hiện qua hình minh họa.','Concept direction: a green retreat for families, weekends and slower-paced journeys, inspired by waterside and countryside scenery shown in the illustration.','概念方向：为家庭、周末出游和慢节奏旅程打造绿色休憩愿景，灵感来自示意图中的河流与田园。')],
  [t('Cân bằng công việc và nghỉ ngơi','Balance work and leisure','平衡工作与休闲'),
   t('Định hướng ý tưởng: kết hợp nghỉ dưỡng với nhu cầu công tác và gặp gỡ doanh nghiệp. Cảm hứng là sự giao hòa giữa không gian đô thị và thiên nhiên.','Concept direction: combine leisure with business stays and meetings, inspired by the relationship between urban settings and nature.','概念方向：融合休闲、商务住宿与企业会面需求，灵感源于城市环境与自然的交融。')]
 ][i]
 return `<section id="${id}" class="rProject" aria-labelledby="${id}-title">
  <figure><div class="resortMockupFrame">${resortMockupVisual(id)}<small class="resortMockupLabel">${resortMockupLabel()}</small><div class="resortMockupCopy"><h3>${name}</h3><span>${resorts.opening()}</span></div></div><figcaption>${resortMockupLabel()} · ${t('Không phải ảnh cơ sở đang hoạt động','Not a photo of an operating property','非运营中项目实景')}</figcaption></figure>
  <div><span class="rLabel">0${i+1} / 02 · ${t('Dự án dự kiến','Planned project','拟议项目')}</span><h2 id="${id}-title">${name}</h2><h3>${content[0]}</h3>
  <strong>${resorts.opening()}</strong><p>${content[1]}</p><p class="rProjectNote">${t('Nội dung minh họa định hướng phát triển; tiện ích, phòng và lịch khai trương chưa được xác nhận.','An illustration of the development direction; facilities, rooms and opening date are not confirmed.','内容展示发展愿景；设施、客房与开业日期尚未确认。')}</p>
  <a class="rTextLink" href="#interest">${t('Hỏi thông tin dự án','Enquire about the project','咨询项目详情')} ↘</a></div>
 </section>`
}
function render(){
 $('meta[property="og:image:alt"]').content=concept()+' · '+captions()[0]
 $('#bookNow').textContent=t('Đặt khách sạn','Book a hotel','预订酒店')
 const enquiry=t('Thông tin & hợp tác','Enquiries & partnerships','咨询与合作')
 const gallery=t('Bộ tranh ý tưởng','Concept gallery','概念画廊')
 $('#resort').innerHTML=`
 <section class="rHero">
  ${artwork(0,true)}
  <div><span class="rBadge">${resorts.opening()}</span>
   <h1>${t('Không gian nghỉ dưỡng,','A new vision','度假新空间，')}<br><em>${t('tầm nhìn mới','for resort stays','新愿景')}</em></h1>
   <p>${t('Hai dự án, cùng một khát vọng về trải nghiệm nghỉ dưỡng có chiều sâu.','Two planned projects, one shared aspiration for more meaningful stays.','两个拟议项目，共同探索更有意义的度假体验。')}</p>
   <div class="rHeroActions"><a class="rBtn" href="#projects">${t('Khám phá dự án','Explore the projects','探索项目')} ↓</a><a class="rBtn rBtnOutline" href="${pageUrl('hop-tac-thuong-mai')}">${t('Trao đổi cơ hội hợp tác','Discuss partnership opportunities','洽谈合作机会')} →</a></div>
  </div><small>${concept()}</small>
 </section>
 <section class="rIntro" id="vision">
  <span class="rLabel">${t('Tầm nhìn phát triển','Development vision','发展愿景')}</span>
  <h2>${t('Một nhịp nghỉ khác','A slower rhythm','放慢脚步')}</h2>
  <p>${t('Từ những kỳ lưu trú tại khách sạn và villa, chúng tôi muốn phát triển thêm không gian để mỗi chuyến đi có thể là một khoảng nghỉ, thời gian cho bản thân và những người đi cùng.','Building on our hotels and villas, we want to explore spaces where each journey can offer a pause, time for yourself and the people you travel with.','从酒店与别墅出发，我们希望探索让每一段旅程成为放松时光的空间，与自己及同行者从容相处。')}</p>
 </section>
 <section class="rConcept" aria-labelledby="conceptTitle">
  <div><span class="rLabel">${t('Định hướng trải nghiệm','Experience concepts','体验愿景')}</span><h2 id="conceptTitle">${t('Không gian cho những nhu cầu khác nhau','Space for different ways to stay','满足不同住宿需求')}</h2></div>
  <div class="rConceptGrid">${[
   [t('Thiên nhiên & tái tạo năng lượng','Nature & renewal','自然与身心焕新'),t('Cảm hứng thiết kế từ cảnh quan, sự tĩnh lặng và kết nối với thiên nhiên.','Design inspiration drawn from landscapes, quiet and a connection to nature.','设计灵感来自自然景观、静谧氛围与自然连接。')],
   [t('Gia đình & những dịp sum vầy','Family & time together','家庭与相聚时光'),t('Hướng đến những chuyến đi cuối tuần và thời gian chất lượng bên người thân.','A vision for weekends and meaningful time with loved ones.','以周末休闲和亲友共度美好时光为愿景。')],
   [t('Công tác & kết nối','Business & connection','商务与交流'),t('Khám phá nhu cầu nghỉ ngơi kết hợp gặp gỡ và kết nối công việc.','Exploring the need to unwind alongside meetings and professional connections.','探索将休闲、商务会面及职业交流相结合的需求。')]
  ].map(([h,p],i)=>`<article><span>0${i+1}</span><h3>${h}</h3><p>${p}</p></article>`).join('')}</div>
  <p class="rConceptNote">${t('Đây là các ý tưởng định hướng, không phải danh sách dịch vụ hoặc tiện ích đã xác nhận.','These are development concepts, not a confirmed list of services or amenities.','以上为发展概念，并非已确认的服务或设施清单。')}</p>
 </section>
 <div id="projects" class="rProjects"><div class="rProjectsHead"><span class="rLabel">${t('Danh mục dự án','Project portfolio','项目组合')}</span><h2>${t('Hai điểm đến đang được định hình','Two destinations taking shape','两个正在构想的目的地')}</h2></div>
 ${projects.map(projectPanel).join('')}</div>
 <section class="rStatus"><div>
  <span class="rLabel">${t('Kế hoạch phát triển','Development plan','发展计划')}</span>
  <h2>${resorts.goal()}</h2>
  <p>${t('Bốn sao là mục tiêu của cả hai dự án, không phải xếp hạng được công nhận. Chưa có thông tin xác nhận danh sách tiện ích của từng resort.','Four stars is a goal for both projects, not an official rating. No list of resort amenities has been confirmed.','两个项目均以四星级为目标，并非正式评级。目前尚未公布已确认的设施清单。')}</p>
 </div><div class="rMilestone"><strong>${year}</strong>
  <p>${t('Mốc khai trương dự kiến cho cả hai resort, có thể thay đổi. Chưa mở đặt phòng hoặc nhận tiền cọc.','Target opening year for both resorts, subject to change. Reservations and deposits are not open.','两个度假村的预计开业年份，可能调整。目前尚未开放预订或收取订金。')}</p>
 </div></section>
 ${airportPartnershipSection(true)}
 <section class="rGallery" aria-labelledby="artTitle"><h2 id="artTitle">${gallery}</h2>
  <p>${t('Các tranh thể hiện cảm hứng màu sắc. Cảnh quan và công trình thực tế có thể khác với minh họa.','These illustrations explore colour and mood. They do not depict actual sites or buildings.','插画展示色彩和氛围灵感，并非项目实景或建筑效果图。')}</p>
  <div>${captions().map((caption,i)=>`<button type="button" aria-haspopup="dialog" aria-label="${t('Xem tranh','View artwork','查看插画')} · ${caption}">${artwork(i)}<span>${caption} ↗</span></button>`).join('')}</div>
 </section>
 <section class="rInterest" id="interest">
  <span class="rLabel">${t('Phát triển cùng đối tác','Grow with partners','携手伙伴共同发展')}</span><h2>${enquiry}</h2>
  <p>${t('Khi liên hệ, hãy cho chúng tôi biết bạn quan tâm đến dự án nào và muốn tìm hiểu về kỳ nghỉ trong tương lai hay cơ hội hợp tác phát triển và vận hành.','Tell us which project interests you, whether you want information about a future stay or a development and operations partnership.','联系时请注明您感兴趣的项目，以及您想了解未来住宿还是开发及运营合作机会。')}</p>
  <a class="rBtn" href="${pageUrl('hop-tac-thuong-mai')}">${t('Trao đổi cơ hội hợp tác','Discuss partnership opportunities','洽谈合作机会')} →</a>
  <div class="rJump">${hotelEmails()}${$('#contact .tel').outerHTML}${$('#contact a[href*="zalo.me"]').outerHTML}</div>
 </section>
 <div class="rReturn"><a class="rTextLink" href="${pageUrl('khach-san')}">← ${t('Khám phá hệ thống khách sạn','Explore our hotels','探索酒店分店')}</a></div>`
 all('.rGallery button').forEach((button,i)=>button.onclick=()=>openGallery(i))
}
function openGallery(index){
 const labels=captions()
 openBox(`<img alt=""><div class="line">
  <button aria-label="${t('Tranh trước','Previous artwork','上一幅')}">${icon(4)}</button>
  <span aria-live="polite"></span>
  <button aria-label="${t('Tranh sau','Next artwork','下一幅')}">${icon(5)}</button>
 </div>`,'photo resortViewer')
 dialog.setAttribute('aria-label',concept())
 function move(step){
  index=(index+step+labels.length)%labels.length
  const img=box.querySelector('img')
  img.src=artPath(index,index?1440:1800)
  img.alt=labels[index]
  box.querySelector('span').textContent=`${index+1} / ${labels.length} · ${concept()} · ${labels[index]}`
 }
 move(0)
 all('.resortViewer .line button').forEach((btn,i)=>btn.onclick=()=>move(i?1:-1))
 dialog.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault()
   move(e.key==='ArrowLeft'?-1:1)
  }
 }
 dialog.addEventListener('close',()=>{
  dialog.onkeydown=null
  dialog.removeAttribute('aria-label')
 },{once:true})
}
renderSite()
