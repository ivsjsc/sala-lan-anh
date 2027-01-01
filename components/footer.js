document.body.insertAdjacentHTML('beforeend','<footer id="contact"></footer>')
function renderFooter(){
 $('#contact').innerHTML='<div class="footAreas">'+aboutLink()+franchiseLink()+sectionLinks()+'</div><div class="footgrid"><div>'+$('.brand').outerHTML+'<p>'+t('Liên hệ đặt phòng','Reservations','预订咨询')+'</p><a class="tel" href="tel:+84898682868">0898 682 868</a>'+hotelEmails()+social()+'</div>'+columns(true)+'</div><div class="footnote">'+t('Vui lòng gọi để xác nhận tình trạng hoạt động của Villa 2, Villa 4, Hotel 9 và Sala Lan Anh Luxury Hotel.','Please call to confirm the operating status of Villa 2, Villa 4, Hotel 9 and Sala Lan Anh Luxury Hotel.','请致电确认 2 号别墅、4 号别墅、9 号酒店及 Sala Lan Anh Luxury Hotel 的营业情况。')+' <a href="#top">'+t('Về đầu trang','Back to top','返回顶部')+'</a></div>'
}
