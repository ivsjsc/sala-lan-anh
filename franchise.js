function projectOptions(){
 return [
  [t('Khách sạn','Existing hotel','在营酒店'),t('Giữ lại gì khi đổi thương hiệu?','What can you keep when rebranding?','更换品牌时可以保留什么？'),
   t('Bắt đầu với một phòng mẫu, quy trình phục vụ và doanh thu từng kênh trong 12 tháng gần nhất. Hai bên có thể đối chiếu thiết bị hiện có với nhu cầu khách để lập danh sách hạng mục cần cải tạo.','Start with a sample room, service routines and revenue by channel for the past 12 months. Compare existing equipment with guest needs to identify renovations.','从样板间、服务流程及过去 12 个月各渠道营收入手。双方可对照客人需求评估现有设备，列出改造项目。'),'room0.jpg'],
  [t('Dự án mới','New project','新建项目'),t('Trước khi chốt thiết kế','Before finalising the design','设计定稿前'),
   t('Chuẩn bị mặt bằng, số buồng dự kiến và tiến độ xây dựng. Kiểm tra lối xe ra vào, khu phục vụ và đường di chuyển của nhân viên trước khi quyết định bố trí phòng và mua thiết bị.','Bring plans, proposed room count and construction milestones. Review vehicle access, service areas and staff routes before committing to room layouts and equipment.','准备平面图、计划房间数和施工进度。确定客房布局和采购设备前，先检查车辆出入口、服务区域和员工动线。'),'sala2.jpg'],
  [t('Nghỉ dưỡng','Resort','度假项目'),t('Khách đến vào mùa nào?','When do guests visit?','客人在哪个季节到访？'),
   t('Xác định nguồn khách theo mùa, cách khách đến cơ sở và nhu cầu ăn uống, vui chơi tại chỗ. Tách riêng chi phí phục vụ mùa cao điểm và chi phí duy trì hoạt động những tháng ít khách.','Map seasonal demand, transport options and on-site dining and leisure needs. Separate peak-season service costs from the cost of staying open during quieter months.','分析季节客源、交通方式以及餐饮和休闲需求。分别估算旺季接待费用和淡季维持运营的成本。'),'media/villa-1.jpg']
 ]
}

function franchiseQuestions(){
 return [
  [t('Phí nhượng quyền được tính thế nào?','How are franchise fees determined?','加盟费如何确定？'),t('Hồ sơ dự thảo chưa có biểu phí được duyệt. Hai bên cần tách chi phí cải tạo, thiết bị, đào tạo và vốn vận hành khỏi các khoản phí thương hiệu trước khi so sánh phương án.','The draft has no approved fee schedule. Compare renovation, equipment, training and working capital separately from brand fees.','草案尚无核准的收费表。评估方案时应将改造、设备、培训和流动资金与品牌费用分开计算。')],
  [t('Có thể dự báo thời gian hoàn vốn không?','Can we estimate payback?','可以估算回本周期吗？'),t('Cần có dữ liệu công suất phòng, giá bán thực tế và chi phí theo mùa để lập các kịch bản. Hồ sơ không cam kết doanh thu, lợi nhuận hay thời gian hoàn vốn.','Scenarios require occupancy, actual rates and seasonal costs. The brochure makes no guarantees about revenue, profit or payback.','需根据入住率、实际房价和季节成本进行测算。资料不承诺营收、利润或回本周期。')],
  [t('Tham gia có đồng nghĩa với đạt hạng 4 sao?','Does joining confer a four-star rating?','加盟后即获四星评级吗？'),t('Không. Từng cơ sở cần được đánh giá riêng. Chỉ công bố hạng sao khi có quyết định công nhận còn hiệu lực của cơ quan có thẩm quyền.','No. Each property needs its own assessment. A rating may be advertised only with valid recognition from the competent authority.','不会。各项目需单独评估，取得主管部门有效认定后方可宣传相应星级。')],
  [t('Cần chuẩn bị gì cho buổi đầu?','What should I bring to the first meeting?','初次洽谈需要准备什么？'),t('Ghi vị trí, hiện trạng, số phòng, khách mục tiêu và thời điểm dự kiến khai thác vào phiếu trang 7. Có thể để mở những thông tin chưa xác định.','Use page 7 to note location, current condition, room count, target guests and planned opening date. Leave unknowns open.','请在第七页填写位置、项目现状、房间数、目标客群及计划开业日期。尚未确定的信息可留空。')]
 ]
}

function render(){
 const options=projectOptions()
 const title=t('Nhượng quyền khách sạn','Hotel franchising','酒店品牌加盟')
 const intro=t('Cùng Sala Lan Anh đánh giá tiềm năng của khách sạn hoặc khu nghỉ dưỡng, từ nhu cầu lưu trú tại địa phương đến chi phí cải tạo và cách vận hành.','Explore a partnership with Sala Lan Anh for your hotel or resort, from local demand to renovation costs and day-to-day operations.','与 Sala Lan Anh 一起评估酒店或度假村的合作潜力，从当地住宿需求到改造成本与日常运营。')
 const steps=t(['Trao đổi về dự án','Rà soát dữ liệu','Thống nhất phạm vi khảo sát','Lập phương án chi phí','Đàm phán điều khoản'],['Discuss the project','Review the data','Agree on a survey scope','Estimate costs','Negotiate terms'],['沟通项目','审核资料','商定考察范围','估算费用','协商条款'])
 const email=$('#contact a[href^="mailto:"]')
 document.title=title+' | Sala Lan Anh Hotel & Villas'
 $('meta[name=description]').content=intro
 $('#partnership').innerHTML=`
 <section class="cover">
  <img src="sala3.jpg" alt="Sala Lan Anh Hotel 16" fetchpriority="high">
  <div><span class="kicker">Sala Lan Anh Hotel & Villas</span><h1>${title}</h1><p>${intro}</p>
  <a class="cta" href="#brochure">${t('Hồ sơ & liên hệ','Brochure & contact','加盟资料与联系')} ↓</a>
  <a href="#guide">${t('Đánh giá dự án của bạn','Assess your project','评估您的项目')} ↓</a></div>
 </section>
 ${guide(t('Bạn đang phát triển cơ sở nào?','What kind of property are you planning?','您的项目属于哪种类型？'),options)}
 <section class="night"><div class="block story">
  <img loading="lazy" src="room2.jpg" alt="${t('Sảnh lễ tân','Hotel reception','酒店前台')}">
  <div><span class="kicker">Long Thành · Nhơn Trạch</span>
  <h2>${t('Từ khách sạn đến cổng nhà máy','From the hotel to the factory gate','从酒店到厂区入口')}</h2>
  <p>${t('Đoàn kỹ sư có kịp đến đúng cổng trước giờ vào ca? Với khách sạn phục vụ khu công nghiệp, hai bên nên kiểm tra tuyến xe, lịch đổi ca và số đêm thực ở của từng đoàn trước khi quyết định đầu tư thêm phòng.','Can engineers reach the right entrance before their shift? For hotels serving industrial parks, review transport routes, shift changes and actual nights stayed by each team before adding rooms.','工程团队能否在上班前抵达指定厂门？服务工业园区的酒店在决定增加客房前，应先核对通勤路线、轮班安排和各团队实际住宿晚数。')}</p>
  <a href="${pageUrl('corporate-stays')}">${corporateTitle()} →</a></div>
 </div></section>
 <section class="block"><span class="kicker">${t('Mô hình đề xuất','Proposed model','合作构想')}</span>
  <h2>${t('Ai điều hành khách sạn?','Who runs the hotel?','谁负责酒店运营？')}</h2>
  <div class="duties"><div><h3>Sala Lan Anh</h3>
  <p>${t('Dự kiến hướng dẫn sử dụng thương hiệu, đề xuất tiêu chí phòng mẫu, đào tạo người phụ trách và kiểm tra chất lượng định kỳ. Hai bên thống nhất cách tiếp nhận yêu cầu của khách doanh nghiệp.','Proposed responsibilities include brand guidance, sample room criteria, training for leads and periodic quality reviews. Both parties agree on how to handle corporate enquiries.','拟提供品牌使用指引、样板间标准建议、负责人培训及定期质量检查。双方共同商定企业客户咨询流程。')}</p></div>
  <div><h3>${t('Chủ cơ sở','Property owner','业主')}</h3>
  <p>${t('Chủ cơ sở trực tiếp tổ chức kinh doanh, lập ngân sách cải tạo, tuyển dụng và phân ca. Đội ngũ tại chỗ cập nhật phòng trống, xác nhận dịch vụ và xử lý phản hồi của khách.','The owner runs the business, budgets for renovations, hires staff and schedules shifts. The local team updates availability, confirms services and responds to guests.','业主负责经营、改造预算、招聘和排班。现场团队更新房态、确认服务并处理客人反馈。')}</p></div></div>
  <h2>${t('Các bước trao đổi','Partnership discussions','合作洽谈流程')}</h2><ol>${steps.map(step=>'<li>'+step+'</li>').join('')}</ol>
  <p>${t('Sau buổi đầu, hai bên xác định thông tin còn thiếu, người phụ trách và có cần khảo sát tại chỗ hay không. Phạm vi hợp tác chính thức tùy thuộc hợp đồng.','After the first discussion, identify missing information, who will provide it and whether a site visit is needed. The agreement defines the final scope.','初次洽谈后，双方明确待补资料、负责人和是否需要实地考察。最终合作范围以合同为准。')}</p>
 </section>
 <section class="band" id="brochure"><div class="block story">
  <img loading="lazy" src="sala2.jpg" alt="Sala Lan Anh Hotel 10">
  <div><span class="kicker">${t('Dự thảo · 7 trang · Tiếng Việt','Draft · 7 pages · Vietnamese','草案 · 7 页 · 越南语')}</span>
  <h2>${t('Hồ sơ nhượng quyền','Franchise brochure','加盟资料')}</h2>
  <p>${t('Điền phiếu dự án ở trang 7 trên bản trực tuyến, chọn In / Lưu PDF rồi đính kèm vào email. Phiếu không tự gửi.','Fill in page 7 online, select In / Lưu PDF to save a PDF and attach it to an email. The worksheet is not sent automatically.','在线填写第七页，选择 In / Lưu PDF 保存为 PDF，再作为邮件附件发送。表格不会自动提交。')}</p>
  <div class="routes">${outgoing('ho-so-nhuong-quyen.html',t('Mở hồ sơ','Open brochure','打开资料')+' ↗','cta')}
  <a download href="ho-so-nhuong-quyen.pdf">${t('Tải PDF','Download PDF','下载 PDF')} ↓</a>
  <a download href="ho-so-nhuong-quyen.html">${t('Tải HTML','Download HTML','下载 HTML')} ↓</a></div>
  <div class="routes"><a href="${email.href}?subject=${encodeURIComponent(title)}">${email.textContent} ↗</a>${$('#contact a.tel').outerHTML}</div></div>
 </div></section>
 <section class="block"><h2>${t('Câu hỏi thường gặp','Frequently asked questions','常见问题')}</h2>
 ${franchiseQuestions().map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>`
 bindGuide(options)
}
renderSite()
