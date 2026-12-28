document.body.insertAdjacentHTML('beforeend','<dialog><button id="close" aria-label="Đóng">×</button><div id="content"></div></dialog>')
const dialog=$('dialog'),box=$('#content')
function openBox(html,mode=''){dialog.className=mode;box.innerHTML=html;if(!dialog.open)dialog.showModal()}
function photo(i,images,label){
 openBox('<img src="'+images[i]+'" alt=""><div class="line"><button aria-label="'+t('Ảnh trước','Previous','上一张')+'">'+icon(4)+'</button><span></span><button aria-label="'+t('Ảnh sau','Next','下一张')+'">'+icon(5)+'</button></div>','photo')
 $('.photo .line span').textContent=label(i)
 $('.photo img').alt=label(i)
 $('.photo .line span').setAttribute('aria-live','polite')
 all('.photo .line button').forEach((b,j)=>b.onclick=()=>photo((i+(j?1:-1)+images.length)%images.length,images,label))
}

$('#close').onclick=()=>dialog.close()
