const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),bin=p=>fs.readFileSync(path.join(root,p));
const files=fs.readdirSync(root).filter(f=>f.endsWith('.html')&&f!=='ho-so-nhuong-quyen.html').sort();
const canonical=f=>'https://salalananh.com'+(f==='index.html'?'/':'/'+f.slice(0,-5));
const expected=files.map(canonical).sort();
const newsSnapshot=JSON.parse(read('news/published.json'));
if(newsSnapshot.articles.length)expected.push('https://salalananh.com/tin-tuc',...newsSnapshot.articles.map(a=>'https://salalananh.com/tin-tuc/'+a.slug));
expected.sort();
const titles=new Set,descriptions=new Set;
for(const file of files)test('clean canonical, metadata, icons and readable default HTML: '+file,()=>{
 const html=read('public-site/'+file);assert.equal(html,read(file));const head=html.match(/<head>([\s\S]+?)<\/head>/i)?.[1];assert(head);const body=html.split('</head>')[1];assert(body);
 const title=head.match(/<title>(.*?)<\/title>/s)?.[1],description=head.match(/<meta name="description" content="([^"]+)"/i)?.[1];assert(title&&title.length>=16);assert(description&&description.length>=70);assert(!titles.has(title));titles.add(title);assert(!descriptions.has(description));descriptions.add(description);
 assert.deepEqual([...head.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(m=>m[1]),[canonical(file)]);assert(head.includes(`property="og:url" content="${canonical(file)}"`));assert(head.includes(`property="og:title" content="${title}"`));assert(head.includes(`property="og:description" content="${description}"`));assert(head.includes('property="og:site_name" content="Sala Lan Anh Hotel &amp; Villas"'));assert(!/hreflang|name="robots"[^>]+noindex/.test(head));
 const ogImage=head.match(/property="og:image" content="https:\/\/salalananh\.com\/([^"]+)"/)?.[1];assert(ogImage&&fs.existsSync(path.join(root,'public-site',ogImage)));assert(head.includes('href="/favicon.ico" sizes="any"')&&head.includes('sizes="96x96" href="/favicon.png"')&&head.includes('sizes="180x180" href="/apple-touch-icon.png"'));
 const staticMain=body.match(/<main[\s\S]*?<\/main>/)?.[0];assert(staticMain&&/<h1>[^<]+<\/h1>/.test(staticMain)&&/<p[^>]*>[^<]+<\/p>/.test(staticMain));assert(!/class="seoFallback"[^>]*(?:hidden|display:none)/.test(staticMain));assert(staticMain.includes('href="/khach-san"')||staticMain.includes('href="/corporate-stays"'));
 for(const m of staticMain.matchAll(/href="(\/[a-z-]+)"/g))assert(expected.includes('https://salalananh.com'+m[1]),m[1]);
});
test('sitemap, robots, preview noindex, absolute canonical routes only',()=>{const sitemap=read('public-site/sitemap.xml');assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]).sort(),expected);assert.equal(expected.length,17+(newsSnapshot.articles.length?1+newsSnapshot.articles.length:0));assert(expected.every(u=>!/\.html|\?|\.com\.vn|pages\.dev/.test(u)));const robots=read('public-site/robots.txt');assert.match(robots,/User-agent: \*\nAllow: \/\n/);assert.match(robots,/Sitemap: https:\/\/salalananh\.com\/sitemap\.xml/);assert(!robots.includes('Disallow: /'));assert(read('public-site/_headers').includes('X-Robots-Tag: noindex'));});
test('existing official brand Organization and WebSite structured data only',()=>{const json=JSON.parse(read('public-site/index.html').match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);assert.equal(json['@context'],'https://schema.org');const [web,org]=json['@graph'];assert.equal(web['@type'],'WebSite');assert.equal(web.url,'https://salalananh.com/');assert.equal(org['@type'],'Organization');assert.equal(org.name,'Sala Lan Anh Hotel & Villas');assert.equal(org.logo.url,'https://salalananh.com/sala5.jpg');assert.equal(org.telephone,'+84898682868');assert.equal(org.email,'info@salalananh.com');assert.deepEqual(org.sameAs,['https://www.facebook.com/salalananh/','https://linkedin.com/company/salalananh','https://zalo.me/1886389659070157583']);assert.deepEqual(web.publisher,{'@id':org['@id']});assert(!/starRating|aggregateRating|priceRange|offers|geo|availability/.test(JSON.stringify(json)));});
test('standard square favicon images and ICO directory, all copied unchanged',()=>{for(const [f,w] of [['favicon.png',96],['apple-touch-icon.png',180]]){const b=bin('public-site/'+f);assert.equal(b.subarray(1,4).toString(),'PNG');assert.equal(b.readUInt32BE(16),w);assert.equal(b.readUInt32BE(20),w);assert(b.equals(bin(f)));}const ico=bin('public-site/favicon.ico');assert.equal(ico.readUInt16LE(2),1);assert.equal(ico.readUInt16LE(4),4);assert.deepEqual(Array.from({length:4},(_,i)=>[ico[6+16*i],ico[7+16*i]]),[[16,16],[32,32],[48,48],[64,64]]);assert(ico.equals(bin('favicon.ico')));});
test('client UI keeps canonical static and old-domain URLs only marked historical',()=>{const shared=read('components/shared.js');assert(!/canonical\.href\s*=|url\.search=language/.test(shared));assert(shared.includes("if(language!=='vi')query.set('lang',language)"));assert(shared.includes("key==='index'?'/':'/'+key"));assert(read('explore.js').includes('nofollow noopener noreferrer')&&!read('explore.js').includes('originSite+page'));assert(read('solution.js').includes("hub.includes('?')?'&':'?'"));});
// Public content SEO gate: one real topic and its equivalent visible Vietnamese fallback per actual non-home page.
const decodeHtml=s=>s.replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&#x27;',"'").replaceAll('&lt;','<').replaceAll('&gt;','>');
const intentFiles=files.filter(f=>f!=='index.html');
for(const file of intentFiles)test('localized search intent, actual fallback and internal links: '+file,()=>{
 const html=read('public-site/'+file);const m=html.match(/<script id="pageIntentData" type="application\/json">([^<]+)<\/script>/);assert(m);const topic=JSON.parse(m[1]);assert.equal(topic.paragraphs.length,2);assert(topic.links.length>=2);for(const a of [topic.title,topic.description,topic.heading,...topic.paragraphs,...topic.links.map(x=>x.label),...topic.sources.map(x=>x.label)])assert(a.length===3&&a.every(s=>typeof s==='string'&&s.trim().length>0));assert(topic.title.every(s=>s.includes('Sala Lan Anh')));
 assert.equal(decodeHtml(html.match(/<title>(.*?)<\/title>/s)[1]),topic.title[0]);assert.equal(decodeHtml(html.match(/<meta name="description" content="([^"]+)"/)[1]),topic.description[0]);const fallback=html.match(/<section class="seoIntentFallback">([\s\S]+?)<\/section>/)?.[1];assert(fallback);assert.equal(decodeHtml(fallback.match(/<h2>(.*?)<\/h2>/)[1]),topic.heading[0]);for(const p of topic.paragraphs)assert(decodeHtml(fallback).includes(p[0]));for(const x of topic.links){assert(expected.includes('https://salalananh.com/'+x.key));assert(fallback.includes('href="/'+x.key+'"'));}for(const x of topic.sources){const u=new URL(x.url);assert(['tieuchuan.vsqi.gov.vn','dnieza.dongnai.gov.vn','baochinhphu.vn','sct.dongnai.gov.vn'].includes(u.hostname));assert.equal(u.protocol,'https:');}
});
test('franchise aspiration, official classification reference, airport project, and scoped IVS credit',()=>{
 const franchise=read('public-site/nhuong-quyen.html'),franchiseJs=read('public-site/franchise.js'),airport=read('public-site/long-thanh-airport.html');assert(franchise.includes('hướng tới 4 sao')&&franchise.includes('không phải chứng nhận hạng sao'));assert(franchiseJs.includes('không phải công nhận hạng sao')&&franchiseJs.includes('tieuchuan.vsqi.gov.vn')&&!franchiseJs.includes('kientructrangkim.com'));assert(airport.includes('không cam kết sân bay đã khai thác thương mại'));const footer=read('public-site/components/footer.js');assert(footer.includes('<a href="https://ivstech.store/" target="_blank" rel="nofollow noopener noreferrer">IVS</a>'));assert(!footer.includes('IVS JSC'));assert(read('public-site/components/shared.js').includes('renderPageIntent()'));
});
test('exact temporary renovation statuses in homepage fallback and shared guarded booking',()=>{const shared=read('public-site/components/shared.js'),home=read('public-site/index.html'),app=read('public-site/app.js'),booking=read('public-site/components/booking.js'),contact=read('public-site/components/contact.js'),finder=read('public-site/finder.js'),catalogue=read('public-site/components/products.js');assert(shared.includes('Object.freeze([1,5,6,8,11,18])'));assert(home.includes('<strong>Sửa chữa nâng cấp:</strong> Hotel 1, 5, 6, 8, 11, 18'));assert(shared.includes('bookingLink=id=>isRenovating(id)?null'));assert(app.includes('if(isRenovating(branch()[0])){openFinder(branch());return}'));assert(booking.includes('if(!property||isRenovating(id))return'));assert(contact.includes('if(isRenovating(b[0]))return'));assert(finder.includes('const busy=isRenovating(id)'));assert(catalogue.includes('branchInfo&&!busy'));assert(read('public-site/components/room-detail.js').includes('if(isRenovating(b[0])&&!profileOnly){openFinder(b);return}'));});

// The approved gallery contains only the 21 exact sanitized assets, never raw source links.
const galleryHashes={
 "media/catalog-hotel-03-room-overview.webp": "53dae8c4de622ad9eb992f6ce56e49f914589fee136795e709828c166fae2d75",
 "media/catalog-hotel-03-room-blue.webp": "878639e863f4006ae2062f0442b2b52c3517d1ac9e6a6004f5621308ced283f4",
 "media/catalog-hotel-03-room-two-beds.webp": "26e53528988b5f6c812a944e4cf8afecc530a899372966a743ef90d7e326574c",
 "media/catalog-hotel-03-room-desk.webp": "5188dcbc63b4d13680b47300336b79f2b9287e22b650ab7045fc15203ab2f6d4",
 "media/catalog-hotel-03-bathroom.webp": "d7eef4bd7faf169c4c017134179fe9ebddf40530815610e950752cab11a6e93b",
 "media/catalog-hotel-10-exterior.webp": "55d4298235d80b2722e2ba87ffe3927003807c330ebadbe0181ffb95e432ed29",
 "media/catalog-hotel-10-entrance.webp": "42c781df25c4ef7e4963aa5ed977650dd6325222b3133fc10fdbe00887cf0748",
 "media/catalog-hotel-10-room-two-beds.webp": "eaaa3b739aae509f8a3226d8b2ee4cb158b9366cc3e9cb8a26bca82f3f859cd0",
 "media/catalog-hotel-10-room-overview.webp": "ecff6d13476877a63cbc15f342aabfa872fca0a5b49d4b7797b8f8e6d7f8d5c6",
 "media/catalog-hotel-10-bathroom.webp": "79b541e7bc08b3f6463f166834709b8702c6df5af7ed4ea2a0e219656014cace",
 "media/catalog-hotel-10-common-seating.webp": "4b1a3174a6c1da4fe5da19e469a644dfe66b624364470b5aca2cce1e84209235",
 "media/catalog-hotel-12-exterior.webp": "b18b04484def57da083e1e65364066067b1229b9fc0dfb07edb846d11b6b870a",
 "media/catalog-hotel-12-signage.webp": "09ddc6203abf1827c6f8ceaa0d6fa5c7058569404871db275e7ed6beb5235997",
 "media/catalog-hotel-12-reception.webp": "a08b8c3f22f360d48ddfadd82f766b00d8fdc2f089530e4486e0f678602fb471",
 "media/catalog-hotel-12-common-lounge.webp": "ac781fc868a8a7ebb1b56ae27aab98c5d4d3d7d478173eb6e790510e74df2ab3",
 "media/catalog-hotel-12-room-overview.webp": "91384b82ff13e391a4707124f5a9051276e93aff70ab3f4547c38662b6e30d66",
 "media/catalog-hotel-12-bathroom-bathtub.webp": "c695990f546f764e6da281caf039cb1058bb18b34da7297866a343baf8be7480",
 "media/catalog-hotel-12-bathroom-shower.webp": "ce711e18d44cd849aba1456b26c7238a4bca31211bc469992a2ed376a80e1b35",
 "media/catalog-hotel-16-exterior.webp": "8014670bce8a013ba011c321937709a2a985d41a444a7005077ca3ba997fe286",
 "media/catalog-hotel-16-lobby.webp": "fb2f99bd080373db6de260e39f03f0c630ab678891fd16b790ffa7362c9beb59",
 "media/catalog-hotel-16-reception.webp": "1f15aba81bbf458844057b7a4f7d9942e45843dd51d9fc54992b81c9bbe34b81"
};
test('approved branch photos: exact hashes, restricted scope, multilingual captions and public build',()=>{
 const vm=require('node:vm'),crypto=require('node:crypto'),ctx=vm.createContext({t:(...s)=>s[0],roomListings:[],products:{}}),code=read('public-site/components/room-detail.js');
 vm.runInContext(code+';globalThis.gallery=reviewedBranchGallery',ctx);
 assert.deepEqual(Object.keys(ctx.gallery),['3','10','12','16']);
 assert.deepEqual(Object.values(ctx.gallery).map(p=>p.length),[5,6,7,3]);
 const paths=Object.values(ctx.gallery).flat().map(p=>p.src).sort();
 assert.deepEqual(paths,Object.keys(galleryHashes).sort());
 for(const [id,photos] of Object.entries(ctx.gallery)){
  assert.equal(photos.filter(p=>p.cover).length,1);
  assert.equal(photos.some(p=>p.room),id!=='16');
  for(const photo of photos){assert(photo.src.startsWith('media/catalog-hotel-'+id.padStart(2,'0')+'-'));assert.equal(photo.caption.length,3);assert(photo.caption.every(c=>typeof c==='string'&&c.trim().length>0));}
 }
 for(const [asset,hash] of Object.entries(galleryHashes)){
  const b=bin('public-site/'+asset);assert(b.equals(bin(asset)));
  assert.equal(crypto.createHash('sha256').update(b).digest('hex'),hash);
  assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
  assert(!b.includes(Buffer.from('EXIF'))&&!b.includes(Buffer.from('XMP ')));
 }
 assert(!/drive.google.com|HOLD_BQL/.test(code));assert(read('public-site/app.js').includes('if(cover)return [cover.src,cover.caption]'));
});

test('property image opens safe property details; Maps is a separate booking action',()=>{
 const app=read('public-site/app.js'),contact=read('public-site/components/contact.js'),detail=read('public-site/components/room-detail.js');
 assert(app.includes('data-property-detail')&&app.includes('function openPropertyDetails(b,trigger)'));
 assert(app.includes('showRoomDetail(b,{checkin:start.value,checkout:end.value,adults:guests,rooms},null,null,trigger)'));
 assert(!app.includes("return outgoing(branchMap(b),'<img"));
 assert(contact.includes('function bookingMapLink(b)')&&contact.includes('receptionCall')&&contact.includes('bookingMapLink(b)'));
 assert(detail.includes('if(stay&&!busy)')&&detail.includes('if(isRenovating(b[0])&&!profileOnly)'));
});

test('Hotel 16 no convenience store and no unverified photo or catalogue room assignment',()=>{
 const js=['app.js','catalog.js','components/shared.js','components/room-detail.js','components/contact.js','finder.js','franchise.js','corporate.js'];
 const markup=['long-thanh-airport.html','nhuong-quyen.html','mua-sam.html'];
 for(const file of [...js,...markup])assert(!read('public-site/'+file).includes('sala3.jpg'),file);
 assert(!fs.existsSync(path.join(root,'public-site/sala3.jpg')));
 const vm=require('node:vm'),ctx=vm.createContext({t:(...s)=>s[0],roomListings:[],products:{}});vm.runInContext(read('public-site/components/room-detail.js')+';globalThis.h16Photos=branchPhotos(16)',ctx);assert.equal(ctx.h16Photos.length,3);assert(ctx.h16Photos.every(p=>p.src.startsWith('media/catalog-hotel-16-')));
 assert(!/"site": 16/.test(read('public-site/catalog.js')));
 assert(read('public-site/app.js').includes('if(id===16)return [null,t('));
 const shared=read('public-site/components/shared.js'),mart=read('public-site/mua-sam.html');assert(shared.includes('Hotel 16 không có cửa hàng tiện lợi trong khuôn viên.')&&shared.includes('Hotel 16 has no on-site convenience store.')&&shared.includes('16 号酒店内没有便利店。'));assert(!mart.includes('open around the clock')&&!mart.includes('24GO MART · 24/7'));
 assert(mart.includes('Hotel 16 không có cửa hàng tiện lợi trong khuôn viên.')&&mart.includes('hotel16NoStoreNote()'));
 assert(read('public-site/components/contact.js').includes('https://www.booking.com/hotel/vn/sala-lan-anh-16-stc-long-thanh.vi.html'));
});
