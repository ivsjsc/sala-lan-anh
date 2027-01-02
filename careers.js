const careerAreas=[
 ['Lễ tân & chăm sóc khách','Front office & guest services','前厅与宾客服务'],
 ['Buồng phòng & vận hành','Housekeeping & operations','客房与运营'],
 ['Nhà hàng & cà phê','Food, beverage & café','餐饮与咖啡'],
 ['Kinh doanh & marketing','Sales & marketing','销售与市场'],
 ['Kỹ thuật, bảo trì & hỗ trợ','Engineering, maintenance & support','工程维护与支持'],
 ['Thực tập & phát triển nghề nghiệp','Internship & early careers','实习与职业发展']
]
function render(){
 const heading=t('Đồng hành cùng Sala','Grow with Sala','与 Sala 一起成长')
 const subject=encodeURIComponent(t('Quan tâm cơ hội nghề nghiệp tại Sala','Career enquiry at Sala','Sala 职业咨询'))
 $('#careers').innerHTML=`<section class="careerHero"><div><span class="careerKicker">SALA LAN ANH · ${t('CƠ HỘI NGHỀ NGHIỆP','CAREERS','职业发展')}</span><h1>${heading}</h1><p>${t('Cùng xây dựng những trải nghiệm lưu trú chu đáo, từ những việc nhỏ mỗi ngày.','Help create thoughtful guest experiences through the work we do every day.','从日常细节出发，共同打造贴心的住宿体验。')}</p><a class="cta" href="#career-areas">${t('Khám phá lĩnh vực','Explore career areas','探索职业领域')} ↓</a></div><figure><img src="media/gallery-hotel-10-reception-counter.webp" alt="${t('Quầy lễ tân Hotel 10','Hotel 10 reception desk','10号酒店前台')}"><figcaption>Hotel 10 · ${t('Ảnh thực tế','Actual photograph','实景照片')}</figcaption></figure></section>
 <section id="career-areas" class="careerSection"><span class="careerKicker">${t('Khám phá lĩnh vực','Explore career areas','职业领域')}</span><h2>${t('Bạn muốn phát triển ở lĩnh vực nào?','Which area interests you?','您希望在哪个领域发展？')}</h2><p class="careerStatus" role="status">${t('Hiện chưa công bố vị trí đang tuyển; các nhóm dưới đây chỉ mang tính định hướng.','No current vacancies are published; these are career areas only.','目前尚未公布招聘职位；以下仅为职业方向。')}</p><div class="careerGrid">${careerAreas.map((a,i)=>`<article><span>0${i+1}</span><h3>${t(...a)}</h3></article>`).join('')}</div></section>
 <section class="careerContact"><h2>${t('Bắt đầu từ lời giới thiệu','Start with an introduction','从自我介绍开始')}</h2><p>${t('Hãy gửi một email ngắn về lĩnh vực bạn quan tâm, kinh nghiệm và khu vực mong muốn làm việc. Không cần gửi giấy tờ cá nhân ở bước này.','Email a brief introduction, your area of interest, experience and preferred location. No identity documents are needed at this stage.','请通过邮件简要介绍感兴趣的领域、经历及期望工作地点。此阶段无需提交身份证件。')}</p><a class="cta" href="mailto:info@salalananh.com?subject=${subject}">${t('Liên hệ về cơ hội việc làm','Enquire about careers','咨询职业机会')} ↗</a><small>info@salalananh.com</small><a href="${pageUrl('hop-tac-thuong-mai')}">${t('Tìm cơ hội hợp tác doanh nghiệp','Explore business partnerships','探索商务合作')} →</a></section>`
}
renderSite()
