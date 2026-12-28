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
 const text=[
  t('Bức tranh dành cho Long An Resort lấy màu xanh ngọc làm chủ đạo. Những đường nét mềm và khoảng sáng trên mặt nước gợi cảm giác thong thả của một buổi sớm.','Jade tones set the mood for Long An Resort’s illustration. Soft contours and glimmers on water evoke an unhurried morning.','Long An Resort 的概念画以碧绿色为主。柔和的线条与水面微光，描绘出清晨的悠闲。'),
  t('Trong tranh ý tưởng của Phú Mỹ Resort, nắng cuối ngày chuyển từ màu đồng sang xanh chàm. Những lớp màu đậm dần gợi khoảnh khắc yên tĩnh trước khi đêm xuống.','The Phú Mỹ Resort illustration moves from burnished copper to deep indigo. Layers of colour capture the stillness just before nightfall.','Phú Mỹ Resort 的概念画从铜金过渡到深靛蓝。层层加深的色彩勾勒出入夜前的宁静。')
 ]
 return `<section id="${id}" class="rProject" aria-labelledby="${id}-title">
  <figure>${artwork(i+1)}<figcaption>${concept()} · ${captions()[i+1]}</figcaption></figure>
  <div><span class="rLabel">0${i+1} / 02</span><h2 id="${id}-title">${name}</h2>
  <strong>${resorts.opening()}</strong><p>${text[i]}</p>
  <a class="rTextLink" href="#interest">${t('Hỏi thông tin dự án','Enquire about the project','咨询项目详情')} ↘</a></div>
 </section>`
}

function render(){
 const names=projects.map(p=>p.name).join(' · ')
 const description=names+' — '+resorts.opening()+'. '+resorts.goal()+'.'
 document.title='Sala Lan Anh '+resorts.label()+' | '+names
 $('meta[property="og:title"]').content=document.title
 $('meta[name="description"]').content=description
 $('meta[property="og:description"]').content=description
 $('meta[property="og:image:alt"]').content=concept()+' · '+captions()[0]
 $('#bookNow').textContent=t('Đặt khách sạn','Book a hotel','预订酒店')
 const enquiry=t('Thông tin & hợp tác','Enquiries & partnerships','咨询与合作')
 const gallery=t('Bộ tranh ý tưởng','Concept gallery','概念画廊')
 $('#resort').innerHTML=`
 <section class="rHero">
  ${artwork(0,true)}
  <div><span class="rBadge">${resorts.opening()}</span>
   <h1>Sala Lan Anh<br><em>Resorts</em></h1>
   <a href="#vision">${t('Khám phá dự án','Explore the projects','探索项目')} ↓</a>
  </div>
  <small>${concept()}</small>
 </section>
 <section class="rIntro" id="vision">
  <span class="rLabel">Sala Lan Anh Hotel & Villas</span>
  <h2>${t('Một nhịp nghỉ khác','A slower rhythm','放慢脚步')}</h2>
  <p>${t('Từ những kỳ lưu trú tại khách sạn và villa, Sala Lan Anh muốn dành thêm không gian cho những chuyến đi để nghỉ ngơi. Hai dự án resort cùng hướng đến một trải nghiệm giản dị, nơi bạn có thời gian cho mình và những người đi cùng.','Building on its hotels and villas, Sala Lan Anh is exploring a quieter kind of stay. Both resort projects share a simple aim — time for yourself and the people you travel with.','从酒店与别墅出发，Sala Lan Anh 希望为休闲旅行留出更多空间。两个度假村项目有着共同的愿景，让您有时间独处，也能从容陪伴同行的人。')}</p>
  <div class="rJump">${projects.map(p=>`<a class="rTextLink" href="#${p.id}">${p.name} ↓</a>`).join('')}</div>
 </section>
 ${projects.map(projectPanel).join('')}
 <section class="rStatus"><div>
  <span class="rLabel">${t('Kế hoạch phát triển','Development plan','发展计划')}</span>
  <h2>${resorts.goal()}</h2>
  <p>${t('Bốn sao là mục tiêu của cả hai dự án. Hiện chưa có xác nhận xếp hạng hoặc danh sách tiện ích được công bố cho từng resort.','Four stars is a goal for both projects. No rating or list of amenities has been confirmed for either resort.','两个项目均以四星级为目标。目前尚未公布正式星级或各项目已确认的设施清单。')}</p>
 </div><div class="rMilestone"><strong>${year}</strong>
  <p>${t('Mốc khai trương dự kiến cho cả hai resort. Chưa mở đặt phòng hoặc nhận tiền cọc.','Target opening year for both resorts. Reservations and deposits are not open.','两家度假村预计于该年开业。目前尚未开放预订或收取订金。')}</p>
 </div></section>
 <section class="rGallery" aria-labelledby="artTitle"><h2 id="artTitle">${gallery}</h2>
  <p>${t('Các tranh thể hiện cảm hứng màu sắc. Cảnh quan và công trình thực tế có thể khác với minh họa.','These illustrations explore colour and mood. They do not depict actual sites or buildings.','插画展示色彩和氛围灵感，并非项目实景或建筑效果图。')}</p>
  <div>${captions().map((caption,i)=>`<button type="button" aria-haspopup="dialog" aria-label="${t('Xem tranh','View artwork','查看插画')} · ${caption}">${artwork(i)}<span>${caption} ↗</span></button>`).join('')}</div>
 </section>
 <section class="rInterest" id="interest">
  <span class="rLabel">Sala Lan Anh</span><h2>${enquiry}</h2>
  <p>${t('Khi liên hệ, hãy cho chúng tôi biết bạn quan tâm đến dự án nào và muốn tìm hiểu về kỳ nghỉ hay cơ hội hợp tác.','Tell us which project interests you and whether you are planning a future stay or exploring a partnership.','联系时请注明您感兴趣的项目，以及您想了解未来住宿还是合作机会。')}</p>
  <div class="rJump">${$('#contact a[href^="mailto:"]').outerHTML}${$('#contact .tel').outerHTML}${$('#contact a[href*="zalo.me"]').outerHTML}</div>
 </section>
 <div class="rReturn"><a class="rTextLink" href="${pageUrl('khach-san')}">← ${t('Khám phá hệ thống','Explore our','探索')} Sala Lan Anh Hotel & Villas</a></div>`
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
