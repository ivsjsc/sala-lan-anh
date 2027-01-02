// Pure server-side renderer for an approved published projection. Never accept draft/editor records.
const origin='https://salalananh.com'
const brand='Sala Lan Anh Hotel & Villas'
export const newsCategories=Object.freeze(['sala','travel','business','hospitality'])
const languages=['vi','en','zh']
const labels={
 sala:['Tin SaLa','SaLa updates','SaLa 动态'],travel:['Cẩm nang du lịch','Travel guides','旅行指南'],
 business:['Công tác & doanh nghiệp','Business & work','商务与企业'],hospitality:['Khách sạn & nghỉ dưỡng','Hospitality','酒店与度假']
}
const translations={
 listingTitle:['Đồng Nai & những hành trình','Đồng Nai & the journeys beyond','同奈与旅途'],
 listingDescription:['Cẩm nang hữu ích về du lịch, cuộc sống, sân bay Long Thành, công tác và lưu trú: những thông tin thiết thực để mỗi chuyến đi tốt hơn.','An editorial guide to travel, local life, Long Thanh Airport, business and stays, with practical information for a better journey.','聚焦旅游、当地生活、隆城机场、商务出行与住宿的实用指南，让每一段旅程更加从容。'],
 eyebrow:['TẠP CHÍ SALA LAN ANH','THE SALA LAN ANH JOURNAL','SALA LAN ANH 品牌杂志'],
 empty:['Tin tức mới đang được chuẩn bị','New stories are in preparation','新文章正在准备中'],
 emptyText:['Chúng tôi sẽ đăng tải thông tin đã được kiểm duyệt tại đây. Trong lúc chờ, bạn có thể khám phá các cơ sở và dịch vụ SaLa.','Approved stories will appear here. Meanwhile, explore SaLa locations and services.','经审核的文章将在这里发布。您可以先探索 SaLa 的分店及服务。'],
 search:['Tìm bài viết','Search articles','搜索文章'],all:['Tất cả','All','全部'],
 noMatches:['Không có bài viết phù hợp','No matching articles','没有匹配的文章'],
 read:['Đọc bài viết','Read story','阅读文章'], latest:['Mới nhất','Latest stories','最新文章'],
 back:['← Tất cả tin tức','← All news','← 全部新闻'],related:['Xem thêm','More stories','更多文章'],
 missing:['Bài viết hiện chưa có bản dịch. Đang hiển thị tiếng Việt.','No translation is available yet. Showing the Vietnamese original.','暂未提供此语言的译文，目前显示越南语原文。'],
 copy:['Sao chép liên kết','Copy link','复制链接'],copied:['Đã sao chép','Copied','已复制'],share:['Chia sẻ','Share','分享'],
 noImage:['Sala Lan Anh','Sala Lan Anh','Sala Lan Anh'],illustration:['Ảnh bìa minh họa bằng AI, không phải ảnh chụp địa điểm được nêu.','AI-generated editorial illustration, not a photograph of the named location.','AI 生成的编辑插图，并非文中地点的实景照片。']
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
function articleSummary(a){return {slug:a.slug,category:a.category,cover:a.cover,publishedAt:a.publishedAt,locales:Object.fromEntries(Object.entries(a.locales).map(([l,v])=>[l,{title:v.title,description:v.description}]))}}
function card(a){return '<article class="newsCard" data-category="'+esc(a.category)+'"><a href="'+esc(pathOf(a))+'" class="newsCardMedia">'+img(a.cover)+'</a><div><small class="newsMeta">'+esc(labels[a.category][0])+' · <time datetime="'+esc(a.publishedAt)+'">'+esc(dateText(a.publishedAt))+'</time></small><h2>'+visibleLink(pathOf(a),a.locales.vi.title)+'</h2><p>'+esc(a.locales.vi.description)+'</p>'+visibleLink(pathOf(a),translations.read[0]+' →')+'</div></article>'}
function bodyBlocks(blocks){return blocks.map(b=>{
 if(b.type==='heading')return '<h2>'+esc(b.text)+'</h2>'
 if(b.type==='paragraph')return '<p>'+esc(b.text)+'</p>'
 if(b.type==='quote')return '<blockquote>'+esc(b.text)+'</blockquote>'
 if(b.type==='list'){let tag=b.ordered?'ol':'ul';return '<'+tag+'>'+b.items.map(x=>'<li>'+sourceText(x)+'</li>').join('')+'</'+tag+'>'}
 return '<figure><img loading="lazy" decoding="async" src="'+esc(b.url)+'" alt="'+esc(b.alt)+'">'+(b.caption?'<figcaption>'+esc(b.caption)+'</figcaption>':'')+'</figure>'
}).join('')}
function head({title,description,canonical,shareTitle=title,shareDescription=description,image='/sala5.jpg',imageAlt='Sala Lan Anh',article,empty=false,previewOnly=false,lang='vi',alternates=[]}){
 const absolute=origin+image
 return '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title>'+
 '<meta name="description" content="'+esc(description)+'"><link rel="canonical" href="'+esc(canonical)+'">'+(empty||previewOnly?'<meta name="robots" content="noindex,follow">':'')+
 alternates.map(([l,url])=>'<link rel="alternate" hreflang="'+esc(localeMeta[l].html)+'" href="'+esc(url)+'">').join('')+'<meta property="og:type" content="'+(article?'article':'website')+'"><meta property="og:title" content="'+esc(shareTitle)+'"><meta property="og:description" content="'+esc(shareDescription)+'"><meta property="og:url" content="'+esc(canonical)+'"><meta property="og:site_name" content="'+esc(brand)+'"><meta property="og:locale" content="'+esc(localeMeta[lang].og)+'"><meta property="og:image" content="'+esc(absolute)+'"><meta property="og:image:alt" content="'+esc(imageAlt)+'"><meta name="twitter:card" content="'+(image==='/sala5.jpg'?'summary':'summary_large_image')+'"><meta name="twitter:title" content="'+esc(shareTitle)+'"><meta name="twitter:description" content="'+esc(shareDescription)+'"><meta name="twitter:image" content="'+esc(absolute)+'"><meta name="twitter:image:alt" content="'+esc(imageAlt)+'">'+
 (article?'<meta property="article:published_time" content="'+esc(article.publishedAt)+'"><meta property="article:modified_time" content="'+esc(article.updatedAt)+'">':'')+
 '<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="96x96" href="/favicon.png"><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"><link rel="alternate" type="application/rss+xml" title="Sala Lan Anh News" href="/tin-tuc/feed.xml"><link rel="stylesheet" href="/fonts/fonts.css"><link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/news.css">'
}
function shell(meta,body,data,structured){
 return '<!doctype html><html lang="'+localeMeta[meta.lang??'vi'].html+'"><head>'+head(meta)+(structured?'<script type="application/ld+json">'+json(structured)+'</script>':'')+'</head><body id="top" data-page="tin-tuc"><main class="newsShell"><div id="explore" hidden></div>'+(meta.previewOnly?'<p class="newsTestBanner" role="note">TEST — Bản xem thử nội dung giả lập, không phải tin thật / Synthetic preview only</p>':'')+'<div id="newsContent">'+body+'</div></main><script id="newsData" type="application/json">'+json(data)+'</script><script src="/components/shared.js"></script><script src="/components/header.js"></script><script src="/components/footer.js"></script><script src="/components/dialog.js"></script><script src="/components/contact.js"></script><script src="/news.js"></script></body></html>'
}
export function renderNewsListing(snapshot,{previewOnly=false}={}){
 const a=snapshot.articles
 const title=translations.listingTitle[0]+' | Sala Lan Anh',description=translations.listingDescription[0],canonical=origin+'/tin-tuc'
 const body='<section class="newsMasthead"><span class="newsEyebrow">'+translations.eyebrow[0]+'</span><h1>'+translations.listingTitle[0]+'</h1><p>'+translations.listingDescription[0]+'</p></section><section class="newsListing" aria-label="Tin tức">'+
 (a.length?'<h2>'+translations.latest[0]+'</h2><div class="newsCards">'+a.map(card).join('')+'</div>':'<div class="newsEmpty"><span class="newsEyebrow">SALA LAN ANH</span><h2>'+translations.empty[0]+'</h2><p>'+translations.emptyText[0]+'</p>'+visibleLink('/khach-san','Khám phá khách sạn →')+'</div>')+'</section>'
 return shell({title,description,canonical,empty:!a.length,previewOnly},body,{kind:'listing',translations,labels,articles:a.map(articleSummary)},null)
}
export function renderNewsArticle(snapshot,slug,{previewOnly=false,lang='vi'}={}){
 const a=snapshot.articles.find(x=>x.slug===slug);if(!a)return null
 const l=localeMeta[lang]&&a.locales[lang]?lang:'vi',i=localeMeta[l].i,d=a.locales[l],canonical=origin+langPath(pathOf(a),l),title=d.title+' | Sala Lan Anh'
 const related=snapshot.articles.filter(x=>x.slug!==slug&&x.category===a.category).slice(0,3),cover=a.cover?{...a.cover,alt:{vi:a.cover.alt[l]||a.cover.alt.vi}}:null
 const credit=cover?.assetId.startsWith('magazine-ai-')?'<figcaption>'+esc(translations.illustration[i])+'</figcaption>':cover?.assetId.startsWith('magazine-photo-')?'<figcaption>'+esc(cover.alt.vi)+'</figcaption>':''
 const body='<article class="newsArticle"><div class="newsBreadcrumb">'+visibleLink(langPath('/tin-tuc',l),translations.back[i])+'</div><div class="newsArticleHead"><small class="newsMeta">'+esc(labels[a.category][i])+'</small><h1>'+esc(d.title)+'</h1><p class="newsDek">'+esc(d.description)+'</p><p class="newsByline">'+esc(a.authorLabel||'Sala Lan Anh')+' · <time datetime="'+esc(a.publishedAt)+'">'+esc(dateText(a.publishedAt,l))+'</time></p></div>'+(cover?'<figure class="newsArticleCover">'+img(cover,'eager')+credit+'</figure>':'')+'<div class="newsProse">'+bodyBlocks(d.blocks)+'</div></article>'+(related.length?'<section class="newsListing"><h2>'+translations.related[i]+'</h2><div class="newsCards">'+related.map(card).join('')+'</div></section>':'')
 const structured={'@context':'https://schema.org','@type':'Article',headline:d.title,description:d.description,datePublished:a.publishedAt,dateModified:a.updatedAt,mainEntityOfPage:canonical,inLanguage:localeMeta[l].html,...(!a.authorLabel?{author:{'@type':'Organization',name:brand,url:origin}}:{}),publisher:{'@type':'Organization',name:brand,logo:{'@type':'ImageObject',url:origin+'/sala5.jpg'}},...(a.cover?{image:[origin+a.cover.url]}:{})}
 const alternates=Object.keys(a.locales).length>1?Object.keys(a.locales).map(k=>[k,origin+langPath(pathOf(a),k)]):[]
 return shell({title,description:d.description,canonical,shareTitle:d.shareTitle,shareDescription:d.shareDescription,image:cover?.url||'/sala5.jpg',imageAlt:cover?.alt.vi||'Sala Lan Anh',article:a,previewOnly,lang:l,alternates},body,{kind:'article',translations,labels,article:a,related:related.map(articleSummary)},structured)
}
export function newsUrls(snapshot){return snapshot.articles.length?[origin+'/tin-tuc',...snapshot.articles.map(a=>origin+pathOf(a))]:[]}
export function newsRss(snapshot){return '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Sala Lan Anh News</title><link>'+origin+'/tin-tuc</link><description>'+esc(translations.listingDescription[0])+'</description>'+snapshot.articles.map(a=>'<item><title>'+esc(a.locales.vi.title)+'</title><link>'+origin+pathOf(a)+'</link><guid isPermaLink="true">'+origin+pathOf(a)+'</guid><description>'+esc(a.locales.vi.description)+'</description><pubDate>'+new Date(a.publishedAt).toUTCString()+'</pubDate></item>').join('')+'</channel></rss>'}
