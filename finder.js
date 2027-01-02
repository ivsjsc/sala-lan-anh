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
  const reviewed=id===16?reviewedBranchCover(id):null
  const image=reviewed?.src||(id!==16&&rooms.length?'media/'+rooms[0].slug+'.jpg':null)
  const busy=isRenovating(id)
  return `<article class="${busy?'propertyRenovating':''}" data-property-id="${id}">
   ${image?`<img width="555" height="300" loading="lazy" src="${image}" alt="${reviewed?.alt||labels[0]}">`:id===16?'<div class="propertyPhotoUnavailable corporatePhotoUnavailable">'+noVerifiedPropertyPhoto()+'</div>':''}
   <div><h3>${propertyNameMarkup(b,'full')}</h3>${branchStatusBadge(id)}<p>${address}, ${regions[b[1]]}, Đồng Nai</p>
   <small>${busy?renovationNote(id):labels.join(' · ')||(reviewed?t('Liên hệ xác nhận hạng phòng.','Contact reception to confirm room types.','请联系前台确认房型。'):t('Liên hệ xác nhận hạng phòng và ảnh.','Contact reception for room types and photos.','请联系前台确认房型及照片。'))}</small>
   ${id===16?'<small>'+hotel16NoStoreNote()+'</small>':''}
   ${[6,8].includes(id)?'<small>'+t('Hotel 6 và 8 chung ghim. Hãy xác nhận số căn.','Hotels 6 and 8 share a pin. Confirm the unit number.','6 号和 8 号酒店共用定位点，请确认楼号。')+'</small>':''}
   <div class="routes">${map?outgoing(branchMap(b),icon(0)+' Google Maps ↗'):t('Hỏi đường tại lễ tân','Ask reception for directions','请向前台咨询路线')}
   ${busy?'':`<a href="${bookingLink(id)}">${t('Hỏi phòng','Check rooms','咨询客房')} →</a>`}${findButton(b)}</div></div>
  </article>`
 }).join('')||'<p>'+t('Chưa có cơ sở phù hợp. Hãy chọn khu vực khác.','No matches. Choose another area.','暂无匹配分店，请选择其他区域。')+'</p>'
}


const findLabel=()=>t('Tìm cơ sở phù hợp','Find a property','查找合适分店')
const quoteLabel=()=>t('Nhận báo giá doanh nghiệp','Request a corporate quote','获取企业报价')
function propertyFinder(){
 return ` <section class="block" id="finder"><span class="kicker">Đồng Nai</span><h2>${findLabel()}</h2>
 <label>${t('Khu vực làm việc','Work area','工作区域')}<select id="area">${areas().map((a,i)=>`<option value="${i}">${a}</option>`).join('')}</select></label>
 <p>${t('Danh sách theo địa bàn, không xếp theo khoảng cách. Kiểm tra tuyến đến cổng làm việc và xác nhận tiện ích với từng cơ sở.','Grouped by district, without distance ranking. Check routes to your work entrance and confirm amenities with each property.','按地区列出，不按距离排序。请核对前往工作地点入口的路线，并向各店确认设施。')}</p>
 <div class="tilesB" id="properties" aria-live="polite"></div></section>
`
}
function bindFinder(zone){
 $('#area').value=zone
 $('#area').onchange=showProperties
 showProperties()
 if(typeof loadPublishedPropertyCatalog==='function')loadPublishedPropertyCatalog().then(changed=>{if(changed&&document.getElementById('properties'))showProperties()})
}
