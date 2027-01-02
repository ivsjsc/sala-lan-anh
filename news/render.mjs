// Pure server-side renderer for an approved published projection. Never accept draft/editor records.
const origin='https://salalananh.com'
const brand='Sala Lan Anh Hotel & Villas'
export const newsCategories=Object.freeze(['sala','travel','business','hospitality'])
const languages=['vi','en','zh']
const labels={
 sala:['Tin Sala','Sala updates','Sala 动态'],travel:['Cẩm nang du lịch','Travel guides','旅行指南'],
 business:['Công tác & doanh nghiệp','Business & work','商务与企业'],hospitality:['Khách sạn & nghỉ dưỡng','Hospitality','酒店与度假']
}
const sections={airport:['Chuyên đề Long Thành','Long Thanh in focus','隆城专题'],travel:['Khám phá Đồng Nai','Explore Dong Nai','探索同奈'],business:['Công tác & doanh nghiệp','Business & work','商务与企业'],hospitality:['Đời sống & trải nghiệm','Life & experiences','生活与体验'],sala:['Tin Sala','Sala news','Sala 动态']}
const sectionFor=a=>a.category==='sala'?'sala':/san-bay|airport|giao-thong-ket-noi-long-thanh|long-thanh-logistics/.test(a.slug)?'airport':/am-thuc|an-gi|food/.test(a.slug)?'travel':/gia-dinh|family|song|lam-viec-tu-xa/.test(a.slug)?'hospitality':a.category
function editorialOrder(articles,settings=null){
 const lead=articles.find(a=>sectionFor(a)==='airport'&&/cap-nhat|update/.test(a.slug))||articles[0];if(!lead)return []
 const rows=[lead];for(const test of [a=>sectionFor(a)==='travel'&&/cuoi-tuan|weekend/.test(a.slug),a=>sectionFor(a)==='travel'&&/cat-tien|forest/.test(a.slug),a=>sectionFor(a)==='travel'&&/am-thuc|an-gi|food/.test(a.slug)]){const item=articles.find(a=>!rows.includes(a)&&test(a));if(item)rows.push(item)}
 for(const item of articles)if(rows.length<4&&!rows.includes(item))rows.push(item)
 const featureSlug='sala-lan-anh-hanh-trinh-luu-tru-va-phat-trien'
 const configured=settings?.schemaVersion===1&&typeof settings.featuredBriefSlug==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(settings.featuredBriefSlug)&&settings.featuredBriefSlug.length<=100?settings.featuredBriefSlug:featureSlug
 const pin=articles.find(a=>a.slug===configured&&a.category==='sala')
 // Reserved upper-right brief slot; do not move the lead or center story.
 if(pin&&!rows.slice(0,2).includes(pin)){const tail=rows.slice(2).filter(a=>a!==pin);return [...rows.slice(0,2),pin,...tail].slice(0,4)}
 return rows
}
const translations={
 listingShareTitle:['Sala Journal – Tin tức & Cẩm nang Đồng Nai','Sala Journal – Dong Nai news & travel guides','Sala Journal – 同奈新闻与旅行指南'],
 listingShareDescription:['Khám phá Đồng Nai, sân bay Long Thành, điểm đến, văn hóa địa phương và kinh nghiệm công tác, lưu trú cùng Sala Journal.','Explore Dong Nai, Long Thanh Airport, local destinations and culture, plus practical business and accommodation guides from Sala Journal.','通过 Sala Journal 探索同奈、隆城机场、地方景点与文化，并获取商务出行和住宿实用指南。'],
 listingImageAlt:['Không gian lưu trú thực tế tại Sala Lan Anh Hotel 10, STC Long Thành.','Actual guest room at Sala Lan Anh Hotel 10, STC Long Thanh.','Sala Lan Anh Hotel 10（STC龙城）实景客房。'],
 listingTitle:['Đồng Nai & những hành trình','Đồng Nai & the journeys beyond','同奈与旅途'],
 listingDescription:['Cẩm nang hữu ích về du lịch, cuộc sống, sân bay Long Thành, công tác và lưu trú: những thông tin thiết thực để mỗi chuyến đi tốt hơn.','An editorial guide to travel, local life, Long Thanh Airport, business and stays, with practical information for a better journey.','聚焦旅游、当地生活、隆城机场、商务出行与住宿的实用指南，让每一段旅程更加从容。'],
 eyebrow:['TẠP CHÍ SALA LAN ANH','THE SALA LAN ANH JOURNAL','SALA LAN ANH 品牌杂志'],
 empty:['Tin tức mới đang được chuẩn bị','New stories are in preparation','新文章正在准备中'],
 emptyText:['Chúng tôi sẽ đăng tải thông tin đã được kiểm duyệt tại đây. Trong lúc chờ, bạn có thể khám phá các cơ sở và dịch vụ Sala.','Approved stories will appear here. Meanwhile, explore Sala locations and services.','经审核的文章将在这里发布。您可以先探索 Sala 的分店及服务。'],
 search:['Tìm bài viết','Search articles','搜索文章'],all:['Tất cả','All','全部'],
 noMatches:['Không có bài viết phù hợp','No matching articles','没有匹配的文章'],
 read:['Đọc bài viết','Read story','阅读文章'], latest:['Mới nhất','Latest stories','最新文章'],
 back:['← Tất cả tin tức','← All news','← 全部新闻'],related:['Xem thêm','More stories','更多文章'],
 missing:['Bài viết hiện chưa có bản dịch. Đang hiển thị tiếng Việt.','No translation is available yet. Showing the Vietnamese original.','暂未提供此语言的译文，目前显示越南语原文。'],
 copy:['Sao chép liên kết','Copy link','复制链接'],copied:['Đã sao chép','Copied','已复制'],share:['Chia sẻ','Share','分享'],
 shareFacebook:['Chia sẻ qua Facebook','Share on Facebook','分享到 Facebook'],shareSuggestion:['Nội dung gợi ý (có thể sửa)','Suggested caption (editable)','建议文案（可编辑）'],shareCopySuggestion:['Sao chép nội dung gợi ý','Copy suggested caption','复制建议文案'],shareCopiedSuggestion:['Đã sao chép. Dán và chỉnh sửa khi đăng trên Facebook.','Copied. Paste and edit in Facebook before sharing.','已复制。请在 Facebook 中粘贴并编辑后分享。'],shareCloseSuggestion:['Đóng lời gợi ý','Close suggestion','关闭建议'],shareManualSuggestion:['Chọn và sao chép nội dung bên dưới.','Select and copy the suggested text below.','选中并复制下方建议文案。'],
 shareDevice:['Chia sẻ qua ứng dụng','Share via apps','通过应用分享'],shareEmail:['Gửi qua email','Email','电子邮件'],
 shareManual:['Chọn và sao chép liên kết để chia sẻ.','Select and copy the link to share.','选中并复制链接进行分享。'],
 sharePaste:['Đã sao chép. Dán liên kết vào','Link copied. Paste it into','已复制。请将链接粘贴到'],
 shareFor:['Sao chép cho','Copy for','复制链接至'],shareOpen:['Mở','Open','打开'],shareCanceled:['Đã đóng bảng chia sẻ.','Share sheet closed.','已关闭分享面板。'],
 shareFallback:['Thiết bị không hỗ trợ chia sẻ trực tiếp; hãy sao chép liên kết hoặc dùng email.','Direct sharing is unavailable; copy the link or use email.','设备不支持直接分享，请复制链接或通过电子邮件分享。'],
 home:['Trang tạp chí','Journal home','杂志首页'],websiteHome:['Về website Sala','Sala website home','返回 Sala 官网'],featured:['Nổi bật','Featured stories','精选文章'],allStories:['Tất cả bài viết','All stories','全部文章'],more:['Xem thêm','See all','查看更多'],updated:['Cập nhật','Updated','更新'],sections:['Chuyên mục','Sections','栏目'],tagline:['Du lịch · Địa phương · Doanh nghiệp · Đời sống','Travel · Local life · Business · Culture','旅行 · 地方生活 · 商务 · 文化'],details:['Xem chi tiết','Read more','查看详情'],noImage:['Sala Lan Anh','Sala Lan Anh','Sala Lan Anh'],illustration:['Ảnh bìa minh họa bằng AI, không phải ảnh chụp địa điểm được nêu.','AI-generated editorial illustration, not a photograph of the named location.','AI 生成的编辑插图，并非文中地点的实景照片。']
};
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const json=v=>JSON.stringify(v).replace(/[<>&\u2028\u2029]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'))
const fail=m=>{throw new Error('Invalid published news: '+m)}
const obj=(x,k)=>{if(!x||typeof x!=='object'||Array.isArray(x))fail(k);return x}
const strict=(x,keys,k)=>{obj(x,k);if(Object.keys(x).some(v=>!keys.includes(v)))fail(k+' unknown field')}
const txt=(x,max,k)=>{if(typeof x!=='string'||!x.trim()||x.length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(x))fail(k);return x.trim()}
const safeSlug=(x,k)=>{if(typeof x!=='string'||x.length>100||! /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(x)||['index','feed','rss','api'].includes(x))fail(k);return x}
const timestamp=(x,k)=>{if(typeof x!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(x)||!Number.isFinite(Date.parse(x)))fail(k);return x}
const assetId=x=>{if(typeof x!=='string'||! /^[A-Za-z0-9_-]{1,128}$/.test(x))fail('asset id');return x}
function assetUrl(value,allowAsset){
 if(typeof value!=='string'||value.includes('\\')||value.includes('%'))fail('asset url')
 let u;try{u=new URL(value,origin)}catch{fail('asset url')}
 if(u.origin!==origin||u.search||u.hash||u.username||u.password||!/^\/media\/[A-Za-z0-9._-]+\.(?:webp|jpe?g|png)$/i.test(u.pathname)||u.pathname.includes('..'))fail('asset origin/path')
 if(allowAsset&&!allowAsset(u.pathname))fail('asset missing from approved build')
 return u.pathname
}
function localizedAlt(x,present){strict(x,languages,'cover alt');const out={};for(const l of languages)if(x[l]!=null)out[l]=txt(x[l],200,'cover alt '+l);for(const l of present)if(!out[l])fail('cover alt '+l);return out}
function block(b,allowAsset){
 obj(b,'block')
 if(['paragraph','heading','quote'].includes(b.type)){strict(b,['type','text'],'text block');return {type:b.type,text:txt(b.text,b.type==='heading'?180:5000,'block text')}}
 if(b.type==='list'){strict(b,['type','items','ordered'],'list');if(!Array.isArray(b.items)||!b.items.length||b.items.length>30||typeof b.ordered!=='boolean')fail('list');return {type:'list',items:b.items.map(v=>txt(v,500,'list item')),ordered:b.ordered}}
 if(b.type==='image'){strict(b,['type','assetId','url','alt','caption'],'image block');const data={type:'image',assetId:assetId(b.assetId),url:assetUrl(b.url,allowAsset),alt:txt(b.alt,200,'image alt')};if(b.caption!==undefined&&b.caption!=='')data.caption=txt(b.caption,300,'caption');return data}
 fail('block type')
}
function locale(x,allowAsset){
 strict(x,['title','description','shareTitle','shareDescription','blocks'],'locale')
 if(!Array.isArray(x.blocks)||!x.blocks.length||x.blocks.length>120)fail('body blocks')
 return {title:txt(x.title,160,'title'),description:txt(x.description,320,'description'),shareTitle:txt(x.shareTitle,120,'share title'),shareDescription:txt(x.shareDescription,300,'share description'),blocks:x.blocks.map(b=>block(b,allowAsset))}
}
export function validateNewsSnapshot(raw,{allowAsset,now=Date.now()}={}){
 strict(raw,['schemaVersion','version','publishedAt','articles'],'snapshot')
 if(raw.schemaVersion!==1||!Number.isSafeInteger(raw.version)||raw.version<0||!Array.isArray(raw.articles)||raw.articles.length>500)fail('snapshot version/count')
 if(raw.publishedAt===null){if(raw.version!==0||raw.articles.length)fail('unpublished snapshot')}else if(Date.parse(timestamp(raw.publishedAt,'snapshot publishedAt'))>now)fail('future snapshot')
 const seen=new Set,articles=raw.articles.map(a=>{
  strict(a,['slug','category','authorLabel','cover','locales','publishedAt','updatedAt'],'article')
  const slug=safeSlug(a.slug,'slug');if(seen.has(slug))fail('duplicate slug');seen.add(slug)
  if(!newsCategories.includes(a.category))fail('category')
  strict(a.locales,languages,'locales');if(!a.locales.vi)fail('Vietnamese required')
  const locales={};for(const l of languages)if(a.locales[l]!=null)locales[l]=locale(a.locales[l],allowAsset)
  const authorLabel=a.authorLabel==null||a.authorLabel===''?'':txt(a.authorLabel,100,'author label');let cover=null;if(a.cover!=null){strict(a.cover,['url','assetId','alt'],'cover');cover={url:assetUrl(a.cover.url,allowAsset),assetId:assetId(a.cover.assetId),alt:localizedAlt(a.cover.alt,Object.keys(locales))}}
  const publishedAt=timestamp(a.publishedAt,'article publishedAt'),updatedAt=timestamp(a.updatedAt,'article updatedAt')
  if(Date.parse(publishedAt)>Date.parse(raw.publishedAt)||Date.parse(updatedAt)>Date.parse(raw.publishedAt)||Date.parse(updatedAt)<Date.parse(publishedAt)||Date.parse(publishedAt)>now)fail('publication date')
  return {slug,category:a.category,authorLabel,cover,locales,publishedAt,updatedAt}
 })
 articles.sort((a,b)=>b.publishedAt.localeCompare(a.publishedAt))
 return {schemaVersion:1,version:raw.version,publishedAt:raw.publishedAt,articles}
}
const pathOf=a=>'/tin-tuc/'+a.slug
const localeMeta={vi:{i:0,html:'vi',og:'vi_VN',date:'vi-VN'},en:{i:1,html:'en',og:'en_US',date:'en-US'},zh:{i:2,html:'zh-Hans',og:'zh_CN',date:'zh-CN'}}
const dateText=(s,l='vi')=>new Intl.DateTimeFormat(localeMeta[l].date,{dateStyle:'long',timeZone:'Asia/Ho_Chi_Minh'}).format(new Date(s))
const langPath=(p,l)=>p+(l==='vi'?'':'?lang='+l)
function sourceText(value){const m=value.match(/^(.+?) \u2014 (https:\/\/[^\s]+)$/u);if(!m)return esc(value);try{const u=new URL(m[2]);if(u.protocol!=='https:'||u.username||u.password)return esc(value);return '<a class="newsSource" href="'+esc(m[2])+'" target="_blank" rel="noopener noreferrer">'+esc(m[1])+' ↗</a>'}catch{return esc(value)}}
const visibleLink=(href,text)=>'<a href="'+esc(href)+'">'+esc(text)+'</a>'
function img(cover,loading='lazy'){
 return cover?'<img src="'+esc(cover.url)+'" alt="'+esc(cover.alt.vi)+'" loading="'+loading+'" decoding="async">':'<div class="newsBrandTile" aria-label="Sala Lan Anh"><span>SA<span>·</span>LA</span><small>LAN ANH</small></div>'
}
function articleSummary(a){return {slug:a.slug,category:a.category,section:sectionFor(a),authorLabel:a.authorLabel,cover:a.cover,publishedAt:a.publishedAt,locales:Object.fromEntries(Object.entries(a.locales).map(([l,v])=>[l,{title:v.title,description:v.description,shareTitle:v.shareTitle,shareDescription:v.shareDescription}]))}}
function shareMarkup(a,l,detail=false){const i=localeMeta[l].i,d=a.locales[l]||a.locales.vi,permalink=origin+langPath(pathOf(a),a.locales[l]?l:'vi'),email='mailto:?subject='+encodeURIComponent(d.shareTitle||d.title)+'&body='+encodeURIComponent((d.shareDescription||d.description)+'\n\n'+permalink)
 const icon=(href,key,label,path)=>'<a class="newsShareIconButton" href="'+esc(href)+'" data-share-action="'+key+'" aria-label="'+esc(label)+'" title="'+esc(label)+'"'+(key==='facebook'?' target="_blank" rel="noopener noreferrer"':'')+'><svg viewBox="0 0 24 24" aria-hidden="true">'+path+'</svg></a>'
 const facebook=icon('https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(permalink),'facebook',translations.shareFacebook[i],'<path fill="currentColor" d="M14.2 21v-8h2.7l.4-3.1h-3.1V8c0-.9.3-1.5 1.6-1.5h1.7V3.7a22 22 0 0 0-2.5-.2C12.5 3.5 11 5 11 7.7v2.2H8.3V13H11v8z"/>')
 const mail=icon(email,'email',translations.shareEmail[i],'<rect x="3" y="5" width="18" height="14" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" stroke-width="1.8"/>')
 const chain=icon(permalink,'copy',translations.copy[i],'<path d="m10 13 4-4m-5 7-2 2a3.5 3.5 0 0 1-5-5l4-4a3.5 3.5 0 0 1 5 0m2-1 2-2a3.5 3.5 0 0 1 5 5l-4 4a3.5 3.5 0 0 1-5 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>')
 return '<div class="newsShare'+(detail?' newsShareDetail':'')+'" data-share-slug="'+esc(a.slug)+'" role="group" aria-label="'+esc(translations.share[i]+': '+d.title)+'"><div class="newsShareIcons">'+(detail?facebook+mail:'')+chain+'</div><noscript><label class="newsManualLabel">'+esc(translations.shareManual[i])+'<input class="newsShareManual" type="text" readonly value="'+esc(permalink)+'"></label></noscript></div>'
}
function card(a,l='vi',variant='normal'){
 const i=localeMeta[l].i,d=a.locales[l]||a.locales.vi,cover=a.cover?{...a.cover,alt:{vi:a.cover.alt[l]||a.cover.alt.vi}}:null,href=langPath(pathOf(a),l)
 return '<article class="newsCard '+esc('journal-'+variant)+'" data-category="'+esc(a.category)+'" data-section="'+esc(sectionFor(a))+'" data-slug="'+esc(a.slug)+'"><a href="'+esc(href)+'" class="newsCardMedia">'+img(cover,variant==='lead'?'eager':'lazy')+'</a><div><small class="newsMeta">'+esc(sections[sectionFor(a)][i])+'</small><h2>'+visibleLink(href,d.title)+'</h2>'+(variant==='brief'?'':'<p>'+esc(d.description)+'</p>')+'<small class="journalByline">'+esc(a.authorLabel||'Sala Journal')+' · <time datetime="'+esc(a.publishedAt)+'">'+esc(dateText(a.publishedAt,l))+'</time></small>'+shareMarkup(a,l)+'</div></article>'
}
function journalQuote(settings,articles,l){if(!settings||settings.enabled!==true||settings.schemaVersion!==1||!settings.text||typeof settings.text[l]!=='string'||!settings.text[l].trim()||settings.text[l].length>380||typeof settings.attribution!=='string'||settings.attribution.length>100)return '';const i=localeMeta[l].i,a=articles.find(x=>x.slug===settings.articleSlug);return '<figure class="journalQuote"><span class="journalQuoteMark" aria-hidden="true">“</span><div><blockquote>'+esc(settings.text[l])+'</blockquote><figcaption><span>'+esc(settings.attribution)+'</span>'+(a?visibleLink(langPath(pathOf(a),l),translations.details[i]+' ›'):'')+'</figcaption></div></figure>'}
function journalDate(l){return new Intl.DateTimeFormat(localeMeta[l].date,{weekday:'long',day:'numeric',month:'numeric',year:'numeric',timeZone:'Asia/Ho_Chi_Minh'}).format(new Date())}
function websiteHomeLink(l){return '<a class="journalWebsiteHome" href="'+esc(langPath('/',l))+'"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 10.5 12 3l9 7.5M5.5 9v11h13V9M9.5 20v-6h5v6"/></svg>'+esc(translations.websiteHome[localeMeta[l].i])+'</a>'}
function journalHeader(l,articles,active='home',includeSearch=false,article=null){const i=localeMeta[l].i,sectionUrl=k=>k==='home'?langPath('/tin-tuc',l):'/tin-tuc?'+(l==='vi'?'':'lang='+l+'&')+'section='+k
 const titleTag=article?'span':'h1',title='<a class="journalWordmark" href="'+esc(langPath('/tin-tuc',l))+'" aria-label="Sala Journal"><'+titleTag+' class="journalWordmarkTitle">Sala <em>Journal</em></'+titleTag+'><small>'+esc(translations.tagline[i])+'</small></a>'
 const langs='<div class="journalLang">'+languages.map(k=>'<a href="'+esc(langPath(article?pathOf(article):'/tin-tuc',k))+'"'+(l===k?' aria-current="true"':'')+'>'+({vi:'VI',en:'EN',zh:'中文'}[k])+'</a>').join('')+'</div>'
 const mast='<header class="journalMasthead"><div class="journalTopline"><div class="journalBrandDate">'+websiteHomeLink(l)+'<time class="journalDate">'+esc(journalDate(l))+'</time></div>'+title+'<div class="journalTopRight">'+(includeSearch?'<div class="journalSearch"><a href="'+esc(langPath('/tin-tuc',l))+'#journal-search">'+esc(translations.search[i])+'</a></div>':'')+langs+'</div></div></header>'
 const nav='<nav class="journalNav" aria-label="'+esc(translations.sections[i])+'">'+['home',...Object.keys(sections).filter(k=>articles.some(x=>sectionFor(x)===k)),'all'].map(k=>'<a href="'+esc(sectionUrl(k))+'"'+(k===active?' aria-current="page"':'')+'>'+esc(k==='home'?translations.home[i]:k==='all'?translations.allStories[i]:sections[k][i])+'</a>').join('')+'</nav>'
 return mast+nav}
function journalHome(articles,l,settings){const i=localeMeta[l].i,leaders=editorialOrder(articles,settings),used=new Set(leaders.map(a=>a.slug));if(!leaders.length)return ''
 const stack=leaders.slice(2).map(a=>card(a,l,'brief')).join('')
 const hero='<section class="journalFeatured" aria-label="'+esc(translations.featured[i])+'">'+card(leaders[0],l,'lead')+(leaders[1]?card(leaders[1],l,'secondary'):'')+(stack?'<div class="journalStack">'+stack+'</div>':'')+'</section>'
 const lanes=Object.keys(sections).map(k=>{const all=articles.filter(a=>sectionFor(a)===k);if(!all.length)return '';const others=all.filter(a=>!used.has(a.slug));const shown=(others.length?others:all.slice(0,1)).slice(0,3);return '<section class="journalLane" id="journal-'+k+'"><div class="journalLaneHead"><h2>'+esc(sections[k][i])+'</h2><a href="'+esc('/tin-tuc?'+(l==='vi'?'':'lang='+l+'&')+'section='+k)+'">'+esc(translations.more[i])+' →</a></div><div class="journalLaneGrid">'+shown.map(a=>card(a,l,'lane')).join('')+'</div></section>'}).join('')
 return hero+journalQuote(settings,articles,l)+lanes
}
function bodyBlocks(blocks){return blocks.map(b=>{
 if(b.type==='heading')return '<h2>'+esc(b.text)+'</h2>'
 if(b.type==='paragraph')return '<p>'+b.text.split(/\r?\n/).map(sourceText).join('<br>')+'</p>'
 if(b.type==='quote')return '<blockquote>'+esc(b.text)+'</blockquote>'
 if(b.type==='list'){let tag=b.ordered?'ol':'ul';return '<'+tag+'>'+b.items.map(x=>'<li>'+sourceText(x)+'</li>').join('')+'</'+tag+'>'}
 return '<figure><img loading="lazy" decoding="async" src="'+esc(b.url)+'" alt="'+esc(b.alt)+'">'+(b.caption?'<figcaption>'+esc(b.caption)+'</figcaption>':'')+'</figure>'
}).join('')}
function head({title,description,canonical,shareTitle=title,shareDescription=description,image='/sala5.jpg',imageAlt='Sala Lan Anh',imageDimensions=null,imageMime=null,article,empty=false,previewOnly=false,lang='vi',alternates=[]}){
 const absolute=origin+image
 return '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title>'+
 '<meta name="description" content="'+esc(description)+'"><link rel="canonical" href="'+esc(canonical)+'">'+(empty||previewOnly?'<meta name="robots" content="noindex,follow">':'')+
 alternates.map(([l,url])=>'<link rel="alternate" hreflang="'+esc(localeMeta[l].html)+'" href="'+esc(url)+'">').join('')+'<meta property="og:type" content="'+(article?'article':'website')+'"><meta property="og:title" content="'+esc(shareTitle)+'"><meta property="og:description" content="'+esc(shareDescription)+'"><meta property="og:url" content="'+esc(canonical)+'"><meta property="og:site_name" content="'+esc(brand)+'"><meta property="og:locale" content="'+esc(localeMeta[lang].og)+'"><meta property="og:image" content="'+esc(absolute)+'"><meta property="og:image:alt" content="'+esc(imageAlt)+'">'+(imageMime?'<meta property="og:image:type" content="'+esc(imageMime)+'">':'')+(imageDimensions?'<meta property="og:image:width" content="'+esc(imageDimensions[0])+'"><meta property="og:image:height" content="'+esc(imageDimensions[1])+'">':'')+'<meta name="twitter:card" content="'+(image==='/sala5.jpg'?'summary':'summary_large_image')+'"><meta name="twitter:title" content="'+esc(shareTitle)+'"><meta name="twitter:description" content="'+esc(shareDescription)+'"><meta name="twitter:image" content="'+esc(absolute)+'"><meta name="twitter:image:alt" content="'+esc(imageAlt)+'">'+
 (article?'<meta property="article:published_time" content="'+esc(article.publishedAt)+'"><meta property="article:modified_time" content="'+esc(article.updatedAt)+'">':'')+
 '<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="96x96" href="/favicon.png"><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"><link rel="alternate" type="application/rss+xml" title="Sala Lan Anh News" href="/tin-tuc/feed.xml"><link rel="stylesheet" href="/fonts/fonts.css"><link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/news.css">'
}
function shell(meta,body,data,structured){
 return '<!doctype html><html lang="'+localeMeta[meta.lang??'vi'].html+'"><head>'+head(meta)+(structured?'<script type="application/ld+json">'+json(structured)+'</script>':'')+'</head><body id="top" data-page="tin-tuc"><main class="newsShell"><div id="explore" hidden></div>'+(meta.previewOnly?'<p class="newsTestBanner" role="note">TEST — Bản xem thử nội dung giả lập, không phải tin thật / Synthetic preview only</p>':'')+'<div id="newsContent">'+body+'</div></main><script id="newsData" type="application/json">'+json(data)+'</script><script src="/components/shared.js"></script><script src="/components/header.js"></script><script src="/components/footer.js"></script><script src="/components/dialog.js"></script><script src="/components/contact.js"></script><script src="/news.js"></script></body></html>'
}
export function renderNewsListing(snapshot,{previewOnly=false,lang='vi',section='home',settings=null}={}){
 const a=snapshot.articles,l=localeMeta[lang]?lang:'vi',i=localeMeta[l].i,active=['home','all',...Object.keys(sections)].includes(section)?section:'home'
 const title=translations.listingShareTitle[i],description=translations.listingShareDescription[i],canonical=origin+langPath('/tin-tuc',l)
 const mast=journalHeader(l,a,active,true)
 const rows=active==='all'?a:a.filter(x=>sectionFor(x)===active)
 const body=mast+(a.length?(active==='home'?journalHome(a,l,settings):'<section class="newsListing"><h2>'+esc(active==='all'?translations.allStories[i]:sections[active][i])+'</h2><div class="newsCards">'+rows.map(x=>card(x,l)).join('')+'</div></section>'):'<section class="newsListing"><div class="newsEmpty"><span class="newsEyebrow">SALA LAN ANH</span><h2>'+esc(translations.empty[i])+'</h2><p>'+esc(translations.emptyText[i])+'</p>'+visibleLink('/khach-san','Khám phá khách sạn →')+'</div></section>')
 const alternates=languages.map(k=>[k,origin+langPath('/tin-tuc',k)])
 return shell({title,description,canonical,image:'/media/news-photo-stay.jpg',imageAlt:translations.listingImageAlt[i],imageDimensions:[1280,854],imageMime:'image/jpeg',empty:!a.length,previewOnly,lang:l,alternates},body,{kind:'listing',translations,labels,sections,active,featured:editorialOrder(a,settings).map(x=>x.slug),publishedAt:snapshot.publishedAt,settings:settings&&settings.schemaVersion===1?settings:null,articles:a.map(articleSummary)},null)
}
export function renderNewsArticle(snapshot,slug,{previewOnly=false,lang='vi'}={}){
 const a=snapshot.articles.find(x=>x.slug===slug);if(!a)return null
 const l=localeMeta[lang]&&a.locales[lang]?lang:'vi',i=localeMeta[l].i,d=a.locales[l],canonical=origin+langPath(pathOf(a),l),title=d.title+' | Sala Lan Anh'
 const related=snapshot.articles.filter(x=>x.slug!==slug&&x.category===a.category).slice(0,3),cover=a.cover?{...a.cover,alt:{vi:a.cover.alt[l]||a.cover.alt.vi}}:null
 const credit=cover?.assetId.startsWith('magazine-ai-')?'<figcaption>'+esc(translations.illustration[i])+'</figcaption>':(cover?.assetId.startsWith('magazine-photo-')||cover?.assetId.startsWith('news-')&&cover.assetId!=='news-brand-cover')?'<figcaption>'+esc(cover.alt.vi)+'</figcaption>':''
 const body=journalHeader(l,snapshot.articles,'',false,a)+'<article class="newsArticle"><div class="newsBreadcrumb">'+visibleLink(langPath('/tin-tuc',l),translations.back[i])+'</div><div class="newsArticleHead"><small class="newsMeta">'+esc(labels[a.category][i])+'</small><h1>'+esc(d.title)+'</h1><p class="newsDek">'+esc(d.description)+'</p><div class="newsBylineRow"><p class="newsByline">'+esc(a.authorLabel||'Sala Lan Anh')+' · <time datetime="'+esc(a.publishedAt)+'">'+esc(dateText(a.publishedAt,l))+'</time></p>'+shareMarkup(a,l,true)+'</div></div>'+(cover?'<figure class="newsArticleCover">'+img(cover,'eager')+credit+'</figure>':'')+'<div class="newsProse">'+bodyBlocks(d.blocks)+'</div><div class="journalEndNav">'+visibleLink(langPath('/tin-tuc',l),translations.back[i])+websiteHomeLink(l)+'</div></article>'+(related.length?'<section class="newsListing"><h2>'+translations.related[i]+'</h2><div class="newsCards">'+related.map(x=>card(x,l)).join('')+'</div></section>':'')
 const structured={'@context':'https://schema.org','@type':'Article',headline:d.title,description:d.description,datePublished:a.publishedAt,dateModified:a.updatedAt,mainEntityOfPage:canonical,inLanguage:localeMeta[l].html,...(!a.authorLabel?{author:{'@type':'Organization',name:brand,url:origin}}:{}),publisher:{'@type':'Organization',name:brand,logo:{'@type':'ImageObject',url:origin+'/sala5.jpg'}},...(a.cover?{image:[origin+a.cover.url]}:{})}
 const alternates=Object.keys(a.locales).length>1?Object.keys(a.locales).map(k=>[k,origin+langPath(pathOf(a),k)]):[]
 return shell({title,description:d.description,canonical,shareTitle:d.shareTitle,shareDescription:d.shareDescription,image:cover?.url||'/sala5.jpg',imageAlt:cover?.alt.vi||'Sala Lan Anh',article:a,previewOnly,lang:l,alternates},body,{kind:'article',translations,labels,sections,article:a,sectionsAvailable:Object.keys(sections).filter(k=>snapshot.articles.some(x=>sectionFor(x)===k)),related:related.map(articleSummary)},structured)
}
export function newsUrls(snapshot){return snapshot.articles.length?[origin+'/tin-tuc',...snapshot.articles.map(a=>origin+pathOf(a))]:[]}
export function newsRss(snapshot){return '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Sala Lan Anh News</title><link>'+origin+'/tin-tuc</link><description>'+esc(translations.listingDescription[0])+'</description>'+snapshot.articles.map(a=>'<item><title>'+esc(a.locales.vi.title)+'</title><link>'+origin+pathOf(a)+'</link><guid isPermaLink="true">'+origin+pathOf(a)+'</guid><description>'+esc(a.locales.vi.description)+'</description><pubDate>'+new Date(a.publishedAt).toUTCString()+'</pubDate></item>').join('')+'</channel></rss>'}
