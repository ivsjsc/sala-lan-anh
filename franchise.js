function franchiseProfile(){
 const entries=[
  t(['Hai cụm khách sạn tại Đồng Nai','Tại Long Thành, đoàn có thể hỏi phòng tại Hotel 10, 12, 16 tại khu đô thị STC. Hotel 3 trên đường Nguyễn Hữu Cảnh tạm ngừng nhận đặt phòng để sửa chữa, chưa công bố ngày mở lại. Hotel 18 và các cơ sở Hotel 1, 5, 6, 8, 11 đang sửa chữa nâng cấp, tạm ngưng đặt phòng qua website. Lễ tân xác nhận phòng trống, ca làm và tuyến xe trước khi đề xuất nơi ở.'],
    ['Two hotel clusters in Đồng Nai','In Long Thành, groups can enquire about Hotels 10, 12 and 16 in STC. Hotel 3 on Nguyễn Hữu Cảnh is temporarily closed for renovation; a reopening date has not been announced. Hotel 18 and Hotels 1, 5, 6, 8 and 11 are under renovation and website booking is paused. Reception confirms availability, shifts and transport routes before recommending a property.'],
    ['同奈省两大酒店集群','Long Thành 可咨询 STC 的10、12、16号店。Nguyễn Hữu Cảnh 路3号店因维修暂停预订，恢复日期尚未公布。18号店以及1、5、6、8、11号店正在维修升级，网站暂缓预订。前台核对空房、班次及交通路线后再建议住宿。']),
  t(['Villa, dịch vụ và dự án nghỉ dưỡng','ID Villa tại ID Junction, Long Thành có 4 phòng ngủ cho gia đình hoặc nhóm chuyên gia. Tùy địa điểm, khách có thể dùng bữa tại Lan Anh Coffee & Nhà hàng, mua sắm tại 24GO Mart, chăm sóc sắc đẹp hoặc chơi pickleball. Long An Resort và Phú Mỹ Resort nằm trong kế hoạch dự kiến năm 2027, chưa mở đặt phòng theo hồ sơ này.'],
    ['Villa, amenities and resort plans','ID Villa in ID Junction, Long Thành has four bedrooms for families or project teams. Depending on the location, guests can visit Lan Anh Coffee & Restaurant, 24GO Mart, the beauty centre or pickleball courts. Long An Resort and Phú Mỹ Resort are proposed for 2027. This profile does not offer bookings for either project.'],
    ['别墅、配套与度假村规划','Long Thành 的 ID Junction 设有四卧室 ID Villa，适合家庭及专家团队。各地配套包括 Lan Anh 咖啡餐厅、24GO Mart、美容中心和匹克球场，具体以所在地为准。Long An 和 Phú Mỹ 度假村为2027年拟建项目，本资料不接受这两个项目的预订。']),
  t(['Ví dụ tiếp nhận một đoàn chuyên gia','5 phòng × 14 đêm = 70 đêm phòng nếu đoàn ở đủ lịch. Sala Lan Anh xác nhận ca làm, tuyến xe và loại giường với doanh nghiệp. Chủ cơ sở duyệt giá và số phòng trước khi gửi báo giá. Khi đoàn trả phòng, hai bên đối chiếu số đêm thực ở và khoản đã thu.'],
    ['A project team staying for two weeks','Five rooms for 14 nights total 70 room nights if the team stays as planned. Sala Lan Anh checks shifts, transport and bed types with the employer. The owner approves rates and availability before quotation. Both sides reconcile actual stays and payments at checkout.'],
    ['专家团队入住示例','5间客房入住14晚，按计划共计70间夜。品牌方与企业确认班次、接送路线和床型，业主核准房价及房量后再报价。退房时双方核对实际入住间夜及收款。']),
  t(['Chuẩn bị cho buổi khảo sát','Gửi tên, địa chỉ, đầu mối liên hệ, số phòng và ngân sách dự kiến. Nếu có, bổ sung công suất, giá thực thu và chi phí theo kênh trong 12 tháng. Chỉ gửi số liệu tổng hợp, không gửi mật khẩu hay thông tin định danh khách.','Hai bên kiểm tra sảnh và phòng mẫu, thử quy trình phục vụ, đối chiếu quyền khai thác, hồ sơ an toàn và kết quả kinh doanh. Trước khi xét ký, cơ sở cần đạt cả phần cơ sở vật chất và dịch vụ theo đánh giá nội bộ. Hai bên cùng dự toán chi phí cải tạo, biển hiệu, thiết bị, đào tạo và thời gian ngừng bán.'],
    ['Preparing for a site visit','Send the property name, address, contact, room count and budget. Include 12 months of occupancy, realised rates and channel costs if available. Share aggregate figures only. Omit passwords and guest identifiers.','Both teams review the lobby, a sample room, service routines, operating rights, safety records and trading results. Facilities and service must both pass internal review before signing is considered. Allow for renovation, signage, equipment, training and downtime.'],
    ['现场考察准备','请提供酒店名称、地址、联系人、房量及预算。如有，可附过去12个月的入住率、实收房价及渠道费用。仅提供汇总数据，请勿发送密码或住客身份信息。','双方检查大堂和样板房、服务流程、经营权、安全资料及经营情况。设施与服务均通过内部评估后再考虑签约，并共同估算改造、招牌、设备、培训成本和停业时间。'])
 ]
 return `<section id="profile" class="block">
 <span class="kicker">R09 · ${t('Dự thảo chờ duyệt','Draft pending approval','待审批草案')}</span>
 <h2>${t('Hồ sơ năng lực và hợp tác','Brand and partnership profile','品牌实力与合作方案')}</h2>
 <p>${t('Sala Lan Anh tìm khách doanh nghiệp, đào tạo lễ tân và chuyển giao quy trình. Chủ khách sạn trực tiếp điều hành, quyết định giá bán và thu tiền.','Sala Lan Anh develops corporate accounts, trains front desk staff and shares operating procedures. Owners manage the hotel, set rates and collect payments.','品牌方拓展企业客户、培训前台并移交运营流程。业主直接经营、自主定价及收款。')}</p>
 ${entries.map(([label,...body])=>`<details name="brand-profile"><summary>${label}</summary>${body.map(line=>'<p>'+line+'</p>').join('')}</details>`).join('')}
 <div class="routes"><a class="cta" href="tel:+84898682868">${t('Hẹn khảo sát','Arrange a visit','预约考察')} · 0898 682 868</a>${hotelEmails()}</div>
 </section>`
}

function hotelStandards(){
 const groups=[
 t(['Quy mô và kiến trúc','Từ 80 phòng ngủ. Diện tích tối thiểu gồm cả phòng vệ sinh là 21 m² cho phòng đơn và 25 m² cho phòng đôi.','Kiến trúc hài hòa, nội thất đồng bộ, sang trọng.','Có sảnh đón khách, chỗ đỗ xe, thang máy và tiện nghi cho người khuyết tật.'],
 ['Scale and design','At least 80 rooms. Minimum area including bathroom is 21 m² for a single and 25 m² for a double.','Coordinated architecture and refined interiors.','Lobby, parking, lifts and accessible facilities.'],
 ['规模与设计','至少80间客房。含卫生间，单人房至少21平方米，双人房至少25平方米。','建筑协调，室内设计统一雅致。','设有大堂、停车位、电梯及无障碍设施。']),
 t(['Trang thiết bị phòng ngủ','Giường, nệm và bộ chăn ga gối chất lượng cao. Cách âm và chiếu sáng tốt.','Điều hòa, TV, Wi-Fi, điện thoại, minibar, két sắt, bàn làm việc và tủ quần áo.','Phòng tắm riêng có nước nóng lạnh, máy sấy tóc, khăn và đồ dùng cá nhân.'],
 ['Guest rooms','Quality beds, mattresses and linens, effective sound insulation and lighting.','Air conditioning, TV, Wi-Fi, phone, minibar, safe, desk and wardrobe.','Private bathroom with hot and cold water, hairdryer, towels and toiletries.'],
 ['客房设施','优质床具、床垫及床品，良好的隔音与照明。','空调、电视、无线网络、电话、迷你吧、保险箱、书桌及衣柜。','独立卫浴配冷热水、吹风机、毛巾及洗漱用品。']),
 t(['Tiện ích và dịch vụ','Nhà hàng, quầy bar, phòng họp, hội nghị và phòng tập thể dục.','Hồ bơi có thể được xem xét miễn trong một số trường hợp theo chú thích (2) của tiêu chuẩn.','Lễ tân và bảo vệ 24/24, dọn phòng hằng ngày, giặt là và phục vụ ăn uống tại phòng.'],
 ['Facilities and services','Restaurant, bar, meeting and conference facilities, gym.','A pool exemption may be considered under note (2) of the standard.','24-hour reception and security, daily housekeeping, laundry and in-room dining.'],
 ['配套与服务','餐厅、酒吧、会议场地和健身房。','符合标准注（2）规定时，可考虑豁免泳池要求。','全天候前台与安保，每日清洁、洗衣和送餐服务。']),
 t(['Nhân sự và vận hành','Quản lý có chuyên môn và kinh nghiệm. Nhân viên được đào tạo nghiệp vụ, đáp ứng yêu cầu ngoại ngữ theo vị trí.','Đồng phục, bảng tên và tác phong chuyên nghiệp. Có quy trình phục vụ và xử lý khiếu nại rõ ràng.'],
 ['People and operations','Qualified, experienced managers and trained staff with role-specific language skills.','Uniforms, name badges, professional conduct and clear service and complaint procedures.'],
 ['人员与运营','管理人员具备专业能力和经验。员工接受岗位培训并满足相应外语要求。','统一着装、佩戴工牌、举止专业，明确服务与投诉处理流程。']),
 t(['An toàn và vệ sinh','Bảo đảm an ninh trật tự, phòng cháy chữa cháy, lối thoát hiểm và nguồn điện dự phòng.','Bảo đảm an toàn thực phẩm, xử lý rác và nước thải, bảo vệ môi trường và bảo trì thiết bị định kỳ.'],
 ['Safety and hygiene','Security, fire protection, emergency exits and backup power.','Food safety, waste and wastewater treatment, environmental protection and regular maintenance.'],
 ['安全与卫生','落实治安、消防、疏散通道与备用电源要求。','保障食品安全，处理垃圾与污水，保护环境并定期维护设备。']),
 t(['Điều kiện xếp hạng','Đạt 257/257 tiêu chí bắt buộc và tối thiểu 62/77 điểm khuyến khích.','Từng cơ sở chỉ công bố hạng 4 sao khi có quyết định công nhận còn hiệu lực của cơ quan có thẩm quyền.'],
 ['Rating requirements','Meet all 257 mandatory criteria and score at least 62 out of 77 optional points.','Each property needs valid official recognition before advertising four stars.'],
 ['评星条件','满足全部257项必备标准，鼓励项目至少获得77分中的62分。','各门店须获主管机关正式认定且在有效期内，方可宣传四星等级。'])
 ]
 return `<section id="standards" class="block">
 <div><span class="kicker">TCVN 4391:2015 · <span aria-hidden="true">★★★★</span></span>
 <h2>${t('Tiêu chuẩn khách sạn 4 sao','Four-star hotel standards','四星级酒店标准')}</h2>
 <p>${t('Tham chiếu chỉ tiêu xếp hạng khách sạn thông thường theo TCVN 4391:2015. Khách sạn nghỉ dưỡng có tiêu chí tương ứng loại hình. Định hướng vận hành 4 sao không phải công nhận hạng sao cho cơ sở.','Reference criteria for standard hotels under TCVN 4391:2015. Resort hotels have criteria for their category. A four-star operating goal is not official recognition for a property.','参照 TCVN 4391:2015 普通酒店评级要求。度假酒店适用相应类型标准。以四星为运营目标不代表任何酒店已获官方星级认定。')}</p>
 <div class="minimums">${[80,'21 m²','25 m²'].map((v,i)=>'<div><strong>'+v+'</strong>'+t(['Phòng tối thiểu','Phòng đơn','Phòng đôi'],['Min. rooms','Single','Double'],['最少客房数','单人房','双人房'])[i]+'</div>').join('')}</div>
 <p>${t('Đối với khách sạn thông thường, cơ sở dưới 80 phòng có thể hướng tới chuẩn dịch vụ nội bộ nhưng chưa đủ chỉ tiêu quy mô phòng theo nội dung tham chiếu này.','A standard hotel with fewer than 80 rooms may pursue internal service standards but falls short of the referenced room-count criterion.','不足80间客房的普通酒店可追求品牌内部服务标准，但未达到此参考标准的客房数量要求。')}</p>
 <a href="https://tieuchuan.vsqi.gov.vn/tieuchuan/view?sohieu=TCVN+4391%3A2015" target="_blank" rel="noopener noreferrer">${t('Tra cứu tiêu chuẩn quốc gia','View national standard reference','查看国家标准查询')} ↗</a></div>
 <div>${groups.map(([name,...items],i)=>`<details name="hotel-standards" ${i===0?'open':''}><summary><span>0${i+1}</span> ${name}</summary><ul>${items.map(item=>'<li>'+item+'</li>').join('')}</ul></details>`).join('')}</div></section>`
}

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
 const title=t('Nhượng quyền khách sạn & resort','Hotel & resort franchising','酒店与度假村加盟')
 const intro=t('Cùng Sala Lan Anh đánh giá tiềm năng của khách sạn hoặc khu nghỉ dưỡng, từ nhu cầu lưu trú tại địa phương đến chi phí cải tạo và cách vận hành.','Explore a partnership with Sala Lan Anh for your hotel or resort, from local demand to renovation costs and day-to-day operations.','与 Sala Lan Anh 一起评估酒店或度假村的合作潜力，从当地住宿需求到改造成本与日常运营。')
 const steps=t(['Trao đổi về dự án','Rà soát dữ liệu','Thống nhất phạm vi khảo sát','Lập phương án chi phí','Đàm phán điều khoản'],['Discuss the project','Review the data','Agree on a survey scope','Estimate costs','Negotiate terms'],['沟通项目','审核资料','商定考察范围','估算费用','协商条款'])
 const email=$('#contact a[href^="mailto:"]')
 document.title=title+' | Sala Lan Anh Hotel & Villas'
 $('meta[name=description]').content=intro
 $('#partnership').innerHTML=`
 <section class="cover">
  <img src="media/catalog-hotel-12-exterior.webp" alt="Sala Lan Anh Hotel 12" fetchpriority="high">
  <div><span class="kicker">${t('Định hướng phát triển · Toàn quốc','Development vision · Vietnam','发展方向 · 越南全国')}</span><h1>${t('Nhượng quyền khách sạn & resort Sala Lan Anh hướng tới chuẩn vận hành 4 sao','Sala Lan Anh expands hotel & resort franchising across Vietnam with a four-star goal','Sala Lan Anh 在越南全国推进以四星级为目标的酒店及度假村加盟计划')} <span aria-hidden="true">💙</span></h1><p>${intro}</p>
  <a class="cta" href="#profile">${t('Hồ sơ & liên hệ','Brochure & contact','加盟资料与联系')} ↓</a>
  <a href="#standards">${t("Xem tiêu chuẩn 4 sao","Four-star criteria","四星级标准")} ↓</a>
  <a href="${pageUrl('hop-tac-thuong-mai')}">${partnershipTitle()} →</a>
  <a href="#guide">${t('Đánh giá dự án của bạn','Assess your project','评估您的项目')} ↓</a></div>
 </section>
 ${hotelStandards()}
 ${franchiseProfile()}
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
 // Older browsers ignore the exclusive group on <details>.
 if(!('name' in document.createElement('details'))){
  const rows=all('#standards details,#profile details')
  rows.forEach(row=>row.addEventListener('toggle',()=>{
   if(row.open) rows.forEach(other=>{if(other!==row && other.parentElement===row.parentElement) other.open=false})
  }))
 }
}
renderSite()
