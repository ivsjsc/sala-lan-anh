document.body.insertAdjacentHTML('beforeend','<footer id="contact"></footer>')
function renderFooter(){
 $('#contact').innerHTML='<div class="footAreas">'+sectionLinks()+'</div><div class="footgrid"><div>'+$('.brand').outerHTML+'<p>'+t('Liên hệ đặt phòng','Reservations')+'</p><a class="tel" href="tel:+84898682868">0898 682 868</a><a href="mailto:salalananhhotel@gmail.com">salalananhhotel@gmail.com</a>'+social()+'</div>'+columns(true)+'</div><div class="footnote">'+t('Vui lòng gọi để xác nhận tình trạng hoạt động của Villa 2, Villa 4, Hotel 9 và Sala Lan Anh Luxury Hotel.','Please call to confirm the operating status of Villa 2, Villa 4, Hotel 9 and Sala Lan Anh Luxury Hotel.')+' <a href="#top">'+t('Về đầu trang','Back to top')+'</a></div>'
}
