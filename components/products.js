const money=value=>value.toLocaleString('vi-VN')+' ₫'
const martGroups=['snacks','beverages','spirits']
const menuEnglish=['Tiramisu','Chocolate muffin','Apple Danish','Butter croissant','Bolo cake','Chocolate croissant','Taiwanese milk tea','Hibiscus tea','Lemon tea','Peach tea','Unsweetened black coffee','Coffee with sugar or milk','Fresh tofu (100 g)','Fresh tofu (170 g)','Stir-fried noodles with beef','Stir-fried rice noodles with pork','Stir-fried noodles with pork','Baguette with fried eggs','Beef stew with baguette','Beef or pork pho']
const translations=new Map([...catalogGroups.drinks,...catalogGroups.food].map((slug,i)=>[slug,menuEnglish[i]]))

function productCard(slug,site){
 const {name,price,original}=products[slug]
 const branchInfo=branches.find(b=>b[0]===site)
 const location=branchInfo?nameOf(branchInfo):site
 const label=t(name,translations.get(slug)||name)
 const book=branchInfo?'<a class="link" href="'+bookingLink(site)+'" data-reserve="'+site+'">'+t('Chọn Hotel ','Select Hotel ')+site+'</a>':''
 return '<div class="item"><button data-zoom><img loading="lazy" src="media/'+slug+'.jpg" alt=""><small>'+(location||'')+'</small><span>'+label+'</span><strong>'+(original?'<del>'+money(original)+'</del> ':'')+money(price)+'</strong></button>'+book+'</div>'
}

function catalog(keys){
 const headings={
  drinks:t('Bánh ngọt & thức uống','Pastries & drinks'),food:t('Thực đơn món ăn','Food menu'),
  snacks:t('Đồ ăn vặt & thực phẩm','Snacks & groceries'),beverages:t('Nước uống đóng chai','Bottled drinks'),
  spirits:t('Rượu','Spirits'),extras:t('Dịch vụ thêm','Extras'),rooms:t('Giá phòng & villa','Room & villa rates')
 }
 const placeholder=t('Tìm theo tên hoặc giá…','Search by name or price…')
 return '<div class="catalog"><input type="search" placeholder="'+placeholder+'" aria-label="'+placeholder+'"><p hidden role="status">'+t('Không tìm thấy kết quả. Hãy thử từ khác.','No matches. Try another search.')+'</p>'+
 keys.map(key=>{
  const items=key==='rooms'?roomListings:catalogGroups[key].map(slug=>({slug}))
  const tiles='<div class="tiles">'+items.map(({slug,site})=>productCard(slug,site)).join('')+'</div>'
  if(keys.includes('drinks')&&martGroups.includes(key)){
   return '<section><details><summary>24GO Mart · '+headings[key]+' ('+items.length+')</summary>'+tiles+'</details></section>'
  }
  return '<section><h3>'+headings[key]+'</h3>'+tiles+'</section>'
 }).join('')+'</div>'
}
