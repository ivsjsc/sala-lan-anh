// Separate public branch gallery. Only locally reviewed assets, associated with the supplied branch folder.
function hotelGalleryPhotos(id){
 const remote=publishedProperty(id)?.photos
 if(remote!==undefined)return remote.map(localizedBranchPhoto)
 const all=reviewedBranchGallery[String(id)]||[]
 const first=id===10?all.find(p=>p.src.endsWith('-frontage.webp')):all[0]
 const second=id===10?all.find(p=>p.src.endsWith('-bedroom-warm.webp')):id===12?all.find(p=>p.room):id===3?all.find(p=>p.src.endsWith('-bed-detail.webp')):all[1]
 const third=id===10?all.find(p=>p.src.endsWith('-lobby-overview.webp')):id===12?all.find(p=>p.src.endsWith('-reception.webp')):id===3?all.find(p=>p.src.endsWith('-bathroom.webp')):all[2]
 return [...new Set([first,second,third,...all].filter(Boolean))].map(localizedBranchPhoto)
}
function escapeHotel(value){return String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')}
function hotelCard(b){
 const [id,region,address]=b,photos=hotelGalleryPhotos(id),busy=isRenovating(id)
 const name='SaLa Lan Anh Hotel '+String(id).padStart(2,'0')
 const safe=escapeHotel
 const shot=(p,i)=>'<button type="button" class="hotel-shot" data-hotel-photo="'+id+'" data-photo-index="'+i+'" aria-label="'+safe(name+' · '+p.caption)+'"><img src="'+safe(p.src)+'" alt="'+safe(p.caption)+'" loading="lazy" decoding="async" width="960" height="640"><span>'+safe(p.caption)+'</span></button>'
 const cover=photos.length?'<div class="hotel-preview'+(photos.length<3?' short':'')+'">'+photos.slice(0,3).map(shot).join('')+'</div>':'<div class="hotel-no-photo"><span>SaLa</span><p>'+noVerifiedPropertyPhoto()+'</p></div>'
 return '<article class="hotel-card'+branchStatusClass(id)+'" data-branch-card="'+id+'">'+cover+
 '<div class="hotel-card-body"><div class="hotel-eyebrow">'+safe(regions[region])+' · '+(busy?renovationLabel():t('Khách sạn','Hotel','酒店'))+'</div><h3><button type="button" data-property-detail="'+id+'" aria-haspopup="dialog">'+name+' <span aria-hidden="true">↗</span></button></h3><p class="hotel-address">'+safe(address)+', '+safe(regions[region])+'</p>'+
 (busy?'<p class="hotel-status">'+renovationNote()+'</p>':[10,12,16].includes(id)?'<p class="hotel-status">'+t('Wi-Fi miễn phí · Bãi xe miễn phí · Lễ tân 24/7','Free Wi-Fi · Free parking · 24-hour reception','免费 Wi-Fi · 免费停车 · 24小时前台')+'</p>':'')+
 '<div class="hotel-card-actions">'+(busy?'<a class="hotel-book" href="tel:+84898682868">'+t('Liên hệ lễ tân','Contact reception','联系前台')+'</a>':'<a class="hotel-book" href="'+bookingLink(id)+'">'+t('Đặt ngay','Book now','立即预订')+' →</a>')+
 '<button type="button" class="hotel-secondary" data-property-detail="'+id+'" aria-haspopup="dialog">'+t('Chi tiết','Details','详情')+'</button>'+
 (photos.length>3?'<button type="button" class="hotel-secondary" data-expand-hotel="'+id+'" aria-expanded="false" aria-controls="hotel-extra-'+id+'">'+t('Mở rộng','Expand','展开')+' · '+photos.length+' '+t('ảnh','photos','张照片')+' ＋</button>':'')+
 (photos.length&&photos.length<=3?'<button type="button" class="hotel-secondary" data-hotel-photo="'+id+'" data-photo-index="0">'+t('Xem ảnh','View photos','查看照片')+' · '+photos.length+'</button>':'')+'</div></div>'+
 (photos.length>3?'<div id="hotel-extra-'+id+'" class="hotel-extra" hidden>'+photos.slice(3).map((p,i)=>shot(p,i+3)).join('')+'</div>':'')+'</article>'
}
function hotelDirectory(){
 const active=branches.filter(b=>!isRenovating(b[0])),closed=branches.filter(b=>isRenovating(b[0]))
 return '<section id="hotelDirectory" class="hotel-directory" aria-labelledby="hotelDirectoryTitle"><div class="hotel-directory-heading"><div><span class="kicker">SaLa Lan Anh Collection</span><h2 id="hotelDirectoryTitle">'+t('Khám phá từng chi nhánh','Explore our hotels','探索各分店')+'</h2><p>'+t('Ảnh thực tế theo từng cơ sở. Chạm vào ảnh để xem lớn, chọn tên khách sạn để xem thông tin chi tiết.','Actual property photos. Tap to view larger images or select the hotel name for details.','各分店实景照片。点击查看大图，选择酒店名称查看详情。')+'</p></div><div class="hotel-directory-actions"><button class="hotel-secondary" type="button" data-expand-all="true">'+t('Mở rộng tất cả','Expand all','全部展开')+'</button><button class="hotel-secondary" type="button" data-expand-all="false">'+t('Thu nhỏ tất cả','Collapse all','全部收起')+'</button></div></div><div class="hotel-grid">'+active.map(hotelCard).join('')+'</div><details class="hotel-renovation"><summary>'+t('Các cơ sở đang nâng cấp','Properties under renovation','正在升级的分店')+' · '+closed.length+'</summary><div class="hotel-grid">'+closed.map(hotelCard).join('')+'</div></details></section>'
}
function openPropertyDetails(b,trigger){
 showRoomDetail(b,null,null,null,trigger,true,hotelGalleryPhotos(b[0]))
}
// Use the existing property details dialog on this page. The booking homepage's map card is not required here.
function mapPhoto(b){
 const cover=hotelGalleryPhotos(b[0])[0]
 return cover?'<div class="mapPhoto propertyPhotoStatic"><img src="'+escapeHotel(cover.src)+'" alt="'+escapeHotel(cover.caption)+'"><span>'+escapeHotel(cover.caption)+'</span></div>':''
}
function toggleHotelGallery(id,open){
 const button=document.querySelector('[data-expand-hotel="'+id+'"]'),extra=document.getElementById('hotel-extra-'+id)
 if(!button||!extra)return
 extra.hidden=!open;button.setAttribute('aria-expanded',String(open))
 button.textContent=(open?t('Thu nhỏ','Collapse','收起'):t('Mở rộng','Expand','展开'))+' · '+hotelGalleryPhotos(Number(id)).length+' '+t('ảnh','photos','张照片')+(open?' −':' ＋')
}
document.addEventListener('click',e=>{
 const expand=e.target.closest('[data-expand-hotel]')
 if(expand){toggleHotelGallery(expand.dataset.expandHotel,expand.getAttribute('aria-expanded')!=='true');return}
 const all=e.target.closest('[data-expand-all]')
 if(all){document.querySelectorAll('[data-expand-hotel]').forEach(b=>toggleHotelGallery(b.dataset.expandHotel,all.dataset.expandAll==='true'));return}
 const shot=e.target.closest('[data-hotel-photo]')
 if(shot){
  const id=Number(shot.dataset.hotelPhoto),photos=hotelGalleryPhotos(id),index=Number(shot.dataset.photoIndex)
  if(!photos[index])return
  photo(index,photos.map(p=>p.src),i=>'Hotel '+String(id).padStart(2,'0')+' · '+(i+1)+' / '+photos.length+' · '+photos[i].caption)
  dialog.addEventListener('close',()=>shot.focus({preventScroll:true}),{once:true})
 }
})
