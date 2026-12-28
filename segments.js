const segments=()=>[
 {
  id:'international-experts',
  zone:0,
  related:['hr-relocation', 'fdi-companies'],
  photo:'room0',
  icon:'M2 12H22M12 2A10 10 0 1 0 12 22A10 10 0 1 0 12 2M12 2Q3 12 12 22Q21 12 12 2',
  title:t('Chuyên gia quốc tế','International experts','国际专家'),
  lead:t('Cho biết ngôn ngữ bạn muốn dùng và thời hạn công tác.','Tell us your preferred language and assignment dates.','请说明沟通语言和派驻期限。'),
  heading:t("Công tác ngắn ngày hay ở lại nhiều tháng?","A site visit or a months-long posting?","短期考察还是长期派驻？"),
  situation:t("Ngày kết thúc có thể đổi sau khi bạn đến. Tách thời gian chắc chắn ở khỏi khoảng thời gian có thể gia hạn để so sánh phương án.","Your assignment may change after arrival. Separate confirmed nights from possible extensions when comparing options.","抵达后派驻期限可能调整。请将确定入住的日期和可能续住的日期分开，以便比较方案。"),
  needs:t("Với chuyến ngắn, hỏi cách nhận phòng muộn. Với kỳ ở dài, xác nhận góc làm việc, kết nối mạng, giặt là và ngôn ngữ hỗ trợ trước khi chọn phòng.","For short visits ask about late arrival. For longer stays confirm workspace, internet, laundry and language support before choosing a room.","短住请询问晚到手续。长住请先确认办公空间、网络、洗衣及语言支持。"),
  steps:t("Ghi giờ đến địa phương / Chọn ngôn ngữ liên hệ / Hỏi hạn báo gia hạn","Give local arrival time / Specify contact language / Ask about extension deadlines","注明当地抵达时间 / 选择沟通语言 / 询问续住期限"),
  example:t("Một kỹ sư ở 10 đêm, có thể thêm 4 đêm. Hãy hỏi giá cho 10 đêm và điều kiện giữ nguyên phòng nếu kéo dài.","An engineer needs ten nights and possibly four more. Ask for the ten-night quote and the terms for keeping the same room.","工程师先住十晚，可能再住四晚。请询问十晚报价及原房续住条件。"),
  question:t("Tôi có thể nhận phòng sau nửa đêm?","Can I arrive after midnight?","午夜后能入住吗？"),
  answer:t("Ghi cả ngày và giờ hạ cánh, sau đó xác nhận đêm đầu cần đặt và cách liên hệ lễ tân khi đến.","Include the landing date and time, then confirm the first night to reserve and how to reach reception on arrival.","请注明落地日期与时间，核实首晚应订日期和到店联系方法。")
 },
 {
  id:'fdi-companies',
  zone:0,
  related:['manufacturing', 'hr-relocation'],
  photo:'room2',
  icon:'M3 21V3H15V21M15 9H21V21H2M7 7H10M7 12H10M7 17H10',
  title:t('Doanh nghiệp FDI','FDI companies','外资企业'),
  lead:t('Tổng hợp nhu cầu của nhiều phòng ban trong một yêu cầu.','Combine requests from multiple departments in one enquiry.','汇总各部门住宿需求，统一询价。'),
  heading:t("Một đầu mối cho nhiều phòng ban","One enquiry across departments","多部门统一询价"),
  situation:t("Các bộ phận có thể dùng cùng lịch công tác nhưng khác ngân sách. Gom nhu cầu theo từng đơn vị thanh toán trước khi xin báo giá chung.","Departments may share travel dates but have different budgets. Group room requests by paying entity before requesting a consolidated quote.","多个部门可能同期出差但预算不同。统一询价前请按付款单位汇总用房。"),
  needs:t("Lập bảng số phòng theo đêm, loại giường và bộ phận. Trao đổi về hợp đồng, kỳ thanh toán, cách tách hóa đơn và chi phí cá nhân.","List rooms by night, bed type and department. Discuss contract terms, billing cycles, split invoices and personal incidentals.","按每晚房量、床型和部门制表，协商合同、结算周期、分开发票与个人消费。"),
  steps:t("Chọn người phê duyệt / Gom lịch theo đơn vị / Xác nhận điều khoản bằng văn bản","Choose an approver / Consolidate by entity / Confirm terms in writing","指定审批人 / 按单位汇总 / 书面确认条款"),
  example:t("Hai phòng ban cần 3 và 5 phòng cùng tuần. Đề nghị báo giá 8 phòng với hai dòng chi phí riêng.","Two departments need three and five rooms in the same week. Request eight rooms with two separate cost lines.","同一周两个部门分别需三间和五间房。可询价八间并要求分列费用。"),
  question:t("Có thể xuất hóa đơn riêng cho từng đơn vị?","Can each entity receive a separate invoice?","能按单位分别开票吗？"),
  answer:t("Xác nhận với cơ sở trước khi ký. Chỉ chuyển thông tin xuất hóa đơn qua kênh đã thống nhất sau khi hai bên chốt yêu cầu.","Check with the property before signing. Share billing details through the agreed channel once requirements are settled.","签约前请先与分店核实。双方确认要求后，再通过约定渠道提供开票资料。")
 },
 {
  id:'contractors-engineers',
  zone:0,
  related:['long-thanh-airport', 'manufacturing'],
  photo:'room1',
  icon:'M2 17H22V20H2ZM4 17Q4 6 12 6T20 17M10 12V4H14V12',
  title:t('Nhà thầu & kỹ sư','Contractors & engineers','承包商与工程师'),
  lead:t('Chia đợt lưu trú theo tiến độ công trường.','Plan stays around construction milestones.','根据施工进度安排分批入住。'),
  heading:t("Bố trí phòng theo từng giai đoạn thi công","Room schedules by construction phase","按施工阶段安排客房"),
  situation:t("Đội lắp đặt và nghiệm thu có thể đến lệch ngày. Đếm số phòng cao nhất trong những đêm giao ca thay vì cộng tổng số người của cả dự án.","Installation and inspection teams may overlap. Calculate peak rooms on handover nights instead of adding up everyone on the project.","安装和验收团队可能错峰抵达。请计算交接期间每晚的用房峰值，避免直接按项目总人数订房。"),
  needs:t("Ghi từng đợt nhận và trả phòng, nhu cầu giường riêng và giờ bàn giao. Hỏi thời gian dọn phòng giữa hai nhóm và phí đổi lịch nếu có.","List each arrival, departure, bed preference and handover time. Ask about turnaround between groups and possible change fees.","列出每批入住、退房、床型和交接时间。请确认两批间清洁所需时间及可能的改期费用。"),
  steps:t("Chia lịch theo hạng mục / Đánh dấu đêm trùng / Chốt người báo thay đổi","Divide by work package / Flag overlapping nights / Name the change coordinator","按工序分组 / 标明重叠夜晚 / 指定变更联系人"),
  example:t("Nhóm A trả 4 phòng chiều thứ Sáu nhưng nhóm B đến từ sáng. Hỏi phương án chờ hoặc đặt thêm đêm trước khi hẹn giờ bàn giao.","Team A leaves four rooms on Friday afternoon, but team B arrives that morning. Check waiting options or an extra night before promising a handover.","甲组周五下午退四间房，乙组早上已到。确定交接时间前请咨询等候安排或加订一晚。"),
  question:t("Nếu tiến độ lùi thì ai báo đổi lịch?","Who reports a project delay?","工期推迟由谁通知？"),
  answer:t("Người điều phối gửi lịch mới cùng số phòng bị ảnh hưởng và đợi cơ sở xác nhận lại từng đợt.","The coordinator should send revised dates and affected room counts, then await confirmation for each wave.","由协调人提交新日期和受影响的房间数，逐批等待分店确认。")
 },
 {
  id:'manufacturing',
  zone:2,
  related:['fdi-companies', 'logistics-warehousing'],
  photo:'sala2',
  icon:'M2 21V3H6L7 12L14 7V12L22 7V21ZM6 17H8M12 17H14M18 17H19',
  title:t('Nhà máy sản xuất','Manufacturers','生产工厂'),
  lead:t('Ghi rõ ca làm việc và cổng nhà máy để đối chiếu tuyến đường.','Specify shifts and the factory gate to compare routes.','注明班次和厂区入口，便于核对路线。'),
  heading:t("Lịch lưu trú theo ca sản xuất","Accommodation around factory shifts","配合工厂班次安排住宿"),
  situation:t("Một nhà máy có thể có nhiều cổng, mỗi cổng phục vụ một ca khác nhau. So sánh tuyến đến đúng điểm tập trung trước khi chọn cơ sở.","A plant can have several gates serving different shifts. Compare routes to the actual meeting point before selecting a property.","同一工厂不同班次可能使用不同入口。选店前请按实际集合点核对路线。"),
  needs:t("Với lịch lặp lại, ghi rõ ngày đổi ca và cuối tuần cần giữ phòng. Hỏi về giờ dọn phòng cho người ngủ ban ngày và bữa sáng trước ca.","For recurring stays mark shift changes and weekends to retain rooms. Ask about housekeeping for daytime sleepers and breakfast before shifts.","周期性住宿请注明换班日及周末是否留房，咨询白天休息时的清洁安排和班前早餐。"),
  steps:t("Chọn cổng nhà máy / Gửi chu kỳ làm việc / Kiểm tra từng tuần","Identify the gate / Share the shift cycle / Check each week","选定厂门 / 提供排班周期 / 逐周核对"),
  example:t("Đội bảo trì làm ba đêm mỗi tuần trong một tháng. Gửi bốn khoảng ngày riêng để tránh tính cả thời gian về nhà.","A maintenance crew works three nights a week for four weeks. List four separate stays to exclude nights at home.","维修组连续四周每周值三个夜班。请分列四段住宿，扣除回家休息的日期。"),
  question:t("Ca đêm kết thúc lúc 6 giờ sáng thì đặt ngày nào?","Which date should I book after a shift ending at 6 am?","早上六点下夜班应订哪天？"),
  answer:t("Nêu giờ cần vào phòng và giờ rời phòng. Hỏi lễ tân có cần đặt từ đêm trước để nhận phòng sớm hay không.","State when you need access and when you leave. Ask if early access requires reserving the preceding night.","说明需要进房和离房的时间，询问提前入住是否要预订前一晚。")
 },
 {
  id:'long-thanh-airport',
  zone:1,
  related:['contractors-engineers', 'logistics-warehousing'],
  photo:'sala3',
  icon:'M2 14L10 9V4Q12 0 14 4V9L22 14V16L14 14V19L16 21H8L10 19V14L2 16Z',
  title:t('Dự án sân bay Long Thành','Long Thành airport teams','隆城机场项目团队'),
  lead:t('Lên lịch phòng cho từng nhóm thi công và giám sát.','Schedule rooms for each construction and supervision team.','按施工和监理团队分别规划用房。'),
  heading:t("Lưu trú cho đội dự án sân bay Long Thành","Stays for Long Thành airport project teams","隆城机场项目团队住宿"),
  situation:t("Nhà thầu và giám sát có thể tập trung ở các lối vào khác nhau. Dùng điểm hẹn do đơn vị thi công cung cấp khi đối chiếu bản đồ.","Contractors and supervisors may use different entrances. Compare routes using the meeting point provided by your site team.","承包商与监理可能使用不同入口。核对地图时请以施工单位指定的集合点为准。"),
  needs:t("Tách nhu cầu của đội thi công và đoàn kiểm tra ngắn ngày. Xác nhận giờ nhận phòng, chỗ dừng xe đoàn và phương án ăn sớm với từng cơ sở.","Separate the site crew from short inspection visits. Check arrival hours, vehicle drop-off space and early meal options with each property.","施工队与短期检查组分开安排。请逐店确认入住时间、车辆停靠及提前用餐需求。"),
  steps:t("Xác định điểm hẹn / Chia lịch theo nhóm / Xác nhận trước ngày đến","Confirm meeting points / Separate team schedules / Recheck before arrival","确定集合点 / 按组排期 / 抵达前复核"),
  example:t("Đội thi công ở hai tuần, giám sát đến hai đêm cuối. Ghi số phòng tăng thêm ở hai đêm đó kèm giờ tập trung.","A crew stays two weeks and supervisors join for the last two nights. Specify the extra rooms for those nights and the meeting time.","施工队住两周，监理最后两晚到场。请标明这两晚新增的房量和集合时间。"),
  question:t("Khách sạn có sắp xếp quyền vào công trường không?","Does the hotel arrange site access?","酒店能安排工地通行吗？"),
  answer:t("Liên hệ đơn vị phụ trách công trường về giấy phép và lối vào. Yêu cầu tại đây chỉ liên quan đến lưu trú.","Contact the site operator for permits and entrances. This enquiry covers accommodation only.","通行证和入口请向现场管理方确认。此处仅受理住宿咨询。")
 },
 {
  id:'logistics-warehousing',
  zone:6,
  related:['manufacturing', 'contractors-engineers'],
  photo:'sala1',
  icon:'M2 6H14V17H8M4 17H2V6M14 10H19L22 14V17H20M14 17H16M8 18A2 2 0 1 0 4 18A2 2 0 1 0 8 18M20 18A2 2 0 1 0 16 18A2 2 0 1 0 20 18',
  title:t('Logistics, cảng & kho vận','Logistics, ports & warehousing','物流、港口与仓储'),
  lead:t('Đối chiếu vị trí kho, cảng và giờ nhận ca.','Check warehouse and port locations against shift times.','结合交班时间核对仓库及港口位置。'),
  heading:t("Nghỉ giữa các ca kho và cảng","Rest between warehouse and port shifts","仓库与港口轮班住宿"),
  situation:t("Giờ giao nhận có thể thay đổi theo chuyến hàng. Phân biệt cổng xe tải và lối đón nhân viên khi so sánh tuyến đi làm.","Delivery windows can move with cargo schedules. Distinguish truck gates from staff pickup points when comparing routes.","交接时间可能随货运安排调整。比较通勤路线时请区分货车入口与员工接送点。"),
  needs:t("Ghi ca sớm nhất, giờ về muộn nhất và thời gian nghỉ giữa ca. Hỏi về nơi dừng xe theo loại phương tiện và cách báo trễ.","Give earliest start, latest return and rest window. Ask where your vehicle type can stop and how to report delays.","注明最早上班、最晚返回和休息时段。按车型询问停靠地点和延误通知方式。"),
  steps:t("Đánh dấu kho hoặc cảng / Đối chiếu giờ giao ca / Báo khi lịch hàng thay đổi","Identify the depot or port / Check handover times / Report cargo delays","标明仓库或港口 / 核对交班时间 / 通知货期变化"),
  example:t("Một nhóm kiểm kê ở gần cảng trong 6 đêm rồi chuyển sang kho khác. Kiểm tra tuyến mới trước khi hỏi gia hạn tại cùng khách sạn.","An inventory team spends six nights working at a port before moving to a warehouse. Check the new route before extending the stay.","盘点组在港口工作六晚后转到另一仓库。原店续住前请核对新路线。"),
  question:t("Có chỗ đỗ xe tải qua đêm không?","Can trucks park overnight?","货车可以过夜停放吗？"),
  answer:t("Nêu loại xe và kích thước để cơ sở kiểm tra giới hạn lối vào và phương án đỗ. Chờ xác nhận trước khi điều xe.","Provide vehicle type and dimensions for access and parking checks. Wait for confirmation before dispatch.","请提供车型和尺寸以核实出入口限制和停放方案。确认后再派车。")
 },
 {
  id:'hr-relocation',
  zone:5,
  related:['international-experts', 'fdi-companies'],
  photo:'media/hotel-8',
  icon:paths[2],
  title:t('Nhân sự & điều phối lưu trú','HR & relocation agencies','人力资源与安置机构'),
  lead:t('Ghi rõ đầu mối và lịch chuyển đến của từng nhóm.','List coordinators and move-in dates for each group.','注明各组负责人和入住日期。'),
  heading:t("Điều phối chỗ ở khi chuyển nơi làm việc","Coordinate temporary housing for new arrivals","员工异地调动过渡住宿"),
  situation:t("Nhân sự có thể đến trước khi nhận nhà dài hạn. Chọn một đầu mối được ủy quyền để cập nhật ngày đến và tránh yêu cầu trùng.","Staff may arrive before permanent housing is ready. Assign one authorized coordinator to update dates and prevent duplicate requests.","员工可能在长期住房交付前到达。指定一名授权协调人更新抵达日期，避免重复申请。"),
  needs:t("Nhóm yêu cầu theo tuần đến, số phòng và ngày dự kiến chuyển nhà. Xin điều kiện rút ngắn kỳ ở và ngôn ngữ có thể hỗ trợ khi nhận phòng.","Group requests by arrival week, room count and planned move-in. Ask about shortening the stay and language support at check-in.","按抵达周、房间数和搬家日期汇总需求，询问提前退房条件及入住语言支持。"),
  steps:t("Chỉ định đầu mối / Tổng hợp lịch ẩn danh / Xác nhận thay đổi ngày chuyển nhà","Authorize a coordinator / Share anonymous counts / Confirm move-in changes","指定协调人 / 匿名汇总房量 / 确认搬迁日期变更"),
  example:t("Ba nhân viên đến thứ Hai, hai người đến thứ Năm. Dùng mã nhóm và số phòng cho từng đợt khi xin báo giá ban đầu.","Three employees arrive Monday and two Thursday. Use group codes and room counts for each wave in the first enquiry.","三人周一到，两人周四到。初次询价请按批次使用组别代号和房间数。"),
  question:t("Cần gửi hồ sơ nhân viên khi hỏi giá không?","Are employee records needed for a quote?","询价需要员工档案吗？"),
  answer:t("Chỉ cung cấp số lượng và lịch dự kiến. Không đưa hộ chiếu hay hồ sơ cá nhân vào phần ghi chú.","Provide counts and proposed dates only. Leave passports and personnel files out of the notes.","只需提供人数及预计日期。请勿在备注中填写护照或员工档案信息。")
 }
]

function segmentImage(item,hero=false){
 const file='media/stay-'+item.photo.split('/').pop()
 return `<img width="800" height="533" alt="" ${hero?'fetchpriority="high"':'loading="lazy"'}
 src="${file}.webp" srcset="${file}-480.webp 480w, ${file}.webp 800w"
 sizes="(min-width: 720px) ${hero?'50vw':'400px'}, 100vw">`
}
