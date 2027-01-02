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
const sectionName=a=>t(...(news.sections?.[a.section]||news.labels[a.category]))
function newsCard(a,variant='normal'){
 const card=nEl('article',undefined,'newsCard journal-'+variant);card.dataset.category=a.category;card.dataset.section=a.section||a.category;card.dataset.slug=a.slug
 const data=newsLocal(a),link=nLink(newsPath(a),undefined,'newsCardMedia');link.append(newsMedia(a.cover,variant==='lead'?'eager':'lazy'));link.setAttribute('aria-label',data.title)
 const body=nEl('div'),meta=nEl('small',sectionName(a),'newsMeta'),time=nEl('time',newsDate(a.publishedAt));time.dateTime=a.publishedAt;const by=nEl('small',(a.authorLabel||'SaLa Journal')+' · ','journalByline');by.append(time)
 const heading=nEl('h2');heading.append(nLink(newsPath(a),data.title));body.append(meta,heading);if(variant!=='brief')body.append(nEl('p',data.description));body.append(by);card.append(link,body);return card
}
function newsCards(items){const e=nEl('div',undefined,'newsCards');for(const a of items)e.append(newsCard(a));return e}
function journalHead(active='home',sectionKeys=[],input=null,article=null){const mast=nEl('header',undefined,'journalMasthead'),top=nEl('div',undefined,'journalTopline');const left=nEl('div',undefined,'journalBrandDate');left.append(nLink(pageUrl('index'),'SaLa Lan Anh'),nEl('span',' | '),nEl('time',new Intl.DateTimeFormat(t('vi-VN','en-US','zh-CN'),{weekday:'long',day:'numeric',month:'numeric',year:'numeric',timeZone:'Asia/Ho_Chi_Minh'}).format(new Date())));const logo=nLink(pageUrl('tin-tuc'),undefined,'journalWordmark'),title=nEl(article?'span':'h1','SaLa ','journalWordmarkTitle');title.append(nEl('em','Journal'));logo.append(title,nEl('small',newsText('tagline')));const right=nEl('div',undefined,'journalTopRight'),search=nEl('div',undefined,'journalSearch');if(input){input.id='journal-search';search.append(input)}else search.append(nLink(pageUrl('tin-tuc')+'#journal-search',newsText('search')));const langs=nEl('div',undefined,'journalLang');for(const k of ['vi','en','zh']){const href=new URL(article?'/tin-tuc/'+article.slug:'/tin-tuc',location.origin);href.searchParams.set('lang',k);if(!article&&active!=='home')href.searchParams.set('section',active);const a=nLink(href.pathname+href.search,({vi:'VI',en:'EN',zh:'中文'})[k]);if(k===language)a.setAttribute('aria-current','true');langs.append(a)}right.append(search,langs);top.append(left,logo,right);mast.append(top);return mast}
function journalQuote(){const q=news.settings;if(!q||q.schemaVersion!==1||q.enabled!==true||typeof q.text?.[language]!=='string'||!q.text[language].trim()||q.text[language].length>380||typeof q.attribution!=='string'||q.attribution.length>100)return null;const f=nEl('figure',undefined,'journalQuote'),mark=nEl('span','“','journalQuoteMark');mark.setAttribute('aria-hidden','true');const content=nEl('div'),caption=nEl('figcaption');caption.append(nEl('span',q.attribution));const a=news.articles.find(x=>x.slug===q.articleSlug);if(a)caption.append(nLink(newsPath(a),newsText('details')+' ›'));content.append(nEl('blockquote',q.text[language]),caption);f.append(mark,content);return f}
let newsFilter=news.active||'home',newsQuery=''
function newsListing(){
 document.title=newsText('listingTitle')+' | Sala Lan Anh'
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
 head.append(meta,nEl('h1',data.title),nEl('p',data.description,'newsDek'),by)
 if(missing){const note=nEl('p',newsText('missing'),'newsLanguageNote');note.lang=t('vi','en','zh-Hans');head.append(note)}
 const share=nEl('div',undefined,'newsShare'),shareButton=nEl('button',newsText('copy'));shareButton.type='button';const status=nEl('span',undefined,'newsCopyStatus');status.setAttribute('role','status')
 const canonical=new URL('/tin-tuc/'+a.slug,location.origin);if(a.locales[language])canonical.searchParams.set('lang',language)
 shareButton.onclick=async()=>{try{await navigator.clipboard.writeText(canonical.href);status.textContent=newsText('copied')}catch{let inp=nEl('input');inp.readOnly=true;inp.value=canonical.href;inp.setAttribute('aria-label',newsText('copy'));share.append(inp);inp.focus();inp.select()}}
 share.append(shareButton,status);head.append(share);article.append(crumb,head)
 if(a.cover){const cover=nEl('figure',undefined,'newsArticleCover');cover.append(newsMedia(a.cover,'eager'));if(a.cover.assetId?.startsWith('magazine-ai-'))cover.append(nEl('figcaption',newsText('illustration')));else if(a.cover.assetId?.startsWith('magazine-photo-')||a.cover.assetId?.startsWith('news-')&&a.cover.assetId!=='news-brand-cover')cover.append(nEl('figcaption',a.cover.alt[language]||a.cover.alt.vi));article.append(cover)}
 const prose=nEl('div',undefined,'newsProse');appendBlocks(prose,data.blocks);article.append(prose)
 const mast=journalHead('home',news.sectionsAvailable||[],null,a),nav=nEl('nav',undefined,'journalNav');nav.setAttribute('aria-label',newsText('sections'));for(const k of ['home',...(news.sectionsAvailable||[]),'all']){const u=new URL(pageUrl('tin-tuc'),location.origin);if(k!=='home')u.searchParams.set('section',k);nav.append(nLink(u.pathname+u.search,k==='home'?newsText('home'):k==='all'?newsText('allStories'):t(...news.sections[k])))}$('#newsContent').replaceChildren(mast,nav,article)
 if(news.related.length){const other=nEl('section',undefined,'newsListing');other.append(nEl('h2',newsText('related')),newsCards(news.related));$('#newsContent').append(other)}
}
function render(){if(news.kind==='listing')newsListing();else newsArticle()}
renderSite()
