const social=()=>'<div class="social">'+
 outgoing('https://www.facebook.com/salalananh/','Facebook')+
 outgoing('https://m.me/salalananh','Messenger')+
 outgoing('https://www.youtube.com/@salalananh3150','YouTube')+
 outgoing('https://zalo.me/0898682868','Zalo · 089 868 2868')+
 '</div>'
document.body.insertAdjacentHTML('beforeend',
 '<div class="quickActions">'+
 '<a id="backTop" href="#top" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V4M5 11l7-7 7 7"/></svg></a>'+
 '<button id="quickContact" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11a9 8 0 0 1-9 8H8l-5 3 1.5-6A9 8 0 1 1 21 11ZM8 10h8m-8 4h5"/></svg><span></span></button></div>')
function renderContact(){
 const label=t('Liên hệ','Contact','联系我们')
 $('#close').setAttribute('aria-label',t('Đóng','Close','关闭'))
 $('#quickContact span').textContent=label
 $('#quickContact').setAttribute('aria-label',label)
 $('#backTop').setAttribute('aria-label',t('Về đầu trang','Back to top','返回顶部'))
 $('#quickContact').onclick=()=>{
  const localPhone=$('#feature .featureLinks a[href^="tel:"]')
  const local=localPhone&&localPhone.getAttribute('href')!=='tel:+84898682868'?localPhone.outerHTML:''
  openBox('<div class="kicker">Sala Lan Anh</div><h2>'+label+'</h2>'+local+
   '<a class="cta" href="tel:+84898682868">'+t('Lễ tân','Reception','前台')+' · 0898 682 868</a>'+
   '<a class="link" href="mailto:salalananhhotel@gmail.com">salalananhhotel@gmail.com</a>'+social(),'contactBox')
 }
}
function updateBackTop(){$('#backTop').hidden=scrollY<300}
window.addEventListener('scroll',updateBackTop,{passive:true})
updateBackTop()
