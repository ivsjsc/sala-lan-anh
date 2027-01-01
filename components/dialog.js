document.body.insertAdjacentHTML('beforeend','<dialog><button id="close" aria-label="Đóng">×</button><div id="content"></div></dialog>')
const dialog=$('dialog'),box=$('#content')
function openBox(html,mode=''){dialog.className=mode;box.innerHTML=html;if(!dialog.open)dialog.showModal()}
function photo(i,images,label){
 const active=dialog.open&&dialog.classList.contains('photo')?document.activeElement?.getAttribute('aria-label'):null
 openBox('<img src="'+images[i]+'" alt=""><div class="line"><button aria-label="'+t('Ảnh trước','Previous','上一张')+'">'+icon(4)+'</button><span></span><button aria-label="'+t('Ảnh sau','Next','下一张')+'">'+icon(5)+'</button></div>','photo')
 $('.photo .line span').textContent=label(i)
 $('.photo img').alt=label(i)
 $('.photo .line span').setAttribute('aria-live','polite')
  const arrows=all('.photo .line button'),move=direction=>photo((i+direction+images.length)%images.length,images,label)
 arrows.forEach((b,j)=>b.onclick=()=>move(j?1:-1))
 if(active)arrows.find(b=>b.getAttribute('aria-label')===active)?.focus({preventScroll:true})
 const image=$('.photo img');let gesture=null
 image.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&e.isPrimary)gesture={id:e.pointerId,x:e.clientX,y:e.clientY}})
 image.addEventListener('pointercancel',()=>gesture=null)
 image.addEventListener('pointerup',e=>{
  if(!gesture||gesture.id!==e.pointerId)return
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;gesture=null
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.6)move(dx<0?1:-1)
 })
}

$('#close').onclick=()=>dialog.close()

dialog.addEventListener('keydown',e=>{if(!dialog.classList.contains('photo'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();all('.photo .line button')[e.key==='ArrowRight'?1:0]?.click()}})
