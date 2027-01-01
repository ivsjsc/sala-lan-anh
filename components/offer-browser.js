// Operate on quoted stay totals only. Never infer a nightly rate or occupancy.
function offerBrowser(offers,renderCard){
 const el=roomElement
 const section=el('section','','offer-browser')
 const list=el('div','','stay-grid')
 if(offers.length<2){
  list.append(...offers.map(renderCard))
  section.append(list)
  return section
 }
 const controls=el('div','','offer-controls')
 const budget=document.createElement('input')
 budget.type='number'
 budget.min='0'
 budget.inputMode='numeric'
 budget.placeholder=t('Không giới hạn','No limit','不限')
 const sort=document.createElement('select')
 sort.add(new Option(t('Giá thấp trước','Lowest price','价格升序'),'asc'))
 sort.add(new Option(t('Giá cao trước','Highest price','价格降序'),'desc'))
 sort.add(new Option(t('Còn nhiều phòng','Most rooms left','剩余房间最多'),'left'))
 for(const [title,input] of [[t('Tổng tối đa (₫)','Maximum total (₫)','最高总价 (₫)'),budget],[t('Sắp xếp','Sort by','排序'),sort]]){
  const label=el('label',title)
  label.append(input)
  controls.append(label)
 }
 const count=el('span','')
 count.setAttribute('aria-live','polite')
 const selected=new Set()
 const cards=offers.map(offer=>{
  const card=renderCard(offer)
  const compare=detailButton(t('So sánh','Compare','比较'),()=>{
   if(selected.has(offer))selected.delete(offer)
   else if(selected.size<2)selected.add(offer)
   draw()
  },'offer-pick')
  card.querySelector('.stay-body').append(compare)
  return {offer,card,compare}
 })
 const summary=el('div','','stay-split')
 const clear=detailButton(t('Đặt lại','Reset','重置'),()=>{
  budget.value=''
  sort.value='asc'
  selected.clear()
  draw()
 })
 summary.append(count,clear)
 const compareView=el('div','','offer-compare')
 function draw(){
  const limit=budget.value===''?Infinity:budget.valueAsNumber
  const visible=cards.filter(({offer})=>offer.total<=limit)
  visible.sort(({offer:a},{offer:b})=>sort.value==='left'?b.left-a.left:sort.value==='desc'?b.total-a.total:a.total-b.total)
  const focus=document.activeElement
  for(const {offer,compare} of cards){
   compare.setAttribute('aria-pressed',String(selected.has(offer)))
   compare.disabled=selected.size===2&&!selected.has(offer)
  }
  count.textContent=visible.length?visible.length+' / '+offers.length+t(' lựa chọn',' options',' 个选项'):t('Không có giá phù hợp. Tăng ngân sách hoặc đặt lại.','No rates within budget. Raise the limit or reset.','没有符合预算的价格，请调整或重置。')
  list.replaceChildren(...visible.map(row=>row.card))
  if(focus&&list.contains(focus))focus.focus({preventScroll:true})
  compareView.replaceChildren()
  if(!selected.size)return
  if(selected.size===1){
   compareView.append(el('p',t('Chọn thêm một gói để so sánh.','Pick one more option to compare.','再选一项进行比较。')))
   return
  }
  const columns=el('div','','offer-columns')
  for(const offer of selected){
   const col=el('article','')
   col.append(el('h3',offer.title),el('p',offer.plan),
    el('strong',offer.total.toLocaleString('vi-VN')+' ₫'),
    el('p',t('Sức chứa','Capacity','容量')+' · '+(offer.capacityLabel||t('Chưa rõ','Unknown','未知'))),
    el('p',t('Phòng còn','Rooms left','剩余房间')+' · '+offer.left),el('p',offer.terms),
    detailButton(t('Xem phòng','View room','查看房间'),()=>cards.find(row=>row.offer===offer).card.querySelector('.stay-action').click()))
   columns.append(col)
  }
  compareView.append(el('h3',t('So sánh cho cả kỳ nghỉ','Compare stay totals','比较入住总价')),columns)
 }
 budget.oninput=()=>{selected.clear();draw()}
 sort.onchange=draw
 section.append(controls,summary,compareView,list)
 draw()
 return section
}
