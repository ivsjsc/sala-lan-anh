import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {validateNewsSnapshot,renderNewsListing,renderNewsArticle,newsUrls,newsRss} from '../news/render.mjs'
import {buildNews} from '../news/build.mjs'
import {handleNewsRoute} from './news-runtime.mjs'
const stamp='2026-12-30T10:00:00Z'
const locale=(title='TEST – Bài viết giả lập')=>({title,description:'TEST — Nội dung giả lập kiểm thử, không phải tin thực tế.',shareTitle:'TEST — Chia sẻ bài viết',shareDescription:'TEST — Mô tả chia sẻ duy nhất.',blocks:[{type:'paragraph',text:'TEST — Nội dung giả lập.'},{type:'heading',text:'TEST — Tiêu đề phụ'},{type:'list',ordered:false,items:['TEST A','TEST B']},{type:'quote',text:'TEST — trích dẫn minh họa.'}]})
const article=(slug='test-bai-viet',category='sala')=>({slug,category,authorLabel:'TEST — Tòa soạn giả lập',cover:{assetId:'test-asset',url:'https://salalananh.com/media/catalog-hotel-12-exterior.webp',alt:{vi:'TEST ảnh tham chiếu'}},locales:{vi:locale()},publishedAt:stamp,updatedAt:stamp})
const fixture=()=>({schemaVersion:1,version:1,publishedAt:stamp,articles:[article(),{...article('test-bai-viet-hai','business'),cover:null}]})
const empty={schemaVersion:1,version:0,publishedAt:null,articles:[]}
test('public build matches approved snapshot only; empty snapshot never creates a fabricated article',()=>{
 const raw=JSON.parse(fs.readFileSync('news/published.json','utf8')),s=validateNewsSnapshot(raw)
 const listing=fs.readFileSync('public-site/tin-tuc.html','utf8');assert.equal(listing,renderNewsListing(s));assert.equal(fs.readFileSync('public-site/tin-tuc/feed.xml','utf8'),newsRss(s));
 assert.deepEqual(fs.readdirSync('public-site/tin-tuc').filter(f=>f.endsWith('.html')).sort(),s.articles.map(a=>a.slug+'.html').sort());
 if(!s.articles.length){assert(listing.includes('Tin tức mới đang được chuẩn bị')&&listing.includes('noindex,follow'));assert(!/<item>/.test(newsRss(s)));assert(!newsUrls(s).length)}
 else for(const a of s.articles)assert.equal(fs.readFileSync('public-site/tin-tuc/'+a.slug+'.html','utf8'),renderNewsArticle(s,a.slug));
})

test('approved public snapshot gives server HTML, per article share card, canonical, dates and Article JSON-LD',()=>{
 const s=validateNewsSnapshot(fixture()),html=renderNewsArticle(s,'test-bai-viet');assert(html.includes('<h1>TEST – Bài viết giả lập</h1>'));assert(html.includes('property="og:title" content="TEST — Chia sẻ bài viết"'));assert(html.includes('property="og:image" content="https://salalananh.com/media/catalog-hotel-12-exterior.webp"'));assert(html.includes('name="twitter:description" content="TEST — Mô tả chia sẻ duy nhất."'));assert(html.includes('href="https://salalananh.com/tin-tuc/test-bai-viet"'));const ld=JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);assert.equal(ld['@type'],'Article');assert.equal(ld.datePublished,stamp);assert.equal(ld.headline,'TEST – Bài viết giả lập');assert.equal(ld.publisher.name,'Sala Lan Anh Hotel & Villas');assert(!('author' in ld));assert.equal(ld.image[0],'https://salalananh.com/media/catalog-hotel-12-exterior.webp');assert(!html.includes('noindex,follow'));assert(renderNewsListing(s).includes('/tin-tuc/test-bai-viet-hai'));assert.equal(renderNewsArticle(s,'not-found'),null)
})
test('optional missing translations correctly retain Vietnamese, no false hreflang; no-cover share uses brand logo',()=>{
 const s=validateNewsSnapshot(fixture()),html=renderNewsArticle(s,'test-bai-viet-hai');assert(html.includes('name="twitter:card" content="summary"'));assert(html.includes('property="og:image" content="https://salalananh.com/sala5.jpg"'));assert(!html.includes('hreflang'));assert(!JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]).image)
})
test('escape all dynamic HTML and JSON script content, reject hostile URLs and unsupported raw HTML',()=>{
 const raw=fixture(),x='</script><img src=x onerror=alert(1)>&"';raw.articles[0].locales.vi.title=x;raw.articles[0].locales.vi.blocks[0].text=x;raw.articles[0].locales.vi.shareTitle=x
 const html=renderNewsArticle(validateNewsSnapshot(raw),'test-bai-viet');assert(!html.includes(x));assert(html.includes('&lt;/script&gt;'));assert(html.includes('\\u003c/script'));const json=JSON.parse(html.match(/<script id="newsData" type="application\/json">([^<]+)<\/script>/)[1]);assert.equal(json.article.locales.vi.title,x)
 for(const url of ['javascript:alert(1)','//evil.test/x.jpg','https://salalananh.com.evil.test/media/a.webp','https://salalananh.com/media/a.webp?token=secret','/media/../x.webp','https://salalananh.com/media/s.svg']){const v=fixture();v.articles[0].cover.url=url;assert.throws(()=>validateNewsSnapshot(v))}
 const v=fixture();v.articles[0].locales.vi.blocks=[{type:'html',text:x}];assert.throws(()=>validateNewsSnapshot(v))
})
test('reject drafts, private fields, duplicate slugs, scheduled future posts and traversal, missing locale/asset',()=>{
 for(const change of [
  r=>r.articles[0].status='draft',r=>r.articles[0].editorEmail='private@example.test',r=>r.articles[0].slug='../secret',
  r=>r.articles[1].slug=r.articles[0].slug,r=>r.articles[0].publishedAt='2099-01-01T00:00:00Z',
  r=>delete r.articles[0].locales.vi,r=>r.articles[0].cover.alt={},r=>r.articles[0].locales.vi.blocks=[],r=>r.articles[0].category='invalid'
 ]){const r=fixture();change(r);assert.throws(()=>validateNewsSnapshot(r))}
 assert.throws(()=>validateNewsSnapshot(fixture(),{allowAsset:()=>false}))
})
test('build nonempty snapshot yields direct static HTML, sitemap, RSS; preview-only excludes synthetic SEO',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sala-news-test-'));try{
  fs.mkdirSync(path.join(dir,'media'));fs.copyFileSync('media/catalog-hotel-12-exterior.webp',path.join(dir,'media/catalog-hotel-12-exterior.webp'));fs.writeFileSync(path.join(dir,'sitemap.xml'),'<urlset></urlset>')
  const s=buildNews(dir,fixture());assert(fs.existsSync(path.join(dir,'tin-tuc/test-bai-viet.html')));const xml=fs.readFileSync(path.join(dir,'sitemap.xml'),'utf8');for(const u of newsUrls(s))assert(xml.includes(u));assert(fs.readFileSync(path.join(dir,'tin-tuc/feed.xml'),'utf8').includes('<item>'));assert.equal(newsUrls(s).length,3)
  const preview=renderNewsArticle(s,'test-bai-viet',{previewOnly:true});assert(preview.includes('noindex,follow'))
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
})
test('reusable server route serves dynamic approved HTML GET/HEAD, RSS, 404, 405, 503 and no external routes',async()=>{
 const loader=async()=>fixture(),req=(p,method='GET')=>new Request('https://salalananh.com'+p,{method})
 const r=await handleNewsRoute(req('/tin-tuc/test-bai-viet?lang=en'),loader);assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');assert((await r.text()).includes('property="og:title" content="TEST — Chia sẻ bài viết"'));const h=await handleNewsRoute(req('/tin-tuc/test-bai-viet','HEAD'),loader);assert.equal(h.status,200);assert.equal(await h.text(),'')
 assert.equal((await handleNewsRoute(req('/tin-tuc/missing'),loader)).status,404);assert.equal((await handleNewsRoute(req('/tin-tuc','POST'),loader)).status,405);assert.equal((await handleNewsRoute(req('/tin-tuc'),async()=>{throw Error('offline')})).status,503);assert.equal((await handleNewsRoute(req('/tin-tuc'),async()=>({draft:1}))).status,503);assert.equal(await handleNewsRoute(req('/admin'),loader),null);assert.equal((await handleNewsRoute(req('/tin-tuc/feed.xml'),loader)).headers.get('content-type'),'application/rss+xml; charset=utf-8')
})

test('localized server share cards, stable editorial ordering, honest AI credit and safe linked sources',async()=>{
 const r=fixture(),article=r.articles[0];article.cover.assetId='magazine-ai-05';article.cover.alt.en='AI illustrative image';article.cover.alt.zh='AI 编辑插图';article.locales.en={...locale('English editorial story'),shareTitle:'English share title',shareDescription:'English share description',blocks:[{type:'heading',text:'A valid heading'},{type:'paragraph',text:'Editorial story'},{type:'list',ordered:false,items:['Official source — https://example.org/guide?x=1&y=2','Unsafe source — https://evil.example@other.test/path','Not a link — javascript:alert(1)']}]};article.locales.zh={...locale('中文文章'),shareTitle:'中文分享标题',shareDescription:'中文分享摘要'};
 const s=validateNewsSnapshot(r);for(const [l,t,loc,htmlLang] of [['en','English share title','en_US','en'],['zh','中文分享标题','zh_CN','zh-Hans']]){const resp=await handleNewsRoute(new Request('https://salalananh.com/tin-tuc/test-bai-viet?lang='+l),async()=>r);assert.equal(resp.status,200);const h=await resp.text();assert(h.includes('og:title" content="'+t+'"'));assert(h.includes('og:locale" content="'+loc+'"'));assert(h.includes('html lang="'+htmlLang+'"'));assert(h.includes('hreflang="en"'));assert(h.includes('/tin-tuc/test-bai-viet?lang='+l));assert(h.includes('<figcaption>'))}
 const h=renderNewsArticle(s,article.slug,{lang:'en'});assert(h.includes('href="https://example.org/guide?x=1&amp;y=2"'));assert(!h.includes('href="https://evil.example@other.test/path"'));assert(!h.includes('href="javascript:'));assert.equal(s.articles[0].slug,article.slug)
})

test('journal front page groups real published articles into editorial lanes and shows only safe configured quotation',async()=>{
 const f=fixture(),t=f.articles[0];t.slug='san-bay-long-thanh-cap-nhat-2027';t.category='travel';const q={schemaVersion:1,revision:1,enabled:true,text:{vi:'Đọc để hiểu hơn.',en:'Read to understand.',zh:'阅读以了解。'},attribution:'SaLa Journal',articleSlug:t.slug};
 const home=await handleNewsRoute(new Request('https://salalananh.com/tin-tuc?lang=en'),async()=>f,async()=>q);const h=await home.text();assert(h.includes('class="journalFeatured"'));assert(h.includes('class="journalQuote"'));assert(h.includes('Read to understand.'));assert(h.includes('Long Thanh in focus'));assert(h.includes('SaLa Journal'));assert(h.includes('journalBrandDate'));assert(h.includes('journalWordmarkTitle'));const sec=await (await handleNewsRoute(new Request('https://salalananh.com/tin-tuc?section=airport&lang=en'),async()=>f,async()=>q)).text();assert.equal((sec.match(/data-slug=/g)||[]).length,1);assert(!sec.includes('class="journalQuote"'));
 const bad={...q,text:{...q.text,en:'<script>alert(1)</script>'}};const escaped=await (await handleNewsRoute(new Request('https://salalananh.com/tin-tuc?lang=en'),async()=>f,async()=>bad)).text();assert(!escaped.includes('<script>alert(1)</script>'));const hidden=await (await handleNewsRoute(new Request('https://salalananh.com/tin-tuc'),async()=>f,async()=>({...q,enabled:false}))).text();assert(!hidden.includes('class="journalQuote"'));const fallback=await (await handleNewsRoute(new Request('https://salalananh.com/tin-tuc'),async()=>f,async()=>{throw Error('offline')})).text();assert(fallback.includes('journalFeatured')&&!fallback.includes('class="journalQuote"'));
})

test('journal share fallback is per-story, localized and canonical; SaLa feature pins only to upper-right brief',()=>{
 const f=fixture(),sala='sala-lan-anh-hanh-trinh-luu-tru-va-phat-trien'
 f.articles=[
 {...article('san-bay-long-thanh-cap-nhat-2027','travel')},
 {...article('dong-nai-cuoi-tuan-trai-nghiem','travel')},
 {...article('cam-nang-cat-tien','travel')},
 {...article('am-thuc-dong-nai','travel')},
 {...article(sala,'sala')}
 ];f.articles[0].locales.en=locale('Airport feature');f.articles[0].cover.alt.en='Airport illustration';
 const render=(x,settings)=>renderNewsListing(validateNewsSnapshot(x),{lang:'en',settings})
 const html=render(f),data=JSON.parse(html.match(/<script id="newsData" type="application\/json">([^<]+)<\/script>/)[1])
 assert.deepEqual(data.featured,['san-bay-long-thanh-cap-nhat-2027','dong-nai-cuoi-tuan-trai-nghiem',sala,'cam-nang-cat-tien'])
 assert(html.includes('class="newsCard journal-brief" data-category="sala" data-section="sala" data-slug="'+sala+'"'))
 assert.equal((html.match(/<article class="newsCard /g)||[]).length,(html.match(/<div class="newsShare" data-share-slug=/g)||[]).length)
 assert(html.includes('value="https://salalananh.com/tin-tuc/'+sala+'"'))
 assert(html.includes('value="https://salalananh.com/tin-tuc/san-bay-long-thanh-cap-nhat-2027?lang=en"'))
 assert(!html.includes('newsShareOptions'));assert(!html.includes('https://wa.me/?text='))
 const detail=renderNewsArticle(validateNewsSnapshot(f),f.articles[0].slug,{lang:'en'});assert(detail.includes('<div class="newsShare newsShareDetail"'));assert(detail.includes('mailto:?subject='));assert(!detail.includes('newsShareOptions'));assert(detail.includes('property="og:url" content="https://salalananh.com/tin-tuc/san-bay-long-thanh-cap-nhat-2027?lang=en"'))
 assert(!detail.includes('<script src="https://'));assert(detail.includes('https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent('https://salalananh.com/tin-tuc/san-bay-long-thanh-cap-nhat-2027?lang=en')));assert(!detail.includes('message='));assert(!detail.includes('quote='));assert(!detail.includes('utm_source'))
 f.articles.pop();const fallback=JSON.parse(render(f).match(/<script id="newsData" type="application\/json">([^<]+)<\/script>/)[1]);assert.deepEqual(fallback.featured,['san-bay-long-thanh-cap-nhat-2027','dong-nai-cuoi-tuan-trai-nghiem','cam-nang-cat-tien','am-thuc-dong-nai'])
 f.articles.push({...article(sala,'travel')});assert(!JSON.parse(render(f).match(/<script id="newsData" type="application\/json">([^<]+)<\/script>/)[1]).featured.includes(sala))
 f.articles.push({...article('another-sala-story','sala')});const override=JSON.parse(render(f,{schemaVersion:1,featuredBriefSlug:'another-sala-story'}).match(/<script id="newsData" type="application\/json">([^<]+)<\/script>/)[1]);assert.equal(override.featured[2],'another-sala-story')
})

test('journal homepage crawler metadata has distinct localized title, real wide authorized image and canonical root',async()=>{
 const raw=fixture(),expected=[['vi','SaLa Journal – Tin tức &amp; Cẩm nang Đồng Nai','vi_VN'],['en','SaLa Journal – Dong Nai news &amp; travel guides','en_US'],['zh','SaLa Journal – 同奈新闻与旅行指南','zh_CN']]
 for(const [l,title,loc] of expected){
  const canonical='https://salalananh.com/tin-tuc'+(l==='vi'?'':'?lang='+l)
  const res=await handleNewsRoute(new Request(canonical,{headers:{'user-agent':'facebookexternalhit/1.1'}}),async()=>raw);assert.equal(res.status,200);const h=await res.text()
  for(const [k,v] of [['type','website'],['title',title],['url',canonical],['locale',loc],['site_name','Sala Lan Anh Hotel &amp; Villas'],['image','https://salalananh.com/media/news-photo-stay.jpg'],['image:type','image/jpeg'],['image:width','1280'],['image:height','854']])assert(h.includes('property="og:'+k+'" content="'+v+'"'),k)
  assert(h.includes('property="og:description" content="'));assert(h.includes('property="og:image:alt" content="'));assert(h.includes('name="twitter:card" content="summary_large_image"'));assert(h.includes('name="twitter:image" content="https://salalananh.com/media/news-photo-stay.jpg"'));assert(h.includes('<link rel="canonical" href="'+canonical+'"'))
  assert(!h.includes('property="article:published_time"'));assert(!h.includes('property="og:title" content="TEST'))
 }
 const detail=renderNewsArticle(validateNewsSnapshot(raw),raw.articles[0].slug);assert(!detail.includes('property="og:image:width"'));assert(detail.includes('property="og:type" content="article"'))
})

test('site homepage and journal homepage remain distinct, localized native links without script',()=>{
 const raw=fixture();for(const l of ['en','zh']){raw.articles[0].locales[l]=locale('TEST '+l);raw.articles[0].cover.alt[l]='TEST '+l}
 const snapshot=validateNewsSnapshot(raw);
 for(const [lang,home,journal,label] of [['vi','/','/tin-tuc','Về website SaLa'],['en','/?lang=en','/tin-tuc?lang=en','SaLa website home'],['zh','/?lang=zh','/tin-tuc?lang=zh','返回 SaLa 官网']]){
  const listing=renderNewsListing(snapshot,{lang}),article=renderNewsArticle(snapshot,snapshot.articles[0].slug,{lang})
  for(const html of [listing,article]){
   assert(html.includes('class="journalWebsiteHome" href="'+home+'"'))
   assert(html.includes(label));assert(html.includes('class="journalWordmark" href="'+journal+'"'))
   assert(html.includes('aria-hidden="true" focusable="false"><path d="M3 10.5'))
   assert(!html.includes('javascript:history'))
  }
  assert.equal((listing.match(/class="journalWebsiteHome"/g)||[]).length,1)
  assert.equal((article.match(/class="journalWebsiteHome"/g)||[]).length,2)
  assert(article.includes('class="journalEndNav"'))
  assert(listing.includes(lang==='vi'?'Trang tạp chí':lang==='en'?'Journal home':'杂志首页'))
 }
})
