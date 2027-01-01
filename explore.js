const originSite='http://salalananh.com.vn/'
// Historical resources not replicated on this site; external and not managed by Sala's current website.
const oldReference=(url,label)=>'<a class="link" href="'+url+'" target="_blank" rel="nofollow noopener noreferrer">'+label+' ↗</a>'
function album(key,count,title,labels=[]){
 const grid=count===5?'mosaic':'tiles'
 return '<section class="album"><h3>'+title+'</h3><div class="'+grid+'">'+Array.from({length:count},(_,i)=>{
  const caption=labels[i]||title+' · '+(i+1)
  return '<button data-zoom aria-label="'+caption+'"><img loading="lazy" src="media/'+key+'-'+(i+1)+'.jpg" alt="">'+(labels.length?'<small>'+caption+'</small>':'')+'</button>'
 }).join('')+'</div></section>'
}
function film(id,title){
 if(!/^[A-Za-z0-9_-]{11}$/.test(id))return ''
 const load=t('Phát video YouTube','Load YouTube video','加载 YouTube 视频')
 const note=t('Khi tải video, trình duyệt kết nối với YouTube; dịch vụ bên ngoài có thể lưu dữ liệu theo chính sách của họ.','Loading connects your browser to YouTube, which may store data under its own policies.','加载后浏览器会连接 YouTube，第三方服务可能根据其政策保存数据。')
 return '<div class="film"><div class="filmGate"><strong>'+title+'</strong><p>'+note+'</p><button type="button" class="cta" data-video-load="'+id+'">'+load+'</button></div>'+outgoing('https://www.youtube.com/watch?v='+id,title+' ↗','link')+'</div>'
}
document.addEventListener('click',e=>{
 const load=e.target.closest('[data-video-load]'),stop=e.target.closest('[data-video-stop]')
 if(load){
  const id=load.dataset.videoLoad
  if(!/^[A-Za-z0-9_-]{11}$/.test(id))return
  const gate=load.closest('.filmGate'),film=gate.closest('.film')
  const frame=document.createElement('iframe')
  frame.src='https://www.youtube-nocookie.com/embed/'+id
  frame.title=gate.querySelector('strong').textContent
  frame.allowFullscreen=true
  frame.referrerPolicy='strict-origin-when-cross-origin'
  const button=document.createElement('button')
  button.type='button';button.className='link filmStop';button.dataset.videoStop=''
  button.textContent=t('Đóng video bên ngoài','Close external video','关闭外部视频')
  gate.hidden=true;film.insertBefore(frame,gate.nextSibling);frame.after(button);button.focus()
 }
 if(stop){
  const film=stop.closest('.film'),gate=film.querySelector('.filmGate')
  film.querySelector('iframe')?.remove();stop.remove();gate.hidden=false;gate.querySelector('button').focus()
 }
})

 const call=(phone,label)=>'<a class="cta" href="tel:+84'+phone.replaceAll(' ','').slice(1)+'">'+label+' · '+phone+'</a>'
 const map=place=>outgoing('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(place+' Long Thành Đồng Nai'),'Google Maps','link')

function renderFeature([kicker,description,actions],content){
 const title=serviceNames()[sections.indexOf(page)]
 $('meta[name=description]').content=description
 document.title=title+' | Sala Lan Anh'
 $('#feature').innerHTML='<div class="featureHead"><div><div class="kicker">'+kicker+'</div><h1>'+title+'</h1><p>'+description+'</p></div><div class="featureLinks">'+actions+'</div></div>'+content+'<p class="sources">'+'<a href="'+homeLink('top')+'">'+t('Trang chủ Sala Lan Anh','Sala Lan Anh home','Sala Lan Anh 首页')+' →</a>'+'</p>'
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
