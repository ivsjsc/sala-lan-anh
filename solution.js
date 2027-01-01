function render(){
 const list=segments()
 const item=list.find(s=>s.id===page)
 const zone=$('#area')?.value??item.zone
 const hub=pageUrl('corporate-stays')
 const quote=hub+(hub.includes('?')?'&':'?')+'segment='+item.id+'#quote'
 const related=item.related.map(id=>list.find(s=>s.id===id))
 const title=t('Lưu trú · ','Accommodation · ','住宿方案 · ')+item.title
 document.title=title+' | Sala Lan Anh'
 $('meta[name=description]').content=item.situation
 $('#stays').innerHTML=`
 <section class="cover">
  ${segmentImage(item,true)}
  <div>
   <div class="crumbs"><a href="${homeLink('top')}">${t('Trang chủ','Home','首页')}</a> /
    <a href="${hub}#solutions">${corporateTitle()}</a></div>
   <h1>${item.title}</h1><p>${item.lead}</p>
   <a class="cta" href="${quote}">${quoteLabel()} →</a>
   <a href="#finder">${findLabel()} ↓</a>
  </div>
 </section>
 <section class="block briefing">
  <div><span class="kicker">Sala Lan Anh · Đồng Nai</span>
  <h2>${item.heading}</h2><p>${item.situation}</p><p>${item.needs}</p></div>
  <aside><span class="kicker">${t('Tình huống giả định','Illustrative example','假设情景')}</span><p>${item.example}</p></aside>
 </section>
 <section class="band"><div class="block coordination">
  <h2>${t('Chuẩn bị yêu cầu','Prepare your enquiry','准备询价')}</h2>
  <ol>${[...item.steps.split(' / '),t('Gửi bản nháp qua email hoặc Zalo','Send the draft by email or Zalo','通过邮件或 Zalo 发送草稿'),t('Chờ cơ sở xác nhận','Await property confirmation','等待分店确认')].map(step=>`<li>${step}</li>`).join('')}</ol>
  <a class="cta" href="${quote}">${quoteLabel()} →</a>
 </div></section>
 ${propertyFinder()}
 <section class="band"><div class="block">
  <h2>${t('Câu hỏi thường gặp','Frequently asked questions','常见问题')}</h2>
  <details><summary>${item.question}</summary><p>${item.answer}</p></details>
  <details><summary>${t('Soạn yêu cầu có giữ phòng không?','Does preparing a quote request hold rooms?','生成询价草稿会保留房间吗？')}</summary>
  <p>${t('Chưa. Hãy gửi nội dung qua email hoặc Zalo và chờ cơ sở xác nhận phòng, giá và điều kiện thay đổi.','No. Send your draft by email or Zalo and wait for confirmation of rooms, rates and change terms.','不会。请通过邮件或 Zalo 发送需求，等待确认房量、价格和变更条件。')}</p></details>
  <a class="cta" href="${quote}">${quoteLabel()} →</a>
 </div></section>
 <section class="block"><h2>${t('Giải pháp liên quan','Related solutions','相关方案')}</h2>
 <div class="related">${related.map(s=>`<a href="${pageUrl(s.id)}">${s.title} →</a>`).join('')}</div>
 <a class="link" href="${hub}#solutions">← ${corporateTitle()}</a></section>`
 bindFinder(zone)
}
renderSite()
