'use strict';
// The knowledge base is public, local and read-only. Search never calls a server,
// persists a query, or submits a request; all FAQ content is accessible without JS.
const HELP_UI={
 skip:['Đến nội dung chính','Skip to main content','跳转至主要内容'],
 home:['Trang chủ','Home','首页'],hotels:['Khách sạn','Hotels','酒店'],contact:['Liên hệ','Contact','联系'],language:['Ngôn ngữ','Language','语言'],
 hero:['Chúng tôi có thể giúp gì cho bạn?','How can we help you?','我们可以如何帮助您？'],
 intro:['Tìm nhanh câu trả lời về đặt phòng, lưu trú, thanh toán và điều khoản dịch vụ.','Find answers about reservations, stays, payments and service terms.','快速查找预订、住宿、付款及服务条款相关答案。'],
 searchLabel:['Tìm câu hỏi trợ giúp','Search help topics','搜索帮助问题'],placeholder:['Ví dụ: hủy phòng, giờ nhận phòng...','Try: cancellation, check-in, invoice…','例如：取消预订、入住时间、发票…'],clear:['Xóa','Clear','清除'],
 quick:['Tìm theo nhu cầu:','Quick links:','快速查找：'],quickBook:['Đặt phòng','Book a stay','预订'],quickStay:['Nhận/trả phòng','Check-in/out','入住退房'],quickRefund:['Hoàn tiền','Refunds','退款'],quickSupport:['Liên hệ hỗ trợ','Contact support','联系客服'],
 statusTitle:['Thông tin đặt phòng hiện tại','Current reservation status','当前预订状态'],
 statusText:['Đặt phòng và thanh toán trực tiếp trên website chưa mở. Bạn có thể hỏi phòng qua lễ tân hoặc các kênh bên ngoài đã xác nhận cho từng cơ sở.','Direct booking and payment on the website are not open. Contact reception or use verified external channels for the property.','官网尚未开放直接预订和付款。可联系前台或使用相应分店已核实的外部预订渠道。'],
 browse:['Xem khách sạn →','Browse hotels →','查看酒店 →'], discover:['KHÁM PHÁ','EXPLORE','探索'],topics:['Chủ đề trợ giúp','Help topics','帮助主题'],topicHint:['Chọn chủ đề để tìm đúng câu trả lời.','Choose a topic to find the right answers.','选择主题以查找相关答案。'],
 faqs:['Câu hỏi thường gặp','Frequently asked questions','常见问题'],popular:['Câu hỏi nổi bật','Popular questions','热门问题'],need:['Chưa tìm thấy câu trả lời?','Still have questions?','仍有疑问？'],needText:['Đội ngũ SaLa sẵn sàng hỗ trợ bạn về từng khách sạn hoặc đơn đặt phòng.','The SaLa team can help with individual properties and reservations.','SaLa 团队可协助解决具体分店及订单问题。'],contactSupport:['Liên hệ hỗ trợ →','Contact support →','联系客服 →'],
 filter:['Lọc chủ đề','Filter by topic','按主题筛选'],all:['Tất cả chủ đề','All topics','所有主题'],empty:['Không tìm thấy câu hỏi phù hợp','No matching questions','未找到匹配的问题'],emptyHint:['Thử từ khóa ngắn hơn hoặc chọn tất cả chủ đề.','Try a shorter term or select all topics.','请尝试更短的关键词或选择所有主题。'],reset:['Xem tất cả câu hỏi','Show all questions','查看所有问题'],
 legal:['THÔNG TIN PHÁP LÝ','LEGAL INFORMATION','法律信息'],policyTitle:['Chính sách & điều khoản','Policies & terms','政策与条款'],policyHint:['Đọc nội dung đầy đủ, áp dụng theo tình trạng thực tế và pháp luật.','Read the full documents, subject to applicable law and actual service status.','阅读完整文件，以适用法律及实际服务状态为准。'],policyLang:['Các văn bản chính sách đầy đủ hiện được công bố bằng tiếng Việt.','Full legal policies are currently published in Vietnamese.','完整法律政策目前以越南语发布。'],
 human:['LIÊN HỆ ĐỘI NGŨ SALA','CONTACT OUR TEAM','联系 SaLa 服务团队'],supportTitle:['Cần thêm trợ giúp?','Need more help?','需要更多帮助？'],supportDesc:['Liên hệ khách sạn hoặc nền tảng bạn đã dùng để đặt phòng. Chuẩn bị mã đặt phòng và mô tả yêu cầu; tuyệt đối không gửi mật khẩu hoặc mã OTP. Thông tin tại đây không phải cam kết còn phòng.','Contact the correct property or original channel. Have your reference and request ready; never share passwords or OTPs. This information does not guarantee availability.','请联系正确分店或原预订渠道，准备订单号及问题描述；切勿提供密码或验证码。此处信息不保证有房。'],
 call:['GỌI LỄ TÂN','CALL RECEPTION','致电前台'],zalo:['NHẮN TIN','MESSAGE','发送消息'],email:['EMAIL HỖ TRỢ','SUPPORT EMAIL','客服邮件'],emailBooking:['EMAIL ĐẶT PHÒNG','RESERVATIONS EMAIL','预订邮件'],
 updated:['Cập nhật 02/01/2027 · Hướng dẫn chung; điều kiện của từng đặt phòng đã xác nhận và chính sách đầy đủ là căn cứ áp dụng.','Updated 2 Jan 2027 · General guidance; confirmed booking terms and full policies apply.','更新于 2027 年 1 月 2 日 · 一般指引，以已确认订单条款及完整政策为准。'],
 top:['Về đầu trang ↑','Back to top ↑','返回顶部 ↑'],showResults:['Xem tất cả kết quả →','View all results →','查看全部结果 →'],more:['Xem thông tin liên quan','Related information','查看相关信息']
};
const helpNormalize=s=>String(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/đ/g,'d').trim().replace(/\s+/g,' ');
function helpRank(item,query,language){
 const i=['vi','en','zh'].indexOf(language),q=helpNormalize(query),question=helpNormalize(item.q[i]),keys=helpNormalize(item.keywords);
 const words=q.split(' ').filter(Boolean);
 return (question.includes(q)?100:0)+(words.every(w=>question.includes(w))?30:0)+(keys.includes(q)?15:0)+words.filter(w=>question.includes(w)).length;
}
function helpMatches(item,topic,query,language){
 if(topic!=='all'&&item.topic!==topic)return false;
 const words=helpNormalize(query).split(' ').filter(Boolean);
 if(!words.length)return true;
 const i=['vi','en','zh'].indexOf(language);
 const content=helpNormalize([item.q[i],item.a[i],...item.q,...item.a,item.keywords].join(' '));
 return words.every(w=>content.includes(w));
}
// CommonJS export for deterministic search tests; browser execution uses the inline data.
if(typeof module==='object'&&module.exports)module.exports={helpNormalize,helpMatches,helpRank};
if(typeof document!=='undefined')(()=>{
 const data=JSON.parse(document.getElementById('helpData').textContent);
 const langChoices=['vi','en','zh'],query=new URLSearchParams(location.search);
 let lang=query.get('lang'); if(lang==='zh-CN'||lang==='zh-Hans')lang='zh';
 if(!langChoices.includes(lang)){try{lang=localStorage.getItem('sala.language')}catch{}}
 if(!langChoices.includes(lang))lang='vi';
 const search=document.getElementById('help-search'),clear=document.getElementById('help-clear'),select=document.getElementById('help-topic'),locale=document.getElementById('help-language'),counter=document.getElementById('help-count'),empty=document.getElementById('help-empty');
 const topics=new Map(data.topics.map(x=>[x.id,x])),faqs=new Map(data.faqs.map(x=>[x.id,x]));
 const topicCards=[...document.querySelectorAll('[data-topic]')],faqElements=[...document.querySelectorAll('[data-faq]')],groupElements=[...document.querySelectorAll('[data-group]')];
 const idx=()=>langChoices.indexOf(lang),tr=k=>HELP_UI[k][idx()];
 const suggestionBox=document.getElementById('help-suggestions'),suggestionList=document.getElementById('help-suggestion-list'),suggestionCount=document.getElementById('help-suggestion-count'),showResults=document.getElementById('help-show-results');
 function update(){
  const q=search.value;let count=0;const matches=[];
  for(const node of faqElements){const visible=helpMatches(faqs.get(node.dataset.faq),select.value,q,lang);node.hidden=!visible;if(visible){count++;matches.push(faqs.get(node.dataset.faq));}}
  for(const group of groupElements)group.hidden=!group.querySelector('[data-faq]:not([hidden])');
  for(const card of topicCards){const active=card.dataset.topic===select.value;card.classList.toggle('is-active',active);if(active)card.setAttribute('aria-current','true');else card.removeAttribute('aria-current');}
  counter.textContent=idx()===0?count+' câu hỏi':idx()===1?count+(count===1?' question':' questions'):'共 '+count+' 个问题';
  empty.hidden=count!==0;clear.hidden=!q;
  suggestionBox.hidden=!q.trim();
  if(q.trim()){
   suggestionCount.textContent=count?counter.textContent:tr('empty');
   suggestionList.replaceChildren(...matches.sort((a,b)=>helpRank(b,q,lang)-helpRank(a,q,lang)).slice(0,5).map(item=>{
    const link=document.createElement('a');link.href='#'+item.id;link.textContent=item.q[idx()];
    link.addEventListener('click',e=>{e.preventDefault();go(item.id)});return link;
   }));
   showResults.hidden=!count;
  }
 }
 function localize(){
  const i=idx();document.documentElement.lang=['vi','en','zh-Hans'][i];locale.value=lang;locale.setAttribute('aria-label',tr('language'));
  for(const node of document.querySelectorAll('[data-i]'))node.textContent=tr(node.dataset.i);
  search.placeholder=tr('placeholder');
  for(const node of document.querySelectorAll('[data-topic-title]'))node.textContent=topics.get(node.dataset.topicTitle).title[i];
  for(const node of document.querySelectorAll('[data-topic-desc]'))node.textContent=topics.get(node.dataset.topicDesc).desc[i];
  for(const node of document.querySelectorAll('[data-option]'))node.textContent=topics.get(node.dataset.option).title[i];
  for(const node of faqElements){const x=faqs.get(node.dataset.faq);node.querySelector('summary span').textContent=x.q[i];node.querySelector('.hc-answer p').textContent=x.a[i];node.querySelector('.hc-more').firstChild.textContent=tr('more')+' ';const a=node.querySelector('.hc-more');a.href=withLanguage(x.href);}
  for(const node of document.querySelectorAll('[data-popular]'))node.textContent=faqs.get(node.dataset.popular).q[i];
  for(const node of document.querySelectorAll('[data-policy]'))node.children[1].textContent=data.policies[Number(node.dataset.policy)].title[i];
  for(const node of document.querySelectorAll('[data-local-link]')){const u=new URL(node.getAttribute('href'),location.origin);u.searchParams.delete('lang');if(lang!=='vi')u.searchParams.set('lang',lang);node.href=u.pathname+u.search+u.hash;}
  document.title=['Help Center – Trung tâm trợ giúp | Sala Lan Anh','Help Center | Sala Lan Anh','帮助中心 | Sala Lan Anh'][i];
  update();
 }
 function withLanguage(href){if(!href.startsWith('/')||data.policies.some(p=>p.href===href))return href;return href+(lang==='vi'?'':'?lang='+lang);}
 function go(id){
  const target=document.getElementById(id);
  if(!target)return;
  if(faqs.has(id)){search.value='';select.value='all';update();target.open=true;}
  else if(topics.has(id.replace(/^topic-/,''))){search.value='';select.value=id.slice(6);update();}
  target.scrollIntoView({block:'start'});history.replaceState(null,'',location.pathname+location.search+'#'+id);
  if(faqs.has(id))target.querySelector('summary').focus({preventScroll:true});
 }
 for(const card of topicCards)card.addEventListener('click',e=>{e.preventDefault();go('topic-'+card.dataset.topic)});
 for(const link of document.querySelectorAll('[data-popular],[data-faq-link]'))link.addEventListener('click',e=>{e.preventDefault();go(link.dataset.popular||link.dataset.faqLink)});
 search.addEventListener('input',()=>{if(select.value!=='all')select.value='all';update()});
 search.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();document.getElementById('faq-list').scrollIntoView({block:'start'});}});
 select.addEventListener('change',update);
 clear.addEventListener('click',()=>{search.value='';select.value='all';update();search.focus()});
 document.getElementById('help-reset').addEventListener('click',()=>{search.value='';select.value='all';update();search.focus()});
 locale.addEventListener('change',()=>{lang=locale.value;if(!langChoices.includes(lang))lang='vi';try{localStorage.setItem('sala.language',lang)}catch{}const u=new URL(location.href);if(lang==='vi')u.searchParams.delete('lang');else u.searchParams.set('lang',lang);history.replaceState(null,'',u.pathname+u.search+u.hash);localize()});
 for(const selector of ['.hc-search','.hc-filter','.hc-language'])document.querySelector(selector).hidden=false;
 localize();
 const id=location.hash.slice(1);if(faqs.has(id)||topics.has(id.replace(/^topic-/,'')))go(id);
})();
