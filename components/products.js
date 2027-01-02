const money=value=>value.toLocaleString('vi-VN')+' ₫'
const martGroups=['snacks','beverages','spirits']
const productNames={
 "tiramisu": [
  "Tiramisu",
  "提拉米苏"
 ],
 "muffin-chocolate": [
  "Chocolate muffin",
  "巧克力玛芬"
 ],
 "banh-denish-tao": [
  "Apple Danish",
  "苹果丹麦酥"
 ],
 "mousse-chocolate": [
  "Butter croissant",
  "黄油可颂"
 ],
 "tiramisu-tra-xanh": [
  "Bolo cake",
  "Bolo 蛋糕"
 ],
 "tiramisu-truyen-thong": [
  "Chocolate croissant",
  "巧克力可颂"
 ],
 "olong-cam-dao-dau-tay": [
  "Taiwanese milk tea",
  "台湾奶茶"
 ],
 "hong-tra-cam-xoai-chanh-leo": [
  "Hibiscus tea",
  "洛神花茶"
 ],
 "hong-tra-xoai-kim-quat": [
  "Lemon tea",
  "柠檬茶"
 ],
 "tra-dao-cam-sa": [
  "Peach tea",
  "蜜桃茶"
 ],
 "cafe-sua": [
  "Unsweetened black coffee",
  "无糖黑咖啡"
 ],
 "cafe-den": [
  "Coffee with sugar or milk",
  "加糖或加奶咖啡"
 ],
 "tau-hu-tuoi-100g": [
  "Fresh tofu (100 g)",
  "鲜豆花（100克）"
 ],
 "tau-hu-tuoi-170g": [
  "Fresh tofu (170 g)",
  "鲜豆花（170克）"
 ],
 "my-xao-bo": [
  "Stir-fried noodles with beef",
  "牛肉炒面"
 ],
 "bun-xao-thit-heo": [
  "Stir-fried rice noodles with pork",
  "猪肉炒米粉"
 ],
 "my-xao-thit-heo": [
  "Stir-fried noodles with pork",
  "猪肉炒面"
 ],
 "banh-my-op-la-trung": [
  "Baguette with fried eggs",
  "煎蛋法棍"
 ],
 "bo-kho-banh-my": [
  "Beef stew with baguette",
  "炖牛肉配法棍"
 ],
 "pho-bo-heo": [
  "Beef or pork pho",
  "牛肉或猪肉河粉"
 ],
 "sua-he-lon": [
  "Hề canned milk",
  "Hề 罐装牛奶"
 ],
 "mi-hop-xanh-la": [
  "Instant noodles · green",
  "盒装方便面 · 绿包装"
 ],
 "mi-hop-cam": [
  "Instant noodles · orange",
  "盒装方便面 · 橙包装"
 ],
 "mi-hop-xanh-nhat": [
  "Instant noodles · light blue",
  "盒装方便面 · 浅蓝包装"
 ],
 "mi-hop-vang": [
  "Instant noodles · yellow",
  "盒装方便面 · 黄包装"
 ],
 "mi-hop-tim": [
  "Instant noodles · purple",
  "盒装方便面 · 紫包装"
 ],
 "mi-hop-cam-dam": [
  "Instant noodles · dark orange",
  "盒装方便面 · 深橙包装"
 ],
 "mi-hop-nau": [
  "Instant noodles · brown",
  "盒装方便面 · 棕包装"
 ],
 "mi-hop-xanh-dam": [
  "Instant noodles · dark blue",
  "盒装方便面 · 深蓝包装"
 ],
 "mi-hop-xanh-lam": [
  "Instant noodles · blue",
  "盒装方便面 · 蓝包装"
 ],
 "mi-hop-xanh-duong": [
  "Instant noodles · blue",
  "盒装方便面 · 蓝包装"
 ],
 "mi-hop-xanh-bien": [
  "Instant noodles · ocean blue",
  "盒装方便面 · 海蓝包装"
 ],
 "red-bull": [
  "Red Bull",
  "红牛"
 ],
 "mi-hop-cam-vang": [
  "Instant noodles · yellow orange",
  "盒装方便面 · 橙黄包装"
 ],
 "mi-hop-do": [
  "Instant noodles · red",
  "盒装方便面 · 红包装"
 ],
 "trung": [
  "Egg",
  "鸡蛋"
 ],
 "xuc-xich-dai-cam": [
  "Long sausage · orange",
  "长香肠（橙色包装）"
 ],
 "xuc-xich-ngan-vang": [
  "Short sausage · yellow",
  "短香肠（黄色包装）"
 ],
 "xuc-xich-ngan-cam": [
  "Short sausage · orange",
  "短香肠（橙色包装）"
 ],
 "bun-oc-vang-hop": [
  "Snail rice noodles · yellow box",
  "盒装螺蛳粉（黄色包装）"
 ],
 "lac-goi-xanh-duong": [
  "Peanuts · blue",
  "花生 · 蓝包装"
 ],
 "lac-goi-xanh-la": [
  "Peanuts · green",
  "花生 · 绿包装"
 ],
 "lac-goi-nau": [
  "Peanuts · brown",
  "花生 · 棕包装"
 ],
 "lac-goi-do": [
  "Peanuts · red",
  "花生 · 红包装"
 ],
 "co-goi-xanh-duong": [
  "Cổ · blue",
  "Cổ · 蓝包装"
 ],
 "co-goi-tim": [
  "Cổ · purple",
  "Cổ · 紫包装"
 ],
 "co-goi-xanh-la": [
  "Cổ · green",
  "Cổ · 绿包装"
 ],
 "co-goi-do": [
  "Cổ · red",
  "Cổ · 红包装"
 ],
 "ruou-hai-chi-lan": [
  "Hải Chi Lan liquor",
  "Hải Chi Lan 酒"
 ],
 "ruou-bach-lien-giay-den-52": [
  "Bách Liên 52 · black carton",
  "Bách Liên 52 黑纸盒"
 ],
 "ruou-bach-lien-giay-do-52": [
  "Bách Liên 52 · red carton",
  "Bách Liên 52 红纸盒"
 ],
 "ruou-bach-lien-giay-do-33": [
  "Bách Liên 33 · red carton",
  "Bách Liên 33 红纸盒"
 ],
 "ruou-bach-lien-giay-den-33": [
  "Bách Liên 33 · black carton",
  "Bách Liên 33 黑纸盒"
 ],
 "ruou-bach-lien-sat-do-52": [
  "Bách Liên 52 · red tin",
  "Bách Liên 52 红铁盒"
 ],
 "ruou-bach-lien-sat-52": [
  "Bách Liên 52 · tin",
  "Bách Liên 52 铁盒"
 ],
 "ruou-bach-lien-sat-33": [
  "Bách Liên 33 · tin",
  "Bách Liên 33 铁盒"
 ],
 "ruou-phan-chieu-53": [
  "Phấn Chiếu 53 liquor",
  "Phấn Chiếu 53 酒"
 ],
 "ruou-phan-chieu-42": [
  "Phấn Chiếu 42 liquor",
  "Phấn Chiếu 42 酒"
 ],
 "ruou-lang": [
  "Láng liquor",
  "Láng 酒"
 ],
 "ruou-sao-52": [
  "Sao 52 liquor",
  "Sao 52 酒"
 ],
 "sach-bo-cot-lau-goi": [
  "Hotpot beef tripe",
  "火锅牛百叶"
 ],
 "mang-goi-100gr": [
  "Bamboo shoots 100 g",
  "竹笋 100克"
 ],
 "mang-cau-be-goi": [
  "Cậu Bé bamboo shoots",
  "Cậu Bé 竹笋"
 ],
 "ca-cay-goi": [
  "Spicy fish",
  "香辣鱼"
 ],
 "mang-boc-goi-180gr": [
  "Peeled bamboo shoots 180 g",
  "去皮竹笋 180克"
 ],
 "xuc-xich-2-vien-xanh-duong": [
  "Sausage (2 pieces) · blue",
  "香肠（2粒） · 蓝包装"
 ],
 "xuc-xich-2-vien-vang": [
  "Sausage (2 pieces) · yellow",
  "香肠（2粒） · 黄包装"
 ],
 "xuc-xich-2-vien-cam": [
  "Sausage (2 pieces) · orange",
  "香肠（2粒） · 橙包装"
 ],
 "xuc-xich-2-vien-do": [
  "Sausage (2 pieces) · red",
  "香肠（2粒） · 红包装"
 ],
 "dui-quay-vang-goi": [
  "Roasted leg · yellow",
  "烤腿 · 黄包装"
 ],
 "dui-quay-do-goi": [
  "Roasted leg · red",
  "烤腿 · 红包装"
 ],
 "lac-ba-gia-do-dam-goi": [
  "Bà Già peanuts · dark red",
  "Bà Già 花生 · 深红包装"
 ],
 "lac-ba-gia-do-nhat-goi": [
  "Bà Già peanuts · light red",
  "Bà Già 花生 · 浅红包装"
 ],
 "lac-ba-gia-cam-goi": [
  "Bà Già peanuts · orange",
  "Bà Già 花生 · 橙包装"
 ],
 "lac-ba-gia-hong-goi": [
  "Bà Già peanuts · pink",
  "Bà Già 花生 · 粉包装"
 ],
 "lac-ba-gia-vang-goi": [
  "Bà Già peanuts · yellow",
  "Bà Già 花生 · 黄包装"
 ],
 "lac-ba-gia-vien-do-goi": [
  "Bà Già peanuts · red border",
  "Bà Già 花生 · 红边包装"
 ],
 "lac-ba-gia-xanh-goi": [
  "Bà Già peanuts · green",
  "Bà Già 花生 · 青包装"
 ],
 "bun-oc-tim-goi": [
  "Snail rice noodles · purple",
  "螺蛳粉（紫色包装）"
 ],
 "tam-cay-dep-nho-goi": [
  "Spicy sticks · small flat",
  "小扁辣条"
 ],
 "tam-cay-dep-lon-goi": [
  "Spicy sticks · large flat",
  "大扁辣条"
 ],
 "tam-cay-tron-goi": [
  "Spicy sticks · round",
  "圆辣条"
 ],
 "tam-cay-vuong-goi": [
  "Spicy sticks · square",
  "方辣条"
 ],
 "bim-yoguo-tim-nhat-goi": [
  "YOGUO snack · light purple",
  "YOGUO 零食 · 浅紫包装"
 ],
 "bim-yoguo-tim-dam-goi": [
  "YOGUO snack · dark purple",
  "YOGUO 零食 · 深紫包装"
 ],
 "bim-yoguo-xanh-la-goi": [
  "YOGUO snack · green",
  "YOGUO 零食 · 绿包装"
 ],
 "bim-yoguo-xanh-duong-goi": [
  "YOGUO snack · blue",
  "YOGUO 零食 · 蓝包装"
 ],
 "bim-yoguo-hong-goi": [
  "YOGUO snack · pink",
  "YOGUO 零食 · 粉包装"
 ],
 "bo-bit-tet-den": [
  "Steak · black",
  "牛排 · 黑包装"
 ],
 "bo-bit-tet-xanh-la": [
  "Steak · green",
  "牛排 · 绿包装"
 ],
 "bo-bit-tet-tim-goi": [
  "Steak · purple",
  "牛排 · 紫包装"
 ],
 "lap-xuong-mieng-goi": [
  "Sliced sausage",
  "腊肠片"
 ],
 "nuoc-1l-tim-chai": [
  "Bottled drink 1 L · purple",
  "瓶装饮料 1升 · 紫包装"
 ],
 "nuoc-1l-cam-chai": [
  "Bottled drink 1 L · orange",
  "瓶装饮料 1升 · 橙包装"
 ],
 "nuoc-1l-vang-chai": [
  "Bottled drink 1 L · yellow",
  "瓶装饮料 1升 · 黄包装"
 ],
 "nuoc-1l-xanh-la-chai": [
  "Bottled drink 1 L · green",
  "瓶装饮料 1升 · 绿包装"
 ],
 "nuoc-1l-do-chai": [
  "Bottled drink 1 L · red",
  "瓶装饮料 1升 · 红包装"
 ],
 "nuoc-1l-xanh-la-dam-chai": [
  "Bottled drink 1 L · dark green",
  "瓶装饮料 1升 · 深绿包装"
 ],
 "nuoc-1l-cam-dam-chai": [
  "Bottled drink 1 L · dark orange",
  "瓶装饮料 1升 · 深橙包装"
 ],
 "nuoc-1l-hong-chai": [
  "Bottled drink 1 L · pink",
  "瓶装饮料 1升 · 粉包装"
 ],
 "nuoc-500ml-cam-dam-chai": [
  "Bottled drink 500 ml · dark orange",
  "瓶装饮料 500毫升 · 深橙包装"
 ],
 "nuoc-500ml-cam-chai": [
  "Bottled drink 500 ml · orange",
  "瓶装饮料 500毫升 · 橙包装"
 ],
 "nuoc-500ml-xanh-la-dam-chai": [
  "Bottled drink 500 ml · dark green",
  "瓶装饮料 500毫升 · 深绿包装"
 ],
 "nuoc-500ml-vang-chai": [
  "Bottled drink 500 ml · yellow",
  "瓶装饮料 500毫升 · 黄包装"
 ],
 "nuoc-500ml-hong-chai": [
  "Bottled drink 500 ml · pink",
  "瓶装饮料 500毫升 · 粉包装"
 ],
 "nuoc-500ml-xanh-la-chai": [
  "Bottled drink 500 ml · green",
  "瓶装饮料 500毫升 · 绿包装"
 ],
 "cafe-dua-sala": [
  "Assorted preserved fruit",
  "什锦蜜饯"
 ],
 "hong-tra-sala-cheese": [
  "Stinky tofu · orange pack",
  "臭豆腐（橙色包装）"
 ],
 "sala-lan-anh-id-villa-4pn-cuoi-tuan": [
  "Sala Lan Anh – ID Villa, 4 bedrooms (weekend)",
  "Sala Lan Anh – ID 四卧室别墅（周末）"
 ],
 "sala-lan-anh-id-villa-4pn": [
  "Sala Lan Anh – ID Villa, 4 bedrooms (weekday)",
  "Sala Lan Anh – ID 四卧室别墅（平日）"
 ],
 "sala-lan-anh-luxury-hotel-so-11": [
  "Priority Room Luxury",
  "豪华商务房"
 ],
 "priority-room-phong-thuong-gia-stc": [
  "Priority Room STC",
  "STC 商务房"
 ],
 "priority-room-phong-thuong-gia-stc-10": [
  "Priority Room STC 10",
  "STC 10 商务房"
 ],
 "priority-room-phong-thuong-gia-3": [
  "Priority Room",
  "商务房"
 ],
 "phong-001": [
  "Cozy Room",
  "温馨客房"
 ],
 "phong-doi-011": [
  "Family Room with Pool View",
  "泳池景家庭房"
 ],
 "villa-thue-theo-thang": [
  "Monthly villa rental",
  "别墅月租"
 ],
 "wonderful-cozy-room-can-phong-am-cung": [
  "Wonderful Cozy Room",
  "Wonderful 温馨客房"
 ],
 "wonderful-room-can-phong-tuyet-voi-2": [
  "Wonderful VIP Room",
  "Wonderful 贵宾房"
 ],
 "priority-room-phong-thuong-gia-2": [
  "Priority Room",
  "商务房"
 ]
}

function productCard(slug,site){
 const {name,price,original}=products[slug]
 const branchInfo=branches.find(b=>b[0]===site)
 const location=branchInfo?propertyNameMarkup(branchInfo,'full'):site
 const label=t(name,...(productNames[slug]||[name,name]))
 const busy=branchInfo&&isRenovating(site)
 const uncertainLuxury=site==='Luxury Hotel 11' // catalogue label is not a verified numeric property mapping
 const book=branchInfo&&!busy?'<a class="link" href="'+bookingLink(site)+'" data-reserve="'+site+'">'+t('Chọn Hotel ','Select Hotel ','选择 Hotel ')+site+'</a>':''
 const priceLabel=busy?branchStatusBadge(site):uncertainLuxury?'<span class="branchStatus">'+t('Liên hệ xác nhận cơ sở','Confirm property with reception','请向前台确认分店')+'</span>':'<strong>'+(original?'<del>'+money(original)+'</del> ':'')+money(price)+'</strong>'
 return '<div class="item'+(busy?' propertyRenovating':'')+'"'+(branchInfo?' data-property-id="'+site+'"':'')+'><button data-zoom><img loading="lazy" src="media/'+slug+'.jpg" alt=""><small>'+(location||'')+'</small><span>'+label+'</span>'+priceLabel+'</button>'+book+(branchInfo?findButton(branchInfo):uncertainLuxury?'<a class="link" href="tel:+84898682868">'+t('Gọi lễ tân','Call reception','致电前台')+'</a>':'')+'</div>'
}

function catalog(keys){
 const headings={
  drinks:t('Bánh ngọt & thức uống','Pastries & drinks','甜点与饮品'),food:t('Thực đơn món ăn','Food menu','餐点菜单'),
  snacks:t('Đồ ăn vặt & thực phẩm','Snacks & groceries','零食与食品'),beverages:t('Nước uống đóng chai','Bottled drinks','瓶装饮料'),
  spirits:t('Rượu','Spirits','烈酒'),extras:t('Dịch vụ thêm','Extras','附加服务'),rooms:t('Giá phòng & villa','Room & villa rates','客房与别墅价格')
 }
 const placeholder=t('Tìm theo tên hoặc giá…','Search by name or price…','按名称或价格搜索…')
 return '<div class="catalog"><input type="search" placeholder="'+placeholder+'" aria-label="'+placeholder+'"><p hidden role="status">'+t('Không tìm thấy kết quả. Hãy thử từ khác.','No matches. Try another search.','未找到结果，请尝试其他关键词。')+'</p>'+
 keys.map(key=>{
  const items=key==='rooms'?roomListings:catalogGroups[key].map(slug=>({slug}))
  const tiles='<div class="tiles">'+items.map(({slug,site})=>productCard(slug,site)).join('')+'</div>'
  if(keys.includes('drinks')&&martGroups.includes(key)){
   return '<section><details><summary>24GO Mart · '+headings[key]+' ('+items.length+')</summary>'+tiles+'</details></section>'
  }
  return '<section><h3>'+headings[key]+'</h3>'+tiles+'</section>'
 }).join('')+'</div>'
}

