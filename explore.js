const originSite='http://salalananh.com.vn/'
function album(key,count,title,labels=[]){
 const grid=count===5?'mosaic':'tiles'
 return '<section class="album"><h3>'+title+'</h3><div class="'+grid+'">'+Array.from({length:count},(_,i)=>{
  const caption=labels[i]||title+' · '+(i+1)
  return '<button data-zoom aria-label="'+caption+'"><img loading="lazy" src="media/'+key+'-'+(i+1)+'.jpg" alt="">'+(labels.length?'<small>'+caption+'</small>':'')+'</button>'
 }).join('')+'</div></section>'
}
function film(id,title){
 return '<div class="film"><iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/'+id+'" title="'+title+'" allowfullscreen></iframe>'+outgoing('https://www.youtube.com/watch?v='+id,title+' ↗','link')+'</div>'
}
 const call=(phone,label)=>'<a class="cta" href="tel:+84'+phone.replaceAll(' ','').slice(1)+'">'+label+' · '+phone+'</a>'
 const map=place=>outgoing('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(place+' Long Thành Đồng Nai'),'Google Maps','link')

function renderFeature([kicker,description,actions],content){
 const title=serviceNames()[sections.indexOf(page)]
 $('meta[name=description]').content=description
 document.title=title+' | Sala Lan Anh'
 $('#feature').innerHTML='<div class="featureHead"><div><div class="kicker">'+kicker+'</div><h1>'+title+'</h1><p>'+description+'</p></div><div class="featureLinks">'+actions+'</div></div>'+content+'<p class="sources">'+outgoing(originSite+page+'/',t('Xem trang gốc','View original page','查看原网页')+' ↗')+'</p>'
 const next={ 'sala-coffee':'mua-sam','mua-sam':'sala-coffee',massage:'khach-san','lan-anh-club-pickleball':'sala-coffee','khach-san':'corporate-stays' }[page]
 const link=document.createElement('a')
 link.className='serviceNext'
 link.href=pageUrl(next)+(next==='corporate-stays'?'#solutions':'')
 link.textContent=(next==='corporate-stays'?t('Giải pháp cho từng đoàn','Team accommodation','团队住宿方案'):serviceNames()[sections.indexOf(next)])+' →'
 $('#feature .sources').before(link)
 bindFeature()
}
function bindFeature(){
 const area=$('#feature')
 const normalize=text=>text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f.,]/g,'').replaceAll('đ','d').replace(/\bmy\b/g,'mi').trim()
 const search=area.querySelector('input')
 if(search)search.oninput=()=>{
  const term=normalize(search.value)
  all('.catalog .item').forEach(item=>{
   const text=[...item.querySelectorAll('small,span,strong')].map(el=>el.textContent).join(' ')
   item.hidden=!normalize(text).includes(term)
  })
  all('.catalog details').forEach(group=>group.open=!!term)
  all('.catalog section').forEach(group=>group.hidden=!group.querySelector('.item:not([hidden])'))
  $('.catalog [role=status]').hidden=!!area.querySelector('.item:not([hidden])')
 }
 area.onclick=e=>{
  const button=e.target.closest('[data-zoom]')
  if(!button)return
  const list=[...button.closest('section').querySelectorAll('[data-zoom]')].filter(b=>!b.closest('[hidden]'))
  photo(list.indexOf(button),list.map(b=>b.querySelector('img').getAttribute('src')),i=>list[i].ariaLabel||list[i].innerText.replaceAll('\n',' · '))
 }
}
