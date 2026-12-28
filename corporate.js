const audiences=()=>[
 ['room0','M2 12H22M12 2A10 10 0 1 0 12 22A10 10 0 1 0 12 2M12 2Q3 12 12 22Q21 12 12 2',
 t('Chuyên gia quốc tế','International experts','国际专家'),t('Cho biết ngôn ngữ bạn muốn dùng và thời hạn công tác.','Tell us your preferred language and assignment dates.','请说明沟通语言和派驻期限。')],
 ['room2','M3 21V3H15V21M15 9H21V21H2M7 7H10M7 12H10M7 17H10',
 t('Doanh nghiệp FDI','FDI companies','外资企业'),t('Tổng hợp nhu cầu của nhiều phòng ban trong một yêu cầu.','Combine requests from multiple departments in one enquiry.','汇总各部门住宿需求，统一询价。')],
 ['room1','M2 17H22V20H2ZM4 17Q4 6 12 6T20 17M10 12V4H14V12',
 t('Nhà thầu & kỹ sư','Contractors & engineers','承包商与工程师'),t('Chia đợt lưu trú theo tiến độ công trường.','Plan stays around construction milestones.','根据施工进度安排分批入住。')],
 ['sala2','M2 21V3H6L7 12L14 7V12L22 7V21ZM6 17H8M12 17H14M18 17H19',
 t('Nhà máy sản xuất','Manufacturers','生产工厂'),t('Ghi rõ ca làm việc và cổng nhà máy để đối chiếu tuyến đường.','Specify shifts and the factory gate to compare routes.','注明班次和厂区入口，便于核对路线。')],
 ['sala3','M2 14L10 9V4Q12 0 14 4V9L22 14V16L14 14V19L16 21H8L10 19V14L2 16Z',
 t('Dự án sân bay Long Thành','Long Thành airport teams','隆城机场项目团队'),t('Lên lịch phòng cho từng nhóm thi công và giám sát.','Schedule rooms for each construction and supervision team.','按施工和监理团队分别规划用房。')],
 ['sala1','M2 6H14V17H8M4 17H2V6M14 10H19L22 14V17H20M14 17H16M8 18A2 2 0 1 0 4 18A2 2 0 1 0 8 18M20 18A2 2 0 1 0 16 18A2 2 0 1 0 20 18',
 t('Logistics, cảng & kho vận','Logistics, ports & warehousing','物流、港口与仓储'),t('Đối chiếu vị trí kho, cảng và giờ nhận ca.','Check warehouse and port locations against shift times.','结合交班时间核对仓库及港口位置。')],
 ['sala6',paths[2],t('Nhân sự & điều phối lưu trú','HR & relocation agencies','人力资源与安置机构'),t('Ghi rõ đầu mối và lịch chuyển đến của từng nhóm.','List coordinators and move-in dates for each group.','注明各组负责人和入住日期。')]
]

function questions(){
 return [
 [t('Có thể ở dài hạn không?','Can I arrange a long stay?','可以长期入住吗？'),t('Hãy gửi ngày dự kiến và nhu cầu gia hạn để lễ tân kiểm tra từng cơ sở.','Send your dates and any extension plans so reception can check each property.','请提供日期和续住计划，前台将逐店核实。')],
 [t('Doanh nghiệp nhận báo giá thế nào?','How do we get a corporate quote?','企业如何获取报价？'),t('Gửi yêu cầu qua email hoặc Zalo. Lễ tân kiểm tra số phòng theo ngày trước khi báo giá.','Send the enquiry by email or Zalo. Reception checks availability for your dates before quoting.','通过邮件或 Zalo 发送需求，前台核实房量后报价。')],
 [t('Có thể đặt nhiều phòng cho đoàn chuyên gia?','Can we request several rooms for a team?','专家团可以预订多间房吗？'),t('Có thể yêu cầu nhiều phòng. Ghi số khách và số phòng cho mỗi đợt, chờ xác nhận trước khi chốt lịch.','Yes. List guests and rooms for each arrival and await confirmation before finalising plans.','可以申请多间房。请列出每批人数和房间数，待确认后再敲定行程。')],
 [t('Chọn cơ sở gần nhà máy hoặc sân bay thế nào?','Which property suits our factory or airport site?','怎样选靠近工厂或机场的分店？'),t('Chọn khu vực và kiểm tra tuyến đường đến đúng cổng trên Google Maps.','Filter by area and check the route to your exact entrance in Google Maps.','按区域筛选，再用 Google Maps 核对到指定入口的路线。')],
 [t('Thanh toán, hóa đơn và đổi lịch ra sao?','What about payment, invoices and date changes?','如何付款、开票和改期？'),t('Thống nhất phương thức thanh toán, thông tin hóa đơn và hạn đổi lịch bằng văn bản trước khi đặt.','Agree on payment, invoice details and change deadlines in writing before booking.','预订前请书面约定付款方式、开票信息与改期时限。')]
 ]
}

function areas(){
 const park=t('KCN','Industrial park','工业园区')
 return ['Long Thành',t('Sân bay quốc tế Long Thành','Long Thành International Airport','隆城国际机场'),
 ...['Long Thành','Long Đức','Lộc An – Bình Sơn'].map(name=>park+' · '+name),
 'Nhơn Trạch','Phước An',t('KCN lân cận Nhơn Trạch','Industrial parks near Nhơn Trạch','仁泽周边工业园区')]
}

function showProperties(){
 const zone=Number($('#area').value)
 const matches=branches.filter(([id,region,address])=>region===Number(zone>=5)&&(zone!==6||address.includes('Phước An')))
 $('#properties').innerHTML=matches.map(b=>{
  const [id,,address,map]=b
  const rooms=roomListings.filter(r=>r.site===id)
  const labels=rooms.map(({slug})=>t(products[slug].name,...productNames[slug]))
  const image=rooms.length?'media/'+rooms[0].slug+'.jpg':null
  return `<article>
   ${image?`<img loading="lazy" src="${image}" alt="${labels[0]}">`:''}
   <div><h3>${nameOf(b)}</h3><p>${address}, ${regions[b[1]]}, Đồng Nai</p>
   <small>${labels.join(' · ')||t('Liên hệ xác nhận hạng phòng và ảnh.','Contact reception for room types and photos.','请联系前台确认房型及照片。')}</small>
   ${[6,8].includes(id)?'<small>'+t('Hotel 6 và 8 chung ghim. Hãy xác nhận số căn.','Hotels 6 and 8 share a pin. Confirm the unit number.','6 号和 8 号酒店共用定位点，请确认楼号。')+'</small>':''}
   <div class="routes">${map?outgoing(branchMap(b),icon(0)+' Google Maps ↗'):t('Hỏi đường tại lễ tân','Ask reception for directions','请向前台咨询路线')}
   <a href="${bookingLink(id)}">${t('Hỏi phòng','Check rooms','咨询客房')} →</a>${findButton(b)}</div></div>
  </article>`
 }).join('')
}

function stayOptions(){
 return [
  [t('Ngắn ngày','Short visits','短期出差'),t('Một chuyến khảo sát nhà máy','A factory visit','工厂考察'),
   t('Chọn khu vực làm việc rồi kiểm tra đường từ khách sạn đến đúng cổng nhà máy. Khi hỏi phòng, ghi giờ đến dự kiến, giờ vào ca và nhu cầu ăn sáng sớm để lễ tân kiểm tra.','Choose your work area and check the route to the correct factory gate. Include your arrival time, shift start and any early breakfast request so reception can check what is possible.','先选择工作区域，核对酒店到指定厂门的路线。询房时请注明预计抵达时间、上班时间和是否需要提前用早餐，以便前台核实。'),'room2.jpg'],
  [t('Dài hạn','Long stays','长期派驻'),t('Chỗ ở cho cả kỳ công tác','A base for the whole assignment','为整个派驻期安排住宿'),
   t('Ghi ngày bắt đầu, ngày dự kiến kết thúc và những cuối tuần bạn cần giữ phòng. Nếu cần bàn làm việc, giặt là hoặc gia hạn từng tháng, hãy đề nghị cơ sở xác nhận dịch vụ và chi phí riêng.','List your start date, expected end date and weekends when you need to keep the room. Ask the property to confirm a desk, laundry or monthly extensions and any additional costs.','注明开始和预计结束日期，以及周末是否留房。如需书桌、洗衣或按月续住，请向分店确认服务及额外费用。'),'room1.jpg'],
  [t('Theo đoàn','Group stays','团队入住'),t('Nhiều nhóm đến khác ngày','Staggered arrivals','分批抵达'),
   t('Chia lịch theo từng đợt với số người, số phòng và loại giường. Chỉ định người được phép đổi lịch và thống nhất khoản nào công ty thanh toán trước khi xác nhận phòng.','Break down guests, rooms and bed preferences by arrival date. Identify who can change dates and agree which costs the company will cover before confirming.','按抵达日期列出人数、房间数和床型需求。订房前请指定有权改期的联系人，并商定公司承担的费用。'),'sala3.jpg']
 ]
}

function stayExample(){
 return `<section class="night"><div class="block story">
 <img loading="lazy" src="sala2.jpg" alt="Sala Lan Anh Hotel 10">
 <div><span class="kicker">${t('Ví dụ bố trí đoàn','Example itinerary','团队住宿示例')}</span>
 <h2>${t('5 phòng trong 14 đêm','5 rooms for 14 nights','5 间房，14 晚')}</h2>
 <p>${t('Một đoàn kỹ sư thay ca sau tuần đầu. Nếu giữ đủ 5 phòng suốt hai tuần, doanh nghiệp cần báo giá cho 70 đêm phòng. Hãy ghi ngày bàn giao phòng và giờ đến của nhóm tiếp theo để lễ tân kiểm tra khoảng thời gian chuyển ca.','An engineering team rotates after week one. Keeping all five rooms for two weeks means requesting a quote for 70 room nights. Share the handover date and the next team’s arrival time so reception can check the changeover.','工程团队在第一周后轮换。若连续两周保留全部五间房，需按 70 间夜询价。请注明交接日期和下一批人员的抵达时间，方便前台核实衔接安排。')}</p>
 <a href="#quote">${t('Soạn yêu cầu cho đoàn của bạn','Prepare your group enquiry','填写团队询价需求')} →</a></div></div></section>`
}

function render(){
 const options=stayOptions()
 const old=$('#quoteForm')
 const values=old?new FormData(old):null
 const zone=$('#area')?.value||'0'
 document.title=corporateTitle()+' | Long Thành & Nhơn Trạch · Sala Lan Anh'
 $('meta[name=description]').content=t('Lưu trú chuyên gia Long Thành, khách sạn doanh nghiệp Nhơn Trạch. Tìm cơ sở ở Đồng Nai và yêu cầu báo giá dài hạn theo đoàn.','Corporate accommodation and long-stay hotel options in Long Thành and Nhơn Trạch, Đồng Nai. Compare properties and request a group quote.','查找同奈省隆城和仁泽的企业及专家住宿，比较酒店并咨询团队长住报价。')
 const quote=t('Nhận báo giá doanh nghiệp','Request a corporate quote','获取企业报价')
 const find=t('Tìm cơ sở phù hợp','Find a property','查找合适分店')
 const steps=t(['Tiếp nhận nhu cầu','Xác nhận phòng','Báo giá','Thống nhất hợp đồng','Phục vụ & hỗ trợ'],['Review needs','Confirm rooms','Provide quote','Agree on terms','Stay & support'],['接收需求','确认房源','提供报价','商定合同','入住及支持'])
 $('#stays').innerHTML=`
 <section class="cover">
  <img src="room0.jpg" fetchpriority="high" alt="${t('Phòng nghỉ tại Long Thành','Guest room in Long Thành','隆城客房')}">
  <div><span class="kicker">Long Thành · Nhơn Trạch</span>
  <h1>${corporateTitle()}</h1>
  <p>${t('Giải pháp lưu trú dành cho chuyên gia và doanh nghiệp tại Đồng Nai.','Accommodation for visiting experts and business teams in Đồng Nai.','为同奈省的专家及企业团队提供住宿方案。')}</p>
  <a class="cta" href="#quote">${quote} ↗</a><a href="#finder">${find} ↓</a></div>
 </section>
 ${guide(t('Đoàn của bạn lưu trú thế nào?','Plan your stay','选择住宿方式'),options)}
 <section class="block" id="finder"><span class="kicker">01 / Đồng Nai</span><h2>${find}</h2>
 <label>${t('Khu vực làm việc','Work area','工作区域')}<select id="area">${areas().map((a,i)=>`<option value="${i}">${a}</option>`).join('')}</select></label>
 <p>${t('Danh sách theo địa bàn, không xếp theo khoảng cách. Kiểm tra tuyến đến cổng làm việc và xác nhận tiện ích với từng cơ sở.','Grouped by district, without distance ranking. Check routes to your work entrance and confirm amenities with each property.','按地区列出，不按距离排序。请核对前往工作地点入口的路线，并向各店确认设施。')}</p>
 <div class="tilesB" id="properties" aria-live="polite"></div></section>
 <section class="band"><div class="block"><span class="kicker">02 / Sala Lan Anh</span>
 <h2>${t('Nhu cầu của từng đoàn','Plan for your team','团队住宿需求')}</h2>
 <div class="tilesB audiences">${audiences().map(([photo,path,title,desc])=>`<article><img loading="lazy" src="${photo}.jpg" alt=""><div><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg><h3>${title}</h3><p>${desc}</p></div></article>`).join('')}</div></div></section>
 <section class="block"><span class="kicker">03 / B2B</span>
 <h2>${t('Hợp tác doanh nghiệp','Corporate arrangements','企业合作')}</h2>
 <p>${t('Từ chuyến công tác ngắn ngày đến lưu trú dài hạn theo hợp đồng, hãy gửi lịch từng đoàn chuyên gia để chúng tôi kiểm tra cách bố trí và báo giá theo số phòng, số đêm.','For short visits or long-term contracts, share each team’s schedule so we can check room allocations and quote by room count and length of stay.','无论短期出差还是长期合同住宿，请提供各专家团队的行程，以便核实分房方案并按房间数及住宿天数报价。')}</p>
 <p>${t('Hai bên thỏa thuận về hợp đồng, thanh toán, hóa đơn và đầu mối quản lý đặt phòng.','Both parties agree on contract terms, payment, invoicing and booking coordination.','双方协商合同、付款、开票及预订管理事宜。')}</p>
 <ol>${steps.map(s=>'<li>'+s+'</li>').join('')}</ol>
 </section>
 ${stayExample()}
 <section class="band" id="quote"><div class="block"><h2>${quote}</h2>${quoteForm()}</div></section>
 <section class="block"><h2>${t('Câu hỏi thường gặp','Frequently asked questions','常见问题')}</h2>
 ${questions().map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>`
 $('#area').value=zone
 $('#area').onchange=showProperties
 showProperties()
 bindGuide(options)
 bindQuote(values)
}

const fields=()=>[
 ['company',t('Tên doanh nghiệp','Company','企业名称')],
 ['country',t('Quốc gia / vùng lãnh thổ','Country / territory','国家或地区')],
 ['person',t('Người liên hệ','Contact person','联系人')],
 ['email',t('Email','Email','电子邮箱'),'email'],
 ['phone',t('Điện thoại / Zalo','Phone / Zalo','电话 / Zalo'),'tel'],
 ['work',t('Khu công nghiệp hoặc nơi làm việc','Industrial park or work site','工业园区或工作地点')],
 ['arrival',t('Ngày đến','Arrival','入住日期'),'date'],
 ['departure',t('Ngày đi','Departure','离店日期'),'date'],
 ['guests',t('Số người','Guests','人数'),'number'],
 ['rooms',t('Số phòng','Rooms','房间数'),'number'],
 ['extras',t('Tiện ích cần xác nhận','Amenities to confirm','需确认的设施和服务'),'textarea'],
 ['notes',t('Yêu cầu khác','Other requests','其他需求'),'textarea']
]

function quoteForm(){
 return `<p>${t('Vui lòng ghi nhu cầu về góc làm việc, ăn uống, giặt là, đưa đón, an ninh hoặc ngôn ngữ hỗ trợ. Mỗi cơ sở cần xác nhận riêng.','List any workspace, meals, laundry, transfers, security or language support you need. Each property must confirm these separately.','请说明办公、用餐、洗衣、接送、安保或语言支持需求，具体服务须逐店确认。')}</p>
 <p>${t('* Bắt buộc. Biểu mẫu chỉ soạn nội dung. Bạn cần gửi qua email hoặc Zalo.','* Required. This form prepares a draft only. Send it yourself by email or Zalo.','* 必填。本表仅生成草稿，请自行通过邮件或 Zalo 发送。')}</p>
 <form id="quoteForm" novalidate>
 ${fields().map(([name,title,type='text'])=>`<label>${title}${type==='textarea'?`<textarea maxlength="600" name="${name}"></textarea>`:` *<input required name="${name}" type="${type}" ${type==='number'?'min="1" step="1"':'maxlength="120"'}>`}</label>`).join('')}
 <label class="wide"><input type="checkbox" name="consent" required> ${t('Tôi đồng ý để Sala Lan Anh xử lý dữ liệu liên hệ nhằm phản hồi yêu cầu báo giá này.','I agree to Sala Lan Anh processing my contact data to respond to this enquiry.','我同意 Sala Lan Anh 为回复本次询价而处理我的联系信息。')} *</label>
 <span id="quoteError" role="alert"></span>
 <button class="cta wide">${t('Soạn yêu cầu báo giá','Prepare enquiry','生成询价草稿')} →</button>
 <div class="wide" id="draft" hidden>
 <label>${t('Chưa gửi. Sao chép nội dung bên dưới vào email hoặc Zalo rồi nhấn gửi trong ứng dụng.','Unsent. Copy this draft into email or Zalo and press send in that app.','尚未发送。请复制下方内容到邮件或 Zalo，并在应用中发送。')}<textarea readonly></textarea></label>
 <div class="routes"><a id="compose"></a>${$('#contact a[href*="zalo.me"]').outerHTML}</div>
 </div></form>`
}

function bindQuote(values){
 const form=$('#quoteForm'),draft=$('#draft'),error=form.querySelector('[role=alert]')
 const controls=form.elements
 if(values)for(const [key,value] of values){
  if(key==='consent')controls.consent.checked=true
  else controls.namedItem(key).value=value
 }
 const now=new Date()
 controls.arrival.min=new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
 form.oninput=()=>{
  draft.hidden=true
  error.textContent=''
  const invalid=form.querySelector('[aria-invalid]')
  invalid?.removeAttribute('aria-describedby')
  invalid?.removeAttribute('aria-invalid')
  draft.querySelector('textarea').value=''
  $('#compose').removeAttribute('href')
 }
 form.onsubmit=e=>{
  e.preventDefault()
  const fail=(input,message)=>{
   input.closest('label').append(error)
   input.setAttribute('aria-describedby',error.id)
   error.textContent=message
   input.setAttribute('aria-invalid','true')
   input.focus()
  }
  const lines=[]
  for(const [key,label,type] of fields()){
   const input=controls.namedItem(key),value=input.value.trim()
   if(input.required&&!value)return fail(input,label+t(' — vui lòng nhập.',' — required.',' — 请填写。'))
   if(type==='email'&&!input.validity.valid)return fail(input,t('Email không hợp lệ.','Enter a valid email.','请输入有效邮箱。'))
   if(type==='tel'&&(!/^\+?[\d ().-]+$/.test(value)||!/^\d{7,15}$/.test(value.replace(/\D/g,''))))return fail(input,t('Điện thoại cần 7–15 chữ số.','Enter a phone number with 7–15 digits.','请输入 7 至 15 位电话号码。'))
   if(type==='number'&&!input.validity.valid)return fail(input,label+t(' phải là số nguyên dương.',' must be a positive integer.','必须为正整数。'))
   if(key==='arrival'&&!input.validity.valid)return fail(input,t('Ngày đến không được ở quá khứ.','Arrival cannot be in the past.','入住日期不能早于今天。'))
   if(key==='departure'&&value<=controls.arrival.value)return fail(input,t('Ngày đi phải sau ngày đến.','Departure must follow arrival.','离店日期须晚于入住日期。'))
   if(value)lines.push(label+': '+value)
  }
  if(!controls.consent.checked)return fail(controls.consent,t('Vui lòng xác nhận đồng ý xử lý dữ liệu.','Please confirm consent to data processing.','请确认同意处理联系信息。'))
  const body=lines.join('\n'),email=$('#contact a[href^="mailto:"]')
  $('#compose').textContent=email.textContent+' ↗'
  $('#compose').href=email.href+'?subject='+encodeURIComponent(corporateTitle())+'&body='+encodeURIComponent(body)
  draft.hidden=false
  const preview=draft.querySelector('textarea')
  preview.value=body
  preview.select()
  preview.scrollIntoView({block:'center'})
 }
}
renderSite()
