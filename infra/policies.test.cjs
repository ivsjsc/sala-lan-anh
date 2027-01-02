const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const paths=['chinh-sach-bao-mat','giai-quyet-khieu-nai','gia-va-thanh-toan','dieu-kien-dat-phong','huy-phong-va-hoan-tien'];
const counts=[8,5,4,6,7];
for(const [i,key] of paths.entries())test('Full legal document, local links, verified operator and closed direct booking: '+key,()=>{
 const html=fs.readFileSync('public-site/'+key+'.html','utf8');
 assert.equal(html,fs.readFileSync(key+'.html','utf8'));
 assert.match(html,/<html lang="vi">/);
 assert(html.includes('CÔNG TY TNHH TM DV SALA LAN ANH LUXURY')&&html.includes('3604049691')&&html.includes('05/09/2025'));
 assert(html.includes('chức năng nhận đặt phòng và thanh toán trực tiếp trên website chưa mở'));
 assert.equal((html.match(/<h2 id="muc-\d+">/g)||[]).length,counts[i]);
 assert.equal((html.match(/href="#muc-\d+"/g)||[]).length,counts[i]);
 for(const target of paths)assert(html.includes('href="/'+target+'"'));
 assert(!/\[BQL|PHỤ LỤC|Chờ Ban Quản lý|<form|<iframe/i.test(html));
 assert.deepEqual(html.match(/<script[^>]*>[\s\S]*?<\/script>/g),['<script src="/components/shared.js"></script>','<script src="/components/header.js"></script>']);
 assert(!/<script[^>]*src="https?:/i.test(html));
 assert(html.includes('href="mailto:info@salalananh.com"')&&html.includes('href="tel:+84898682868"'));
 const sitemap=fs.readFileSync('public-site/sitemap.xml','utf8');assert(sitemap.includes('<loc>https://salalananh.com/'+key+'</loc>'));
});
test('policy navigation is present in all shared footers and enquiry/booking links preserve closed checkout',()=>{
 const footer=fs.readFileSync('components/footer.js','utf8'),contact=fs.readFileSync('components/contact.js','utf8'),corporate=fs.readFileSync('corporate.js','utf8');
 for(const key of paths)assert(footer.includes("['"+key+"',"));
 assert(footer.includes("'+policyNav+'")&&footer.includes('class="footerPolicies"'));
 assert(contact.includes('class="cta pmsClosed" disabled')&&contact.includes('Direct reservations on this website are not available yet.'));
 for(const key of [paths[0],paths[2],paths[3],paths[4]])assert(contact.includes('href="/'+key+'" target="_blank" rel="noopener noreferrer"'));
 assert(corporate.includes('href="/chinh-sach-bao-mat" target="_blank" rel="noopener noreferrer"')&&corporate.includes('name="consent" required'));
 assert.match(fs.readFileSync('components/booking.js','utf8'),/^const bookingSites=\{\}\s*$/m);
});
