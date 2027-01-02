function questions(){
 return [
 [t('Có thể ở dài hạn không?','Can I arrange a long stay?','可以长期入住吗？'),t('Hãy gửi ngày dự kiến và nhu cầu gia hạn để lễ tân kiểm tra từng cơ sở.','Send your dates and any extension plans so reception can check each property.','请提供日期和续住计划，前台将逐店核实。')],
 [t('Doanh nghiệp nhận báo giá thế nào?','How do we get a corporate quote?','企业如何获取报价？'),t('Gửi biểu mẫu báo giá trên website. Lễ tân kiểm tra số phòng theo ngày trước khi báo giá.','Submit the enquiry form on the website. Reception checks availability for your dates before quoting.','通过网站提交询价，前台核实房量后报价。')],
 [t('Có thể đặt nhiều phòng cho đoàn chuyên gia?','Can we request several rooms for a team?','专家团可以预订多间房吗？'),t('Có thể yêu cầu nhiều phòng. Ghi số khách và số phòng cho mỗi đợt, chờ xác nhận trước khi chốt lịch.','Yes. List guests and rooms for each arrival and await confirmation before finalising plans.','可以申请多间房。请列出每批人数和房间数，待确认后再敲定行程。')],
 [t('Chọn cơ sở gần nhà máy hoặc sân bay thế nào?','Which property suits our factory or airport site?','怎样选靠近工厂或机场的分店？'),t('Chọn khu vực và kiểm tra tuyến đường đến đúng cổng trên Google Maps.','Filter by area and check the route to your exact entrance in Google Maps.','按区域筛选，再用 Google Maps 核对到指定入口的路线。')],
 [t('Thanh toán, hóa đơn và đổi lịch ra sao?','What about payment, invoices and date changes?','如何付款、开票和改期？'),t('Thống nhất phương thức thanh toán, thông tin hóa đơn và hạn đổi lịch bằng văn bản trước khi đặt.','Agree on payment, invoice details and change deadlines in writing before booking.','预订前请书面约定付款方式、开票信息与改期时限。')]
 ]
}

function stayOptions(){
 return [
  [t('Ngắn ngày','Short visits','短期出差'),t('Một chuyến khảo sát nhà máy','A factory visit','工厂考察'),
   t('Chọn khu vực làm việc rồi kiểm tra đường từ khách sạn đến đúng cổng nhà máy. Khi hỏi phòng, ghi giờ đến dự kiến, giờ vào ca và nhu cầu ăn sáng sớm để lễ tân kiểm tra.','Choose your work area and check the route to the correct factory gate. Include your arrival time, shift start and any early breakfast request so reception can check what is possible.','先选择工作区域，核对酒店到指定厂门的路线。询房时请注明预计抵达时间、上班时间和是否需要提前用早餐，以便前台核实。'),'room2.jpg'],
  [t('Dài hạn','Long stays','长期派驻'),t('Chỗ ở cho cả kỳ công tác','A base for the whole assignment','为整个派驻期安排住宿'),
   t('Ghi ngày bắt đầu, ngày dự kiến kết thúc và những cuối tuần bạn cần giữ phòng. Nếu cần bàn làm việc, giặt là hoặc gia hạn từng tháng, hãy đề nghị cơ sở xác nhận dịch vụ và chi phí riêng.','List your start date, expected end date and weekends when you need to keep the room. Ask the property to confirm a desk, laundry or monthly extensions and any additional costs.','注明开始和预计结束日期，以及周末是否留房。如需书桌、洗衣或按月续住，请向分店确认服务及额外费用。'),'room1.jpg'],
  [t('Theo đoàn','Group stays','团队入住'),t('Nhiều nhóm đến khác ngày','Staggered arrivals','分批抵达'),
   t('Chia lịch theo từng đợt với số người, số phòng và loại giường. Chỉ định người được phép đổi lịch và thống nhất khoản nào công ty thanh toán trước khi xác nhận phòng.','Break down guests, rooms and bed preferences by arrival date. Identify who can change dates and agree which costs the company will cover before confirming.','按抵达日期列出人数、房间数和床型需求。订房前请指定有权改期的联系人，并商定公司承担的费用。'),'media/catalog-hotel-12-exterior.webp']
 ]
}

function stayComparison(options){
 const rows=[
  [t('Giờ đến và cổng làm việc','Arrival time and work entrance','抵达时间与工作入口'),t('Nhận phòng muộn','Late check-in','延迟入住')],
  [t('Số đêm và kỳ gia hạn','Nights and extension period','晚数与续住周期'),t('Giữ phòng cuối tuần','Weekend room retention','周末留房')],
  [t('Số phòng theo từng đợt','Rooms per arrival group','每批房间数'),t('Bàn giao và đổi lịch','Handovers and schedule changes','交接与改期')]
 ]
 return `<details class="compare"><summary>${t('So sánh ba hình thức lưu trú','Compare the three stay types','对比三种住宿方式')}</summary>
 <table><thead><tr><th scope="col">${t('Kỳ ở','Stay','类型')}</th><th scope="col">${t('Cần cung cấp','Include','需提供')}</th><th scope="col">${t('Cần xác nhận','Confirm','需确认')}</th></tr></thead>
 <tbody>${rows.map(([give,ask],i)=>`<tr><th scope="row">${options[i][0]}</th><td>${give}</td><td>${ask}</td></tr>`).join('')}</tbody></table></details>`
}

function stayExample(){
 return `<section class="night"><div class="block story">
 <img loading="lazy" src="sala2.jpg" alt="Sala Lan Anh Hotel 10">
 <div><span class="kicker">${t('Ví dụ bố trí đoàn','Example itinerary','团队住宿示例')}</span>
 <h2>${t('5 phòng trong 14 đêm','5 rooms for 14 nights','5 间房，14 晚')}</h2>
 <p>${t('Một đoàn kỹ sư thay ca sau tuần đầu. Nếu giữ đủ 5 phòng suốt hai tuần, doanh nghiệp cần báo giá cho 70 đêm phòng. Hãy ghi ngày bàn giao phòng và giờ đến của nhóm tiếp theo để lễ tân kiểm tra khoảng thời gian chuyển ca.','An engineering team rotates after week one. Keeping all five rooms for two weeks means requesting a quote for 70 room nights. Share the handover date and the next team’s arrival time so reception can check the changeover.','工程团队在第一周后轮换。若连续两周保留全部五间房，需按 70 间夜询价。请注明交接日期和下一批人员的抵达时间，方便前台核实衔接安排。')}</p>
 <a href="#quote">${t('Gửi yêu cầu cho đoàn của bạn','Send your group enquiry','提交团队询价需求')} →</a></div></div></section>`
}

function render(){
 const options=stayOptions()
 const old=$('#quoteForm')
 const values=old?new FormData(old):null
 const zone=$('#area')?.value||'0'
 document.title=corporateTitle()+' | Long Thành & Nhơn Trạch · Sala Lan Anh'
 $('meta[name=description]').content=t('Lưu trú chuyên gia Long Thành, khách sạn doanh nghiệp Nhơn Trạch. Tìm cơ sở ở Đồng Nai và yêu cầu báo giá dài hạn theo đoàn.','Corporate accommodation and long-stay hotel options in Long Thành and Nhơn Trạch, Đồng Nai. Compare properties and request a group quote.','查找同奈省隆城和仁泽的企业及专家住宿，比较酒店并咨询团队长住报价。')
 const quote=quoteLabel()
 const find=findLabel()
 const steps=t(['Tiếp nhận nhu cầu','Xác nhận phòng','Báo giá','Thống nhất hợp đồng','Phục vụ & hỗ trợ'],['Review needs','Confirm rooms','Provide quote','Agree on terms','Stay & support'],['接收需求','确认房源','提供报价','商定合同','入住及支持'])
 $('#stays').innerHTML=`
 <section class="cover">
  <img width="800" height="533" src="room0.jpg" fetchpriority="high" alt="${t('Phòng nghỉ tại Long Thành','Guest room in Long Thành','隆城客房')}">
  <div><span class="kicker">Long Thành · Nhơn Trạch</span>
  <h1>${corporateTitle()}</h1>
  <p>${t('Lưu trú cho chuyên gia, đoàn công tác và khách dài hạn tại khu vực các khu công nghiệp Long Thành – Nhơn Trạch, Đồng Nai.','Accommodation for visiting experts, business teams and long stays in Dong Nai’s Long Thanh and Nhon Trach industrial park areas.','为同奈省隆城、仁泽工业园区的专家、企业团队及长住宾客提供住宿咨询。')}</p>
  <a class="cta" href="#quote">${quote} ↗</a><div class="hubLinks"><a href="#solutions">${t('Chọn nhóm lưu trú','Explore solutions','选择住宿方案')} ↓</a><a href="#finder">${find} ↓</a></div></div>
 </section>
 <section class="band" id="solutions"><div class="block">
 <span class="kicker">Sala Lan Anh · B2B</span>
 <h2>${t('Giải pháp cho từng đoàn','Solutions for your team','团队住宿方案')}</h2>
 <div class="audiences">${segments().map(({id,photo,icon,title,lead})=>`
  <a href="${pageUrl(id)}">
   ${segmentImage({photo})}
   <div><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icon}"/></svg>
   <h3>${title}</h3><p>${lead}</p>
   <strong>${t('Khám phá giải pháp','Explore solution','了解方案')} →</strong></div>
  </a>`).join('')}</div></div></section>
 ${guide(t('Đoàn của bạn lưu trú thế nào?','Plan your stay','选择住宿方式'),options,stayComparison(options))}
 ${propertyFinder()}
 <section class="block"><span class="kicker">Sala Lan Anh · B2B</span>
 <h2>${t('Hợp tác doanh nghiệp','Corporate arrangements','企业合作')}</h2>
 <p>${t('Từ chuyến công tác ngắn ngày đến lưu trú dài hạn theo hợp đồng, hãy gửi lịch từng đoàn chuyên gia để chúng tôi kiểm tra cách bố trí và báo giá theo số phòng, số đêm.','For short visits or long-term contracts, share each team’s schedule so we can check room allocations and quote by room count and length of stay.','无论短期出差还是长期合同住宿，请提供各专家团队的行程，以便核实分房方案并按房间数及住宿天数报价。')}</p>
 <p>${t('Hai bên thỏa thuận về hợp đồng, thanh toán, hóa đơn và đầu mối quản lý đặt phòng.','Both parties agree on contract terms, payment, invoicing and booking coordination.','双方协商合同、付款、开票及预订管理事宜。')}</p>
 <ol>${steps.map(s=>'<li>'+s+'</li>').join('')}</ol>
 </section>
 ${stayExample()}
 <section class="band" id="quote"><div class="block"><h2>${quote}</h2>${quoteForm()}</div></section>
 <section class="block"><h2>${t('Câu hỏi thường gặp','Frequently asked questions','常见问题')}</h2>
 ${questions().map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>`
 bindFinder(zone)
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
 <p>${t('* Bắt buộc. Yêu cầu sẽ được lưu vào hệ thống quản trị Sala để đội ngũ phụ trách phản hồi; không phải xác nhận đặt phòng.','* Required. Requests are saved in Sala’s administration system for the team to respond; this is not a booking confirmation.','* 必填。需求将保存至 Sala 管理系统供工作人员回复，并非预订确认。')}</p>
 <form id="quoteForm" method="post" action="/api/public/corporate-quote" novalidate>
 <label class="wide">${t('Nhóm lưu trú','Team type','团队类型')}
 <select name="segment"><option value="">${t('Yêu cầu chung','General enquiry','一般咨询')}</option>
 ${segments().map(({id,title})=>`<option value="${id}" ${params.get('segment')===id?'selected':''}>${title}</option>`).join('')}</select></label>
 ${fields().map(([name,title,type='text'])=>`<label>${title}${type==='textarea'?`<textarea maxlength="600" name="${name}"></textarea>`:` *<input required name="${name}" type="${type}" ${type==='number'?'min="1" step="1"':'maxlength="120"'}>`}</label>`).join('')}
 <section class="wide corporateInvoice">
 <h3>${t('Nhu cầu xuất hóa đơn doanh nghiệp','Company invoicing','企业开票需求')}</h3>
 <label>${t('Doanh nghiệp cần xuất hóa đơn?','Does your company require an invoice?','企业需要开具发票吗？')}
 <select name="invoicePreference">
 <option value="unspecified">${t('Chưa xác định / bổ sung sau','Not sure / provide later','暂未确定 / 稍后补充')}</option>
 <option value="required">${t('Có, cần hóa đơn doanh nghiệp','Yes, corporate invoice required','是，需要企业发票')}</option>
 <option value="not-required">${t('Chưa có nhu cầu','Not required at this time','暂不需要')}</option>
 </select></label>
 <p>${t('Thông tin pháp lý xuất hóa đơn (tên đơn vị, mã số thuế, địa chỉ, email kế toán, mã PO nếu có) sẽ được xác nhận riêng khi làm báo giá/hợp đồng. Không gửi CCCD, hộ chiếu hoặc thông tin thanh toán trong biểu mẫu này.','Legal billing details (company name, tax ID, address, accounts payable email and optional PO) will be confirmed privately during quotation or contracting. Do not include identity or payment details in this form.','企业法定名称、税号、开票地址、财务邮箱及可选采购单号将在报价或签约时单独确认。请勿在本表单提交身份证件或付款信息。')}</p>
 </section>
 <div hidden aria-hidden="true"><label>Website<input type="text" name="website" value="" tabindex="-1" autocomplete="off"></label></div>
 <p class="wide">${t('Sala tiếp nhận và lưu thông tin doanh nghiệp, người liên hệ, lịch lưu trú, nhu cầu hóa đơn và nhu cầu khác để phản hồi báo giá, trong thời hạn dự kiến 180 ngày. Nhân sự được phân quyền xem dữ liệu trong Admin; hai hộp thư nội bộ chỉ nhận mã yêu cầu, thời điểm và liên kết cần đăng nhập. Dịch vụ đám mây có thể xử lý hoặc lưu dữ liệu ở nước ngoài; xem Chính sách bảo mật. Không nhập giấy tờ định danh, dữ liệu nhạy cảm hoặc thông tin thanh toán. Đây là yêu cầu báo giá, chưa phải đặt phòng.','Sala receives and retains your company, contact, stay, invoice preference and enquiry details to respond to your quotation request, for a proposed 180-day period. Authorized staff review them in Admin; internal emails carry only a reference, receipt time and sign-in link. Cloud services may process or store data abroad; see the privacy policy. Do not include identity documents, sensitive data or payment information. This is an enquiry, not a reservation.','Sala 为回复报价请求而接收并保存企业、联系人、住宿计划、开票需求及其他需求信息，拟定保存期限为 180 天。仅授权人员可在管理系统查看详情，内部通知邮件仅包含编号、接收时间及登录链接。云服务可能在境外处理或存储数据；请阅读隐私政策。请勿填写身份证件、敏感信息及付款信息。本表单仅为询价，不代表预订。')}</p>
 <label class="wide"><input type="checkbox" name="consent" required> ${t('Tôi đã đọc Chính sách bảo mật và đồng ý để Sala Lan Anh xử lý thông tin liên hệ, doanh nghiệp và nhu cầu lưu trú tôi cung cấp nhằm tiếp nhận, phản hồi yêu cầu báo giá này.','I have read the Privacy Policy and agree to Sala Lan Anh processing the company, contact and accommodation enquiry details I provide to receive and respond to this quotation request.','我已阅读隐私政策，并同意 Sala Lan Anh 为接收及回复本次报价请求而处理我提供的企业、联系人及住宿需求信息。')} *</label>
 <p class="wide enquiryPolicy"><a href="/chinh-sach-bao-mat" target="_blank" rel="noopener noreferrer">${t('Đọc chính sách bảo mật dữ liệu','Read the privacy policy (Vietnamese)','阅读隐私政策（越南语）')}</a></p>
 <span id="quoteError" role="alert"></span>
 <button class="cta wide" id="quoteSubmit">${t('Gửi yêu cầu báo giá','Send enquiry','提交询价')} →</button>
 <div class="wide" id="quoteReceipt" role="status" hidden></div>
 <p class="wide quoteFallback">${t('Nếu chưa gửi được, hãy liên hệ lễ tân qua email hoặc Zalo để được hỗ trợ.','If submission is unavailable, contact reception by email or Zalo.','若无法提交，请通过邮件或 Zalo 联系前台。')} <a href="mailto:info@salalananh.com">info@salalananh.com</a> · ${$('#contact a[href*="zalo.me"]').outerHTML}</p>
 <button type="button" id="quoteNew" hidden>${t('Gửi yêu cầu khác','Send another enquiry','提交其他询价')}</button></form>`
}

const quoteKeyStore='sala-corporate-quote-request-key-v1';
function loadQuoteKey(){try{const key=sessionStorage.getItem(quoteKeyStore);return /^[0-9a-f-]{36}$/i.test(key||'')?key:null}catch{return null}}
function persistQuoteKey(key){try{key?sessionStorage.setItem(quoteKeyStore,key):sessionStorage.removeItem(quoteKeyStore)}catch{}}
const pendingQuoteKey=loadQuoteKey();
const quoteSession={key:pendingQuoteKey,recovered:Boolean(pendingQuoteKey),payload:null,busy:false,receipt:null,uncertain:Boolean(pendingQuoteKey)}
function bindQuote(values){
 const form=$('#quoteForm'),error=form.querySelector('[role=alert]'),controls=form.elements
 if(quoteSession.payload){for(const [key,v] of Object.entries(quoteSession.payload)){const input=controls.namedItem(key);if(!input)continue;if(key==='consent')input.checked=v===true;else input.value=String(v)}}
 else if(values)for(const [key,v] of values){const control=controls.namedItem(key);if(control){if(key==='consent')control.checked=true;else control.value=v}}
 const now=new Date();controls.arrival.min=new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
 function paint(){
  const current=$('#quoteForm');if(!current)return;const submit=$('#quoteSubmit'),receipt=$('#quoteReceipt'),fresh=$('#quoteNew')
  for(const control of current.querySelectorAll('input,select,textarea'))control.disabled=quoteSession.busy||Boolean(quoteSession.receipt)
  submit.disabled=quoteSession.busy||Boolean(quoteSession.receipt)
  submit.textContent=quoteSession.busy?t('Đang gửi…','Sending…','正在提交…'):t('Gửi yêu cầu báo giá','Send enquiry','提交询价')+' →'
  receipt.hidden=!quoteSession.receipt;fresh.hidden=!quoteSession.receipt
  if(quoteSession.receipt)receipt.textContent=t('Đã nhận yêu cầu ','Request received ','已收到需求 ')+quoteSession.receipt.id+t(' — chưa xác nhận đặt phòng.',' — booking not confirmed.',' — 尚未确认预订。')
 }
 $('#quoteNew').onclick=()=>{if(!quoteSession.receipt)return;Object.assign(quoteSession,{key:null,recovered:false,payload:null,busy:false,receipt:null,uncertain:false});form.reset();error.textContent='';paint();controls.company.focus()}
 form.oninput=()=>{error.textContent='';const invalid=form.querySelector('[aria-invalid]');invalid?.removeAttribute('aria-describedby');invalid?.removeAttribute('aria-invalid')}
 form.onsubmit=async e=>{
  e.preventDefault();if(quoteSession.busy||quoteSession.receipt)return;
  const fail=(input,message)=>{input.closest('label').append(error);input.setAttribute('aria-describedby',error.id);error.textContent=message;input.setAttribute('aria-invalid','true');input.focus()}
  const data={segment:controls.segment.value,locale:language,website:controls.website.value,invoicePreference:controls.invoicePreference.value,consent:controls.consent.checked,consentVersion:'corporate-quote-v2'};
  for(const [key,label,type] of fields()){
   const input=controls.namedItem(key),value=input.value.trim()
   if(input.required&&!value)return fail(input,label+t(' — vui lòng nhập.',' — required.',' — 请填写。'))
   if(type==='email'&&!input.validity.valid)return fail(input,t('Email không hợp lệ.','Enter a valid email.','请输入有效邮箱。'))
   if(type==='tel'&&(!/^\+?[\d ().-]+$/.test(value)||!/^\d{7,15}$/.test(value.replace(/\D/g,''))))return fail(input,t('Điện thoại cần 7–15 chữ số.','Enter a phone number with 7–15 digits.','请输入 7 至 15 位电话号码。'))
   if(type==='number'&&(!input.validity.valid||Number(value)>10000))return fail(input,label+t(' phải là số nguyên dương (tối đa 10.000).',' must be a positive integer (up to 10,000).','必须为正整数（最多 10,000）。'))
   if(key==='arrival'&&!input.validity.valid)return fail(input,t('Ngày đến không được ở quá khứ.','Arrival cannot be in the past.','入住日期不能早于今天。'))
   if(key==='departure'&&value<=controls.arrival.value)return fail(input,t('Ngày đi phải sau ngày đến.','Departure must follow arrival.','离店日期须晚于入住日期。'))
   data[key]=type==='number'?Number(value):value
  }
  if(!data.consent)return fail(controls.consent,t('Vui lòng xác nhận đồng ý xử lý dữ liệu.','Please confirm consent to data processing.','请确认同意处理联系信息。'))
  if(quoteSession.uncertain&&quoteSession.payload&&!quoteSession.recovered){
   const {requestKey,...last}=quoteSession.payload;const compared={...data,locale:last.locale}
   if(JSON.stringify(compared)!==JSON.stringify(last)){error.textContent=t('Chưa rõ kết quả lần gửi trước. Giữ nguyên nội dung khi thử lại hoặc liên hệ lễ tân để tránh gửi trùng.','Previous submission outcome is unknown. Retry with the same details or contact reception to avoid duplicates.','上次提交结果未知。请保持原内容重试或联系前台，避免重复提交。');return}
   data.locale=last.locale
  }
  const hadPending=quoteSession.uncertain||quoteSession.recovered;quoteSession.key ||= crypto.randomUUID();persistQuoteKey(quoteSession.key);quoteSession.payload={...data,requestKey:quoteSession.key};quoteSession.busy=true;error.textContent='';paint()
  try{
   const r=await fetch('/api/public/corporate-quote',{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:JSON.stringify(quoteSession.payload)});
   const result=await r.json().catch(()=>null)
   if(!r.ok||result?.received!==true||!/^[0-9a-f-]{36}$/i.test(result.id||'')||result.bookingConfirmed!==false){
    if(r.status===429){if(!hadPending){quoteSession.uncertain=false;quoteSession.payload=null;quoteSession.key=null;persistQuoteKey(null)}throw Error('rate')}
    if([400,413,415].includes(r.status)){if(!hadPending){quoteSession.uncertain=false;quoteSession.payload=null;quoteSession.key=null;persistQuoteKey(null)}throw Error('validation')}
    quoteSession.uncertain=true;throw Error('uncertain')
   }
   quoteSession.receipt=result;quoteSession.uncertain=false;quoteSession.recovered=false;quoteSession.payload=null;persistQuoteKey(null)
  }catch(e){const target=$('#quoteError');if(e.message==='rate')target.textContent=t('Đã đạt giới hạn gửi. Vui lòng thử lại sau hoặc liên hệ lễ tân.','Submission limit reached. Try later or contact reception.','已达到提交限制。请稍后重试或联系前台。');else if(e.message==='validation')target.textContent=t('Dữ liệu chưa hợp lệ. Vui lòng kiểm tra và gửi lại.','Invalid details. Review and submit again.','信息无效。请检查后重试。');else{quoteSession.uncertain=true;target.textContent=t('Chưa nhận được xác nhận. Hãy thử lại với cùng nội dung; không cần tạo yêu cầu mới.','No receipt yet. Retry with the same details; do not create a new request.','尚未收到回执。请保持原内容重试，无需新建需求。')}}
  finally{if(quoteSession.recovered&&!quoteSession.receipt)quoteSession.payload=null;quoteSession.busy=false;paint();if(quoteSession.receipt){$('#quoteReceipt').tabIndex=-1;$('#quoteReceipt').focus()}}
 }
 paint()
}

renderSite()
