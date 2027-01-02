const {projects,year}=resorts
function projectPanel({name,id},i){
 const content=[
  [t('Gần thiên nhiên, dành thời gian cho nhau','Closer to nature, more time together','亲近自然，享受相聚时光'),
   t('Định hướng ý tưởng: một điểm đến xanh cho gia đình, những kỳ nghỉ cuối tuần và các chuyến đi tìm lại nhịp sống chậm. Cảm hứng từ sông nước và đồng quê.','Concept direction: a green retreat for families, weekends and slower-paced journeys, inspired by river and countryside landscapes.','概念方向：为家庭、周末出游和慢节奏旅程打造绿色休憩愿景，灵感源于河流与田园。')],
  [t('Cân bằng công việc và nghỉ ngơi','Balance work and leisure','平衡工作与休闲'),
   t('Định hướng ý tưởng: kết hợp nghỉ dưỡng với nhu cầu công tác và gặp gỡ doanh nghiệp. Cảm hứng là sự giao hòa giữa không gian đô thị và thiên nhiên.','Concept direction: combine leisure with business stays and meetings, inspired by the relationship between urban settings and nature.','概念方向：融合休闲、商务住宿与企业会面需求，灵感源于城市环境与自然的交融。')]
 ][i]
 return `<section id="${id}" class="rProject" aria-labelledby="${id}-title">
  <figure class="resortMockupFrame">${resortMockupVisual(id)}<figcaption class="resortMockupLabel">${resortMockupLabel()}</figcaption>
   <button type="button" class="rZoom" data-resort-image="${id}" aria-label="${t('Xem hình minh họa','View illustration','查看示意图')} · ${name}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6m0-6-7 7M10 20H4v-6m0 6 7-7"/></svg><span>${t('Xem ảnh','View image','查看图片')}</span></button></figure>
  <div><span class="rLabel">0${i+1} / 02 · ${t('Dự án dự kiến','Planned project','拟议项目')}</span><h2 id="${id}-title">${name}</h2><h3>${content[0]}</h3>
  <strong>${resorts.opening()}</strong><p>${content[1]}</p><p class="rProjectNote">${t('Nội dung minh họa định hướng phát triển; tiện ích, phòng và lịch khai trương chưa được xác nhận.','An illustration of the development direction; facilities, rooms and opening date are not confirmed.','内容展示发展愿景；设施、客房与开业日期尚未确认。')}</p>
  <a class="rTextLink" href="#interest">${t('Hỏi thông tin dự án','Enquire about the project','咨询项目详情')} ↘</a></div>
 </section>`
}
function render(){
 $('meta[property="og:image:alt"]').content=t('Ảnh thật sảnh Hotel 10 · Không phải ảnh resort','Actual Hotel 10 lobby · Not a resort photograph','10号酒店大堂实景 · 非度假村照片')
 const enquiry=t('Thông tin & hợp tác','Enquiries & partnerships','咨询与合作')
 $('#resort').innerHTML=`
 <section class="rHero" aria-labelledby="resortTitle">
  <div class="rHeroVisual" role="img" aria-label="${t('Hình minh họa cảnh quan dự án Long An','Long An project landscape illustration','Long An 项目景观示意图')}"></div>
  <div class="rHeroContent">
   <span class="rBadge">${t('Bộ sưu tập dự án resort','Resort project collection','度假村项目系列')} · ${year}</span>
   <h1 id="resortTitle">${t('Tìm về sự','A place to','寻找属于自己的')}<br><em>${t('thảnh thơi','slow down','静谧时光')}</em></h1>
   <p>${t('Một tầm nhìn nghỉ dưỡng dành cho những khoảnh khắc đáng nhớ, nơi thiên nhiên và nhịp sống hiện đại gặp nhau.','A resort vision for memorable moments, where nature and modern life meet.','探索自然与现代生活交汇的度假愿景，珍藏难忘时光。')}</p>
   <div class="rHeroActions"><a class="rBtn" href="#projects">${t('Khám phá dự án','Explore the projects','探索项目')} <span aria-hidden="true">↓</span></a><a class="rBtn rBtnOutline" href="${pageUrl('hop-tac-thuong-mai')}">${t('Trao đổi hợp tác','Explore partnerships','洽谈合作')} <span aria-hidden="true">→</span></a></div>
   <p class="rHeroStatus">${t('Dự án dự kiến · Chưa mở bán, không nhận cọc','Planned projects · No bookings or deposits','拟议项目 · 尚不接受预订或订金')}</p>
  </div>
  <div class="rHeroCredit">${t('Long An · Hình minh họa định hướng, không phải ảnh resort thực tế','Long An · Concept illustration, not an actual resort photograph','Long An · 概念示意，并非度假村实景')}</div>
 </section>
 <div class="rIndex" aria-label="${t('Khám phá trang','Explore this page','探索本页')}">
  <a href="#vision"><span>01</span>${t('Tầm nhìn','Vision','愿景')}</a>
  <a href="#projects"><span>02</span>${t('Dự án','Projects','项目')}</a>
  <a href="#conceptTitle"><span>03</span>${t('Trải nghiệm','Experiences','体验')}</a>
  <a href="#airport-resort-partnership"><span>04</span>${t('Hợp tác đầu tư','Investment partnerships','投资合作')}</a>
 </div>
 <section class="rIntro" id="vision">
  <div><span class="rLabel">${t('Tầm nhìn phát triển','Development vision','发展愿景')}</span>
   <h2>${t('Một khoảng nghỉ cho chính mình','A little more time for yourself','留给自己的静谧时光')}</h2></div>
  <div><p>${t('Mỗi hành trình đều xứng đáng có những khoảnh khắc để dừng lại, hít thở và kết nối. Từ nền tảng khách sạn và villa hiện hữu, Sala hướng đến một thế hệ không gian nghỉ dưỡng mới: tinh tế, gần gũi và hài hòa với cảnh quan bản địa.','Every journey deserves moments to pause, breathe and reconnect. Building on our existing hotels and villas, Sala envisions a new generation of retreats: refined, welcoming and in harmony with the local landscape.','每一段旅程都值得拥有停歇、呼吸与相聚的时光。以现有酒店和别墅为基础，Sala 探索精致、亲切、与本地景观和谐共融的新一代度假空间。')}</p>
   <a class="rTextLink" href="#projects">${t('Hai điểm đến, hai sắc thái','Two destinations, two distinct moods','两个目的地，两种风情')} ↘</a></div>
 </section>
 <div id="projects" class="rProjects"><div class="rProjectsHead"><span class="rLabel">${t('Danh mục dự án','Project portfolio','项目组合')}</span><h2>${t('Những điểm đến đang được định hình','Destinations taking shape','正在构想的目的地')}</h2><p>${t('Hai định hướng riêng biệt, cùng hướng đến chất lượng nghỉ dưỡng tinh tế.','Two distinct concepts, one aspiration for thoughtful hospitality.','两种不同构想，同一精致旅居愿景。')}</p></div>
 ${projects.map(projectPanel).join('')}</div>
 <section class="rConcept" aria-labelledby="conceptTitle">
  <div><span class="rLabel">${t('Định hướng trải nghiệm','Experience concepts','体验愿景')}</span><h2 id="conceptTitle">${t('Không gian cho những nhu cầu khác nhau','Space for different ways to stay','满足不同住宿需求')}</h2></div>
  <div class="rConceptGrid">${[
   [t('Thiên nhiên & tái tạo năng lượng','Nature & renewal','自然与身心焕新'),t('Cảm hứng thiết kế từ cảnh quan, sự tĩnh lặng và kết nối với thiên nhiên.','Design inspiration drawn from landscapes, quiet and a connection to nature.','设计灵感来自自然景观、静谧氛围与自然连接。')],
   [t('Gia đình & những dịp sum vầy','Family & time together','家庭与相聚时光'),t('Hướng đến những chuyến đi cuối tuần và thời gian chất lượng bên người thân.','A vision for weekends and meaningful time with loved ones.','以周末休闲和亲友共度美好时光为愿景。')],
   [t('Công tác & kết nối','Business & connection','商务与交流'),t('Khám phá nhu cầu nghỉ ngơi kết hợp gặp gỡ và kết nối công việc.','Exploring the need to unwind alongside meetings and professional connections.','探索将休闲、商务会面及职业交流相结合的需求。')]
  ].map(([h,p],i)=>`<article><span>0${i+1}</span><h3>${h}</h3><p>${p}</p></article>`).join('')}</div>
  <p class="rConceptNote">${t('Đây là các ý tưởng định hướng, không phải danh sách dịch vụ hoặc tiện ích đã xác nhận.','These are development concepts, not a confirmed list of services or amenities.','以上为发展概念，并非已确认的服务或设施清单。')}</p>
 </section>
 <section class="rHeritage" aria-labelledby="heritageTitle">
  <figure class="rReference"><img src="media/gallery-hotel-10-lobby-overview.webp" alt="${t('Sảnh Hotel 10 hiện hữu','Existing Hotel 10 lobby','10号酒店现有大堂')}" loading="lazy" decoding="async"><figcaption>${t('Ảnh thật Hotel 10 · Không phải ảnh dự án resort','Actual Hotel 10 photograph · Not a resort project','10号酒店实景 · 非度假村项目照片')}</figcaption></figure>
  <div><span class="rLabel">${t('Nền tảng Sala','The Sala foundation','Sala 的基础')}</span><h2 id="heritageTitle">${t('Từ sự hiếu khách đến trải nghiệm nghỉ dưỡng','From hospitality to a resort vision','从待客之道到度假愿景')}</h2><p>${t('Chúng tôi phát triển tầm nhìn nghỉ dưỡng dựa trên kinh nghiệm phục vụ khách tại hệ thống hiện hữu. Khám phá các khách sạn đang hoạt động của Sala trong khi những dự án resort được định hình.','Our resort vision builds on the experience of serving guests across our existing properties. Explore Sala’s operating hotels while the resort concepts take shape.','我们的度假愿景建立在现有住宿服务经验之上。在度假村概念逐步成形期间，欢迎探索 Sala 正在运营的酒店。')}</p>
  <a class="rTextLink" href="${pageUrl('khach-san')}">${t('Khám phá khách sạn','Explore our hotels','探索酒店')} →</a></div>
 </section>
 <section class="rStatus"><div>
  <span class="rLabel">${t('Kế hoạch phát triển','Development plan','发展计划')}</span>
  <h2>${resorts.goal()}</h2>
  <p>${t('Bốn sao là mục tiêu của cả hai dự án, không phải xếp hạng được công nhận. Chưa có thông tin xác nhận danh sách tiện ích của từng resort.','Four stars is a goal for both projects, not an official rating. No list of resort amenities has been confirmed.','两个项目均以四星级为目标，并非正式评级。目前尚未公布已确认的设施清单。')}</p>
 </div><div class="rMilestone"><strong>${year}</strong>
  <p>${t('Mốc khai trương dự kiến cho cả hai resort, có thể thay đổi. Chưa mở đặt phòng hoặc nhận tiền cọc.','Target opening year for both resorts, subject to change. Reservations and deposits are not open.','两个度假村的预计开业年份，可能调整。目前尚未开放预订或收取订金。')}</p>
 </div></section>
 ${airportPartnershipSection(true)}
 <section class="rInterest" id="interest">
  <span class="rLabel">${t('Phát triển cùng đối tác','Grow with partners','携手伙伴共同发展')}</span><h2>${enquiry}</h2>
  <p>${t('Khi liên hệ, hãy cho chúng tôi biết bạn quan tâm đến dự án nào và muốn tìm hiểu về kỳ nghỉ trong tương lai hay cơ hội hợp tác phát triển và vận hành.','Tell us which project interests you, whether you want information about a future stay or a development and operations partnership.','联系时请注明您感兴趣的项目，以及您想了解未来住宿还是开发及运营合作机会。')}</p>
  <a class="rBtn" href="${pageUrl('hop-tac-thuong-mai')}">${t('Trao đổi cơ hội hợp tác','Discuss partnership opportunities','洽谈合作机会')} →</a>
  <div class="rJump">${hotelEmails()}${$('#contact .tel').outerHTML}${$('#contact a[href*="zalo.me"]').outerHTML}</div>
 </section>
 <div class="rReturn"><a class="rTextLink" href="${pageUrl('khach-san')}">← ${t('Khám phá hệ thống khách sạn','Explore our hotels','探索酒店分店')}</a></div>
 <dialog class="rImageDialog" aria-labelledby="rImageTitle"><div class="rImageHead"><h2 id="rImageTitle"></h2><button class="rImageClose" type="button" aria-label="${t('Đóng','Close','关闭')}">×</button></div><img alt="" decoding="async"><p>${resortMockupLabel()}</p></dialog>`
 const viewer=$('.rImageDialog')
 let trigger=null
 document.querySelectorAll('[data-resort-image]').forEach(button=>button.addEventListener('click',()=>{
  const project=projects.find(p=>p.id===button.dataset.resortImage);if(!project)return
  trigger=button;viewer.querySelector('h2').textContent=project.name
  const image=viewer.querySelector('img');image.src='media/resort-'+project.id+'-mockup.webp'
  image.alt=project.name+' · '+resortMockupLabel()
  viewer.showModal();viewer.querySelector('.rImageClose').focus()
 }))
 viewer.querySelector('.rImageClose').addEventListener('click',()=>viewer.close())
 viewer.addEventListener('click',event=>{if(event.target===viewer)viewer.close()})
 viewer.addEventListener('close',()=>trigger?.focus())
}
renderSite()
