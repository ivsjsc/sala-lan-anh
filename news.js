// UI only: HTTP HTML already contains the canonical article and social metadata.
const news=JSON.parse($('#newsData').textContent)
const newsText=k=>t(...news.translations[k])
const nEl=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
const nLink=(href,text,cls)=>{const e=nEl('a',text,cls);e.href=href;return e}
const newsDate=stamp=>new Intl.DateTimeFormat(t('vi-VN','en-US','zh-CN'),{dateStyle:'long',timeZone:'Asia/Ho_Chi_Minh'}).format(new Date(stamp))
const newsLocal=a=>a.locales[language]||a.locales.vi
const newsPath=a=>pageUrl('tin-tuc/'+a.slug)
function newsMedia(cover,loading='lazy'){
 if(!cover){const e=nEl('div',undefined,'newsBrandTile');e.setAttribute('aria-label','Sala Lan Anh');e.append(nEl('span','SA·LA'),nEl('small','LAN ANH'));return e}
 const e=nEl('img');e.src=cover.url;e.alt=cover.alt[language]||cover.alt.vi;e.loading=loading;e.decoding='async';return e
}
function newsCard(a){
 const card=nEl('article',undefined,'newsCard');card.dataset.category=a.category
 const data=newsLocal(a),link=nLink(newsPath(a),undefined,'newsCardMedia');link.append(newsMedia(a.cover));link.setAttribute('aria-label',data.title)
 const body=nEl('div'),meta=nEl('small',t(...news.labels[a.category])+' · ','newsMeta'),time=nEl('time',newsDate(a.publishedAt));time.dateTime=a.publishedAt;meta.append(time)
 const heading=nEl('h2');heading.append(nLink(newsPath(a),data.title))
 body.append(meta,heading,nEl('p',data.description),nLink(newsPath(a),newsText('read')+' →','newsRead'))
 card.append(link,body);return card
}
function newsCards(items){const e=nEl('div',undefined,'newsCards');for(const a of items)e.append(newsCard(a));return e}
let newsFilter='all',newsQuery=''
function newsListing(){
 document.title=newsText('listingTitle')+' | Sala Lan Anh'
 const mast=nEl('section',undefined,'newsMasthead');mast.append(nEl('span',newsText('eyebrow'),'newsEyebrow'),nEl('h1',newsText('listingTitle')),nEl('p',newsText('listingDescription')))
 const section=nEl('section',undefined,'newsListing');section.setAttribute('aria-label',newsText('listingTitle'))
 if(!news.articles.length){
  const empty=nEl('div',undefined,'newsEmpty');empty.append(nEl('span','SALA LAN ANH','newsEyebrow'),nEl('h2',newsText('empty')),nEl('p',newsText('emptyText')),nLink(pageUrl('khach-san'),t('Khám phá khách sạn','Explore hotels','探索酒店')+' →','newsRead'))
  section.append(empty);$('#newsContent').replaceChildren(mast,section);return
 }
 const toolbar=nEl('div',undefined,'newsToolbar'),categories=nEl('div',undefined,'newsCategories');categories.setAttribute('role','group');categories.setAttribute('aria-label',t('Chuyên mục','Categories','类别'))
 const keys=['all',...Object.keys(news.labels).filter(k=>news.articles.some(a=>a.category===k))];if(!keys.includes(newsFilter))newsFilter='all'
 const input=nEl('input');input.type='search';input.className='newsSearch';input.placeholder=newsText('search');input.setAttribute('aria-label',newsText('search'));input.value=newsQuery
 for(const key of keys){const btn=nEl('button',key==='all'?newsText('all'):t(...news.labels[key]));btn.type='button';btn.dataset.category=key;btn.setAttribute('aria-pressed',String(key===newsFilter));btn.onclick=()=>{newsFilter=key;update()};categories.append(btn)}
 toolbar.append(categories,input)
 const status=nEl('p',undefined,'newsResultStatus');status.setAttribute('role','status');const result=nEl('div')
 const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll('đ','d')
 const update=()=>{for(const b of categories.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.category===newsFilter));const q=normalize(newsQuery.trim());const rows=news.articles.filter(a=>(newsFilter==='all'||a.category===newsFilter)&&normalize(newsLocal(a).title+' '+newsLocal(a).description).includes(q));status.textContent=rows.length?rows.length+' '+t('bài viết','articles','篇文章'):newsText('noMatches');result.replaceChildren(newsCards(rows))}
 input.oninput=()=>{newsQuery=input.value;update()};section.append(toolbar,status,result);$('#newsContent').replaceChildren(mast,section);update()
}
function newsSource(value){const m=value.match(/^(.+?) \u2014 (https:\/\/[^\s]+)$/u);if(!m)return document.createTextNode(value);try{const u=new URL(m[2]);if(u.protocol!=='https:'||u.username||u.password)return document.createTextNode(value);const a=nLink(m[2],m[1]+' ↗','newsSource');a.target='_blank';a.rel='noopener noreferrer';return a}catch{return document.createTextNode(value)}}
function appendBlocks(parent,blocks){
 for(const b of blocks){
  if(['heading','paragraph','quote'].includes(b.type))parent.append(nEl(({heading:'h2',paragraph:'p',quote:'blockquote'})[b.type],b.text))
  else if(b.type==='list'){const list=nEl(b.ordered?'ol':'ul');for(const item of b.items){const li=nEl('li');li.append(newsSource(item));list.append(li)}parent.append(list)}
  else if(b.type==='image'){const f=nEl('figure'),im=nEl('img');im.src=b.url;im.alt=b.alt;im.loading='lazy';im.decoding='async';f.append(im);if(b.caption)f.append(nEl('figcaption',b.caption));parent.append(f)}
 }
}
function newsArticle(){
 const a=news.article,data=newsLocal(a),missing=!a.locales[language];document.title=data.title+' | Sala Lan Anh'
 const article=nEl('article',undefined,'newsArticle');article.lang=missing?'vi':t('vi','en','zh-Hans')
 const crumb=nEl('div',undefined,'newsBreadcrumb');crumb.append(nLink(pageUrl('tin-tuc'),newsText('back')))
 const head=nEl('div',undefined,'newsArticleHead'),meta=nEl('small',t(...news.labels[a.category]),'newsMeta'),by=nEl('p',(a.authorLabel||'Sala Lan Anh')+' · ','newsByline'),time=nEl('time',newsDate(a.publishedAt));time.dateTime=a.publishedAt;by.append(time)
 head.append(meta,nEl('h1',data.title),nEl('p',data.description,'newsDek'),by)
 if(missing){const note=nEl('p',newsText('missing'),'newsLanguageNote');note.lang=t('vi','en','zh-Hans');head.append(note)}
 const share=nEl('div',undefined,'newsShare'),shareButton=nEl('button',newsText('copy'));shareButton.type='button';const status=nEl('span',undefined,'newsCopyStatus');status.setAttribute('role','status')
 const canonical=new URL('/tin-tuc/'+a.slug,location.origin);if(a.locales[language])canonical.searchParams.set('lang',language)
 shareButton.onclick=async()=>{try{await navigator.clipboard.writeText(canonical.href);status.textContent=newsText('copied')}catch{let inp=nEl('input');inp.readOnly=true;inp.value=canonical.href;inp.setAttribute('aria-label',newsText('copy'));share.append(inp);inp.focus();inp.select()}}
 share.append(shareButton,status);head.append(share);article.append(crumb,head)
 if(a.cover){const cover=nEl('figure',undefined,'newsArticleCover');cover.append(newsMedia(a.cover,'eager'));if(a.cover.assetId?.startsWith('magazine-ai-'))cover.append(nEl('figcaption',newsText('illustration')));else if(a.cover.assetId?.startsWith('magazine-photo-'))cover.append(nEl('figcaption',a.cover.alt[language]||a.cover.alt.vi));article.append(cover)}
 const prose=nEl('div',undefined,'newsProse');appendBlocks(prose,data.blocks);article.append(prose)
 $('#newsContent').replaceChildren(article)
 if(news.related.length){const other=nEl('section',undefined,'newsListing');other.append(nEl('h2',newsText('related')),newsCards(news.related));$('#newsContent').append(other)}
}
function render(){if(news.kind==='listing')newsListing();else newsArticle()}
renderSite()
