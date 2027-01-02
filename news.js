// UI only: HTTP HTML already contains the canonical article and social metadata.
// Normalize renderer-owned UI labels while an older SSR worker may still supply
// the former spelling. Published article content remains editorial data;
// do not rewrite article slugs, URLs, author labels or stored text here.
const newsEnvelope=JSON.parse($('#newsData').textContent)
const displayBrandLabels=rows=>Object.fromEntries(Object.entries(rows||{}).map(([k,v])=>[k,Array.isArray(v)?v.map(x=>typeof x==='string'?x.replace(/SaLa/g,'Sala'):x):v]))
const news={...newsEnvelope,translations:displayBrandLabels(newsEnvelope.translations),labels:displayBrandLabels(newsEnvelope.labels),sections:displayBrandLabels(newsEnvelope.sections)}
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
const sectionName=a=>t(...(news.sections?.[a.section]||news.labels[a.category]))
// A canonical, language-aware permalink only: never forward current query parameters, tracking or credentials.
function newsPermalink(a){const u=new URL('/tin-tuc/'+a.slug,'https://salalananh.com');if(language!=='vi'&&a.locales[language])u.searchParams.set('lang',language);return u.href}
const shareIconPaths={
 facebook:'<path fill="currentColor" d="M14.2 21v-8h2.7l.4-3.1h-3.1V8c0-.9.3-1.5 1.6-1.5h1.7V3.7a22 22 0 0 0-2.5-.2C12.5 3.5 11 5 11 7.7v2.2H8.3V13H11v8z"/>',
 email:'<rect x="3" y="5" width="18" height="14" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
 copy:'<path d="m10 13 4-4m-5 7-2 2a3.5 3.5 0 0 1-5-5l4-4a3.5 3.5 0 0 1 5 0m2-1 2-2a3.5 3.5 0 0 1 5 5l-4 4a3.5 3.5 0 0 1-5 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
 native:'<path d="M12 15V3m-5 5 5-5 5 5M5 12v8h14v-8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>'
}
function newsShareControl(a,detail=false){
 const data=newsLocal(a),permalink=newsPermalink(a),shareData={title:data.shareTitle||data.title,text:data.shareDescription||data.description,url:permalink}
 const group=nEl('div',undefined,'newsShare'+(detail?' newsShareDetail':''));group.dataset.shareSlug=a.slug;group.setAttribute('role','group');group.setAttribute('aria-label',newsText('share')+': '+data.title)
 const icons=nEl('div',undefined,'newsShareIcons'),status=nEl('p',undefined,'newsCopyStatus');status.setAttribute('role','status');status.setAttribute('aria-live','polite')
 const icon=(control,key,label)=>{const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.innerHTML=shareIconPaths[key];control.className='newsShareIconButton';control.setAttribute('aria-label',label);control.title=label;control.dataset.shareAction=key;control.append(svg);return control}
 let manual=null,timer=null,suggestion=null
 function clearStatus(){clearTimeout(timer);status.replaceChildren();if(manual){manual.remove();manual=null}}
 function showStatus(message,retain=false){clearTimeout(timer);status.textContent=message;if(!retain)timer=setTimeout(()=>{status.textContent=''},4000)}
 function showManual(){if(!manual){manual=nEl('input',undefined,'newsShareManual');manual.type='text';manual.readOnly=true;manual.value=permalink;manual.setAttribute('aria-label',newsText('copy'));group.append(manual)}manual.focus();manual.select()}
 const copy=async()=>{clearStatus();try{if(!navigator.clipboard?.writeText)throw Error('clipboard unavailable');await navigator.clipboard.writeText(permalink);showStatus(newsText('copied'))}catch{showStatus(newsText('shareManual'),true);showManual()}}
 function showSuggestion(){
  if(suggestion)return
  suggestion=nEl('div',undefined,'newsShareSuggestion');const label=nEl('label',newsText('shareSuggestion')),field=nEl('textarea');field.rows=2;field.value=shareData.title+(shareData.text?'\n'+shareData.text:'');field.setAttribute('aria-label',newsText('shareSuggestion'));label.append(field)
  const actions=nEl('div',undefined,'newsSuggestionActions'),copyBtn=nEl('button',newsText('shareCopySuggestion')),close=nEl('button','×');copyBtn.type=close.type='button';close.setAttribute('aria-label',newsText('shareCloseSuggestion'));close.title=newsText('shareCloseSuggestion')
  const note=nEl('p',undefined,'newsSuggestionNote');note.setAttribute('role','status');note.setAttribute('aria-live','polite')
  copyBtn.onclick=async()=>{try{if(!navigator.clipboard?.writeText)throw Error('clipboard unavailable');await navigator.clipboard.writeText(field.value);note.textContent=newsText('shareCopiedSuggestion')}catch{note.textContent=newsText('shareManualSuggestion');field.focus();field.select()}}
  close.onclick=()=>{suggestion.remove();suggestion=null;icons.querySelector('[data-share-action=facebook]')?.focus()}
  actions.append(copyBtn,close);suggestion.append(label,actions,note);group.append(suggestion)
 }
 const btn=(key,label,action)=>{const b=nEl('button');b.type='button';b.onclick=action;return icon(b,key,label)}
 if(detail){const fb=nLink('https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(permalink));fb.target='_blank';fb.rel='noopener noreferrer';fb.addEventListener('click',()=>{clearStatus();showSuggestion()});icons.append(icon(fb,'facebook',newsText('shareFacebook')));const mail=nLink('mailto:?subject='+encodeURIComponent(shareData.title)+'&body='+encodeURIComponent(shareData.text+'\n\n'+permalink));icons.append(icon(mail,'email',newsText('shareEmail')))}
 else {let native=false;try{native=typeof navigator.share==='function'&&(!navigator.canShare||navigator.canShare(shareData))}catch{};if(native)icons.append(btn('native',newsText('shareDevice'),async()=>{clearStatus();try{await navigator.share(shareData)}catch(e){if(e?.name!=='AbortError')showStatus(newsText('shareFallback'))}}))}
 icons.append(btn('copy',newsText('copy'),()=>copy()));group.append(icons,status);return group
}
function newsCard(a,variant='normal'){
 const card=nEl('article',undefined,'newsCard journal-'+variant);card.dataset.category=a.category;card.dataset.section=a.section||a.category;card.dataset.slug=a.slug
 const data=newsLocal(a),link=nLink(newsPath(a),undefined,'newsCardMedia');link.append(newsMedia(a.cover,variant==='lead'?'eager':'lazy'));link.setAttribute('aria-label',data.title)
 const body=nEl('div'),meta=nEl('small',sectionName(a),'newsMeta'),time=nEl('time',newsDate(a.publishedAt));time.dateTime=a.publishedAt;const by=nEl('small',(a.authorLabel||'Sala Journal')+' · ','journalByline');by.append(time)
 const heading=nEl('h2');heading.append(nLink(newsPath(a),data.title));body.append(meta,heading);if(variant!=='brief')body.append(nEl('p',data.description));body.append(by,newsShareControl(a));card.append(link,body);return card
}
function newsCards(items){const e=nEl('div',undefined,'newsCards');for(const a of items)e.append(newsCard(a));return e}
function websiteHomeLink(){const a=nLink(pageUrl('index'),undefined,'journalWebsiteHome'),svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),path=document.createElementNS('http://www.w3.org/2000/svg','path');for(const [k,v] of Object.entries({viewBox:'0 0 24 24',width:'18',height:'18',fill:'none',stroke:'currentColor','stroke-width':'1.8','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false'}))svg.setAttribute(k,v);path.setAttribute('d','M3 10.5 12 3l9 7.5M5.5 9v11h13V9M9.5 20v-6h5v6');svg.append(path);a.append(svg,document.createTextNode(news.translations.websiteHome?t(...news.translations.websiteHome):t('Về website Sala','Sala website home','返回 Sala 官网')));return a}
function journalHead(active='home',sectionKeys=[],input=null,article=null){const mast=nEl('header',undefined,'journalMasthead'),top=nEl('div',undefined,'journalTopline');const left=nEl('div',undefined,'journalBrandDate');left.append(websiteHomeLink(),nEl('time',new Intl.DateTimeFormat(t('vi-VN','en-US','zh-CN'),{weekday:'long',day:'numeric',month:'numeric',year:'numeric',timeZone:'Asia/Ho_Chi_Minh'}).format(new Date()),'journalDate'));const logo=nLink(pageUrl('tin-tuc'),undefined,'journalWordmark'),title=nEl(article?'span':'h1','Sala ','journalWordmarkTitle');title.append(nEl('em','Journal'));logo.append(title,nEl('small',newsText('tagline')));const right=nEl('div',undefined,'journalTopRight'),search=nEl('div',undefined,'journalSearch');if(input){input.id='journal-search';search.append(input)}else search.append(nLink(pageUrl('tin-tuc')+'#journal-search',newsText('search')));const langs=nEl('div',undefined,'journalLang');for(const k of ['vi','en','zh']){const href=new URL(article?'/tin-tuc/'+article.slug:'/tin-tuc',location.origin);href.searchParams.set('lang',k);if(!article&&active!=='home')href.searchParams.set('section',active);const a=nLink(href.pathname+href.search,({vi:'VI',en:'EN',zh:'中文'})[k]);if(k===language)a.setAttribute('aria-current','true');langs.append(a)}right.append(search,langs);top.append(left,logo,right);mast.append(top);return mast}
function journalQuote(){const q=news.settings;if(!q||q.schemaVersion!==1||q.enabled!==true||typeof q.text?.[language]!=='string'||!q.text[language].trim()||q.text[language].length>380||typeof q.attribution!=='string'||q.attribution.length>100)return null;const f=nEl('figure',undefined,'journalQuote'),mark=nEl('span','“','journalQuoteMark');mark.setAttribute('aria-hidden','true');const content=nEl('div'),caption=nEl('figcaption');caption.append(nEl('span',q.attribution));const a=news.articles.find(x=>x.slug===q.articleSlug);if(a)caption.append(nLink(newsPath(a),newsText('details')+' ›'));content.append(nEl('blockquote',q.text[language]),caption);f.append(mark,content);return f}
let newsFilter=news.active||'home',newsQuery=''
function newsListing(){
 document.title=newsText('listingShareTitle')
 let mast=journalHead(newsFilter)
 const section=nEl('section',undefined,'newsListing');section.setAttribute('aria-label',newsText('listingTitle'))
 if(!news.articles.length){const empty=nEl('div',undefined,'newsEmpty');empty.append(nEl('span','SALA LAN ANH','newsEyebrow'),nEl('h2',newsText('empty')),nEl('p',newsText('emptyText')),nLink(pageUrl('khach-san'),t('Khám phá khách sạn','Explore hotels','探索酒店')+' →','newsRead'));section.append(empty);$('#newsContent').replaceChildren(mast,section);return}
 const categories=nEl('nav',undefined,'journalNav newsCategories');categories.setAttribute('aria-label',newsText('sections'));const keys=['home',...Object.keys(news.sections).filter(k=>news.articles.some(a=>a.section===k)),'all'];if(!keys.includes(newsFilter))newsFilter='home'
 const label=k=>k==='home'?newsText('home'):k==='all'?newsText('allStories'):t(...news.sections[k]);const sectionUrl=k=>{let u=new URL(pageUrl('tin-tuc'),location.origin);if(k!=='home')u.searchParams.set('section',k);return u.pathname+u.search}
 const input=nEl('input');input.type='search';input.className='newsSearch';input.placeholder=newsText('search');input.setAttribute('aria-label',newsText('search'));input.value=newsQuery;mast=journalHead(newsFilter,keys,input)
 const status=nEl('p',undefined,'newsResultStatus journalStatus');status.setAttribute('role','status');const result=nEl('div',undefined,'journalResults');
 function select(k,scroll=false){newsFilter=k;newsQuery='';input.value='';try{history.replaceState(null,'',sectionUrl(k))}catch{};update();if(scroll)categories.scrollIntoView({block:'start',behavior:'smooth'})}
 for(const k of keys){const btn=nLink(sectionUrl(k),label(k));btn.dataset.category=k;btn.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();select(k)});categories.append(btn)}
 const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll('đ','d')
 const home=()=>{const root=nEl('div',undefined,'journalHome'),leaders=(news.featured||[]).map(slug=>news.articles.find(a=>a.slug===slug)).filter(Boolean);if(!leaders.length)leaders.push(...news.articles.slice(0,4));const featured=nEl('section',undefined,'journalFeatured');featured.setAttribute('aria-label',newsText('featured'));featured.append(newsCard(leaders[0],'lead'));if(leaders[1])featured.append(newsCard(leaders[1],'secondary'));if(leaders.length>2){const stack=nEl('div',undefined,'journalStack');leaders.slice(2).forEach(a=>stack.append(newsCard(a,'brief')));featured.append(stack)}root.append(featured);const quote=journalQuote();if(quote)root.append(quote);const used=new Set(leaders.map(a=>a.slug));for(const k of Object.keys(news.sections)){const all=news.articles.filter(a=>a.section===k);if(!all.length)continue;const others=all.filter(a=>!used.has(a.slug)),shown=(others.length?others:all.slice(0,1)).slice(0,3),lane=nEl('section',undefined,'journalLane'),hd=nEl('div',undefined,'journalLaneHead'),more=nLink(sectionUrl(k),newsText('more')+' →');lane.id='journal-'+k;more.onclick=e=>{e.preventDefault();select(k,true)};hd.append(nEl('h2',label(k)),more);const grid=nEl('div',undefined,'journalLaneGrid');shown.forEach(a=>grid.append(newsCard(a,'lane')));lane.append(hd,grid);root.append(lane)}return root}
 function update(){for(const b of categories.querySelectorAll('a')){if(b.dataset.category===newsFilter)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}const q=normalize(newsQuery.trim());if(newsFilter==='home'&&!q){status.textContent='';result.replaceChildren(home());return}const rows=news.articles.filter(a=>(newsFilter==='home'||newsFilter==='all'||a.section===newsFilter)&&normalize(newsLocal(a).title+' '+newsLocal(a).description+' '+(a.authorLabel||'')).includes(q));status.textContent=rows.length?rows.length+' '+t('bài viết','articles','篇文章'):newsText('noMatches');result.replaceChildren(nEl('h2',q?newsText('search'):label(newsFilter),'journalListTitle'),newsCards(rows))}
 input.oninput=()=>{newsQuery=input.value;if(newsQuery.trim())newsFilter='all';update()};section.append(status,result);$('#newsContent').replaceChildren(mast,categories,section);update()
}
function newsSource(value){const m=value.match(/^(.+?) \u2014 (https:\/\/[^\s]+)$/u);if(!m)return document.createTextNode(value);try{const u=new URL(m[2]);if(u.protocol!=='https:'||u.username||u.password)return document.createTextNode(value);const a=nLink(m[2],m[1]+' ↗','newsSource');a.target='_blank';a.rel='noopener noreferrer';return a}catch{return document.createTextNode(value)}}
function appendBlocks(parent,blocks){
 for(const b of blocks){
  if(b.type==='paragraph'){const p=nEl('p');b.text.split(/\r?\n/).forEach((line,i)=>{if(i)p.append(nEl('br'));p.append(newsSource(line))});parent.append(p)}else if(['heading','quote'].includes(b.type))parent.append(nEl(b.type==='heading'?'h2':'blockquote',b.text))
  else if(b.type==='list'){const list=nEl(b.ordered?'ol':'ul');for(const item of b.items){const li=nEl('li');li.append(newsSource(item));list.append(li)}parent.append(list)}
  else if(b.type==='image'){const f=nEl('figure'),im=nEl('img');im.src=b.url;im.alt=b.alt;im.loading='lazy';im.decoding='async';f.append(im);if(b.caption)f.append(nEl('figcaption',b.caption));parent.append(f)}
 }
}
function newsArticle(){
 const a=news.article,data=newsLocal(a),missing=!a.locales[language];document.title=data.title+' | Sala Lan Anh'
 const article=nEl('article',undefined,'newsArticle');article.lang=missing?'vi':t('vi','en','zh-Hans')
 const crumb=nEl('div',undefined,'newsBreadcrumb');crumb.append(nLink(pageUrl('tin-tuc'),newsText('back')))
 const head=nEl('div',undefined,'newsArticleHead'),meta=nEl('small',t(...news.labels[a.category]),'newsMeta'),by=nEl('p',(a.authorLabel||'Sala Lan Anh')+' · ','newsByline'),time=nEl('time',newsDate(a.publishedAt));time.dateTime=a.publishedAt;by.append(time)
 const byline=nEl('div',undefined,'newsBylineRow');byline.append(by,newsShareControl(a,true));head.append(meta,nEl('h1',data.title),nEl('p',data.description,'newsDek'),byline)
 if(missing){const note=nEl('p',newsText('missing'),'newsLanguageNote');note.lang=t('vi','en','zh-Hans');head.append(note)}
 article.append(crumb,head)
 if(a.cover){const cover=nEl('figure',undefined,'newsArticleCover');cover.append(newsMedia(a.cover,'eager'));if(a.cover.assetId?.startsWith('magazine-ai-'))cover.append(nEl('figcaption',newsText('illustration')));else if(a.cover.assetId?.startsWith('magazine-photo-')||a.cover.assetId?.startsWith('news-')&&a.cover.assetId!=='news-brand-cover')cover.append(nEl('figcaption',a.cover.alt[language]||a.cover.alt.vi));article.append(cover)}
 const prose=nEl('div',undefined,'newsProse');appendBlocks(prose,data.blocks);article.append(prose);const endNav=nEl('div',undefined,'journalEndNav');endNav.append(nLink(pageUrl('tin-tuc'),newsText('back')),websiteHomeLink());article.append(endNav)
 const mast=journalHead('home',news.sectionsAvailable||[],null,a),nav=nEl('nav',undefined,'journalNav');nav.setAttribute('aria-label',newsText('sections'));for(const k of ['home',...(news.sectionsAvailable||[]),'all']){const u=new URL(pageUrl('tin-tuc'),location.origin);if(k!=='home')u.searchParams.set('section',k);nav.append(nLink(u.pathname+u.search,k==='home'?newsText('home'):k==='all'?newsText('allStories'):t(...news.sections[k])))}$('#newsContent').replaceChildren(mast,nav,article)
 if(news.related.length){const other=nEl('section',undefined,'newsListing');other.append(nEl('h2',newsText('related')),newsCards(news.related));$('#newsContent').append(other)}
}
function render(){if(news.kind==='listing')newsListing();else newsArticle()}
renderSite()
