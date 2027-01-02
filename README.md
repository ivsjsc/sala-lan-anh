# Sala Lan Anh

Mở `index.html` trực tiếp hoặc phục vụ nguyên thư mục bằng máy chủ tĩnh. Không cần build.

## Cấu trúc

- Trang chủ và đặt phòng dùng `index.html` và `app.js`. Các trang riêng là `sala-coffee.html`, `khach-san.html`, `massage.html`, `lan-anh-club-pickleball.html` và `mua-sam.html`. Liên kết cũ dạng `index.html#massage` được chuyển đến trang tương ứng.
- `components/shared.js` chứa danh sách trang, chi nhánh, URL và hàm khởi tạo. Các trang nạp các component header, footer, dialog và contact bằng script thường để chạy được cả qua `file://`. Mỗi trang định nghĩa `render()` rồi gọi `renderSite()`. Chọn ngôn ngữ bằng `lang=vi`, `lang=zh` (giản thể) hoặc `lang=en`. Nếu không có tham số, dùng lựa chọn đã lưu hoặc mặc định tiếng Việt. Hàm `t(vi,en,zh)` dùng chung trên mọi trang. Video giới thiệu `media/sala-intro.mp4` chỉ được tải khi khách nhấn xem. Liên kết dạng `index.html?hotel=16#book` chọn chi nhánh để hỏi phòng.
- `site.css` dùng chung. `fonts/` chứa các bản WOFF2 Latin và Vietnamese từ Fontsource, kèm giấy phép của từng họ font. Không gọi Google Fonts khi mở trang.
- `explore.js` và `explore.css` dùng cho trang dịch vụ. Các trang có bảng giá nạp thêm `catalog.js` và `components/products.js`.

## Nội dung dịch vụ

- `catalog.js` lưu bản chụp danh mục từ [Coffee](http://salalananh.com.vn/sala-coffee/) và [Khách sạn](http://salalananh.com.vn/khach-san/). Giá là số nguyên VND, không đồng bộ trực tiếp. Đối chiếu tên, giá bán và giá gạch ngang trên cùng thẻ sản phẩm. Một số slug cũ khác tên món hiện tại.
- Mỗi mã trong `products` dùng ảnh `media/<slug>.jpg`. Dùng lại mã trong `catalogGroups` và `roomListings`. Một phòng có thể có mặt tại nhiều cơ sở. Chỉ gắn mã chi nhánh dạng số khi đã xác nhận trùng với `branches` trong `components/shared.js`.
- `explore.js` dựng album và video. Ảnh album đánh số liên tiếp từ 1. Khi cập nhật ảnh, kiểm tra số lượng trong lời gọi `album` và tên trong `coffeeLabels`. Các nhóm Mart dùng chung trên hai trang. Bảng giá `media/mart.pdf` riêng từ [Mua sắm](http://salalananh.com.vn/mua-sam/), có thể khác thời điểm với danh mục.
- Nguồn sự kiện và ảnh là [Beauty Center](http://salalananh.com.vn/massage/) và [Pickleball](http://salalananh.com.vn/lan-anh-club-pickleball/). Video YouTube và đặt sân KiotViet cần kết nối mạng.

## Đặt phòng trực tiếp qua Kamra v2.8.13

- Mặc định `bookingSites` trong `components/booking.js` trống. Tất cả chi nhánh có nút Đặt trực tiếp (IVS PMS) bị khóa với thông báo chưa mở bán trực tuyến, Gọi lễ tân và sao chép/soạn email theo yêu cầu đã chọn. Chỉ hiện link OTA đã đối chiếu đúng mã cơ sở. Website không gửi email tự động.
- Chỉ bật khi có máy chủ HTTPS và chi nhánh đã được duyệt. Khai báo theo mã số trong `branches`, ví dụ `bookingSites[11]={origin:'https://pms.example.org',property:'Tên Property đã xác minh',slug:'slug-da-xac-minh'}`. Đối chiếu đúng Property, page_slug, VND, bảng giá, tồn phòng, múi giờ và chính sách cọc. Không lưu khóa hay mật khẩu. Máy chủ phải cho phép CORS từ đúng origin của website.
- Khi khách bấm Tìm phòng cho một phòng, trình duyệt gọi GET `/api/method/kamra.public_api.search_stay` với mã cơ sở, ngày và số người lớn. Mỗi gói có giá VND sau thuế hợp lệ được hiển thị theo tổng tăng dần. Điều kiện hủy thiếu cần kiểm tra tại Kamra. Khách chọn lại hạng và gói tại Kamra vì liên kết chỉ chuyển cơ sở, ngày và số khách/phòng. Nhiều phòng chuyển sang Kamra để phân bổ khách. Chỉ trang `/kamra/book` của Kamra xử lý thông tin cá nhân và tạo đơn. Giờ dự kiến và tiện ích cần báo riêng cho lễ tân.
- Kiểm thử VI/ZH/EN trên điện thoại và desktop, xác nhận ngày và cơ sở ở trang đích, kiểm tra phòng trống, hết phòng, lỗi mạng, nhiều phòng và cơ sở chưa bật. Gỡ cấu hình chi nhánh và phát hành lại để ngừng chuyển khách mới. Đơn trong PMS vẫn giữ nguyên.

## Video nền trang chủ

Banner dùng ảnh WebP trước, sau đó tải một video MP4 không âm thanh theo khung hình ban đầu. Bản dọc dành cho màn hình dọc rộng tối đa 760 px. Không tự phát khi trình duyệt báo giảm chuyển động, hoặc tiết kiệm dữ liệu. Video dừng khi banner khuất, tab ẩn, đổi ảnh hoặc mở hộp thoại. Nút xem giới thiệu vẫn mở riêng bản đầy đủ có âm thanh.


## Lưu trú doanh nghiệp

Mở `corporate-stays.html?lang=vi#solutions` để chọn nhóm. Mỗi trang nhóm dùng tên tệp trùng với `id` trong `segments.js`. Tệp này cung cấp tên, ảnh, biểu tượng, nội dung ba ngôn ngữ, khu vực gợi ý ban đầu và liên kết liên quan. `solution.js` dựng trang, `finder.js` dùng chung dữ liệu chi nhánh và danh mục phòng. Khi chỉnh nội dung, đối chiếu cả metadata tĩnh trong HTML và `sitemap.xml`.

Liên kết báo giá chỉ mang ngôn ngữ và mã nhóm, ví dụ `corporate-stays.html?lang=en&segment=manufacturing#quote`. Chỉ các mã đã khai báo mới được chọn. Mọi thay đổi trên biểu mẫu làm mất hiệu lực bản nháp trước. Khách tự sao chép nội dung và gửi bằng ứng dụng email hoặc Zalo. Liên kết email chỉ đặt tiêu đề chung để thông tin liên hệ không đi vào URL. Không ghi thông tin khách vào localStorage.

## Kiểm tra trước khi phát hành

- Chạy `python3 -m http.server 8000 --bind 127.0.0.1` tại gốc kho. Kiểm tra giao diện tiếng Việt, Anh và Trung giản thể ở 375, 390, 768, 1024 và 1440 px.
- Mở từng thẻ bằng bàn phím, đổi khu vực và ngôn ngữ, kiểm tra hai liên kết liên quan, chuyển sang báo giá, thử ngày không hợp lệ và kiểm tra nhóm trong bản nháp. Chỉ dùng dữ liệu giả và không gửi đi.
- Kiểm tra liên kết cũ `index.html?hotel=16#book`, video nền, menu, các mục dịch vụ, Resort và Nhượng quyền. Không đổi cấu hình Kamra để thử giao diện.
- Xác nhận nội dung với đơn vị vận hành, kiểm tra liên kết liên hệ và quyền dùng ảnh trước khi gộp nhánh. Sau khi được duyệt phát hành, kiểm tra tài nguyên tĩnh và URL ngôn ngữ tại đường dẫn con /sala-lan-anh/.
- Sitemap liệt kê URL mặc định tiếng Việt và hai biến thể en, zh. Các tham số lọc, nhóm khách và chi nhánh không tạo trang chỉ mục riêng. Khai báo sitemap trong Search Console sau khi phát hành. robots.txt có hiệu lực ở gốc tên miền, cần phối hợp với quản trị ivsjsc.github.io nếu cần quy tắc cho toàn miền. Tệp hồ sơ dự thảo không nằm trong sitemap. Việc này không ngăn truy cập công khai.

## Chuyển kỳ nghỉ sang SaLa Booking
Hỗ trợ thử nghiệm BookingApp (không được gọi trong form công khai) có thể mở https://zalo.salalananh.com/ với fragment #stay? chứa mã chi nhánh, ngày, giờ, số khách, số phòng, tên dịch vụ và ngôn ngữ. Không thêm thông tin cá nhân hoặc mã phiên. Cần phát hành bản BookingApp hỗ trợ stay-link trước website. Khách kiểm tra lại và chủ động gửi yêu cầu. Chỉ bật bookingSites theo quy trình Kamra ở trên khi đã xác minh từng cơ sở. Bản thử local xem build-brand-qa.mjs trong repo sala-booking-zalominiapp.

### Chi tiết phòng
Trang chủ nạp catalog.js và components/room-detail.js. Ảnh danh mục chỉ hiện khi roomListings có một chi nhánh dạng số duy nhất cho slug. Không suy chi nhánh từ tên file, ảnh album hay Luxury Hotel 11. Ảnh danh mục không xác nhận hạng PMS. Chủ tài khoản xác nhận ngày 01/01/2027 địa chỉ Hotel 03 là Nguyễn Hữu Cảnh, Long Thành; mã Booking mới 17997770 đã đối chiếu đúng địa chỉ, nhưng giá cuối và tồn phòng cần kiểm tra trên OTA. Ghim và lối vào chưa xác minh; giữ tìm theo tên trên Maps và xác nhận với lễ tân. Không dùng giá tĩnh để báo giá theo kỳ. Các thuộc tính PMS tùy chọn cần đối chiếu schema trước khi bật chi nhánh.

## Chọn khu vực và chỉ đường
Trang chủ dùng chung branches, branchMap và branchPhotos cho bộ chọn, danh sách và hộp hỏi phòng. Tìm không dấu trên cả hai khu vực. Ghim Hotel 6/8 dùng chung, Hotel 3 tìm theo tên. Chỉ dùng ảnh gắn đúng mã hoặc mặt tiền đã có chú thích. Với ảnh hạng phòng chung và ảnh minh họa, giữ nhãn trên ảnh. LinkedIn và Zalo OA trong components/contact.js dùng chung cho liên hệ và chân trang. `verifiedOtaListings` trong cùng tệp là allowlist theo mã chi nhánh: Agoda 3/5/10/11; Booking.com và Trip.com của Hotel 11 do chủ tài khoản xác nhận 01/01/2027. Hotel 03 Booking.com chỉ cho phép URL chuẩn của mã thay thế 17997770 đã đối chiếu từ link chia sẻ của chủ tài khoản; không hiện hồ sơ sai cũ hoặc liên kết OTA chưa xác nhận. Bản `/api/public/ota` đã phát hành vẫn là nguồn quyết định; phải phát hành mục này qua Admin sau khi mọi trình đọc đã hỗ trợ URL mới. Link OTA ngoài không chuyển tham số kỳ nghỉ, không đồng bộ giá/tồn phòng. Bản phát hành công khai chỉ nhận yêu cầu hỏi phòng, không mở bán PMS.

## Xuất bản Cloudflare Pages
Repo ivsjsc/sala-lan-anh, nhánh main. Build từ checkout sạch bằng node build-cloudflare.mjs, output public-site. Chỉ tải tài nguyên công khai. Không bật GitHub Pages. Không đổi bookingSites, không đưa cấu hình PMS, Zalo, thông tin xác thực hoặc dữ liệu khách vào kho công khai. Tên miền chuẩn là https://salalananh.com/.

Cloudflare Pages project salalananh-web tự build nhánh main. Worker salalananh-brand-edge trên salalananh.com/* chỉ chuyển GET và HEAD cho tài nguyên trang chính. Đường dẫn và tham số được giữ trong trình duyệt, không chuyển cookie hay thông tin hỏi phòng cho Pages. Worker bỏ noindex của pages.dev trên tên miền chính. Khi lỗi 5xx, chuyển về Custom Domain sala-lan-anh-public (bản cũ, có thể thiếu tính năng mới). Các hostname Zalo, booking và www vẫn do Worker cũ phục vụ.

Chỉ khi đổi cấu hình edge, chạy node infra/edge.test.mjs và wrangler deploy --dry-run -c infra/wrangler.json trước khi phát hành Worker bằng wrangler deploy --keep-vars -c infra/wrangler.json. Không cần quyền API trong GitHub. Rollback giao diện qua Pages Deployments, hoặc tháo route apex để quay về Worker cũ. Không xóa Custom Domain.


## SEO · cổng phát hành kỹ thuật bắt buộc
- Một URL canonical HTTPS trên `salalananh.com` cho mỗi trang thực sự: `/` hoặc đường dẫn không có `.html`; Pages tự chuyển URL `.html` cũ bằng redirect. Không thêm URL query `lang`/`hotel` vào sitemap. Bộ chọn VI/EN/ZH vẫn chạy ở trình duyệt; chưa tạo hreflang cho các bản dịch không được xuất HTML riêng. Metadata tĩnh và nội dung mặc định tiếng Việt phải hữu ích cả khi JavaScript không tải.
- Website/Organization JSON-LD trên trang chủ chỉ dùng thương hiệu, logo và kênh công khai đã xác nhận; không thêm hạng sao, đánh giá, giá, tồn, tọa độ hoặc LocalBusiness chưa xác minh. Favicon ICO/PNG là phần biểu tượng của logo hiện có (`sala5.jpg`), không tạo nhãn hiệu mới.
- `robots.txt` tham chiếu sitemap thực; chỉ sitemap URL 200 canonical. Pages preview vẫn `X-Robots-Tag: noindex`. Không đổi Worker, DNS, PMS, Zalo hoặc booking. Mỗi lệnh `node build-cloudflare.mjs` tự chạy `infra/seo.test.cjs` và chặn build nếu SEO sai. Kiểm tra mỗi lần phát hành: checkout sạch và `node build-cloudflare.mjs`; `node --test infra/seo.test.cjs infra/contact-social.test.cjs infra/booking-channels.test.cjs infra/edge.test.mjs`; browser SEO, booking, location và UX tests. Sau deploy đối chiếu live canonical/robots/sitemap/favicon/metadata/headers trên apex và Pages.
- Tên miền `salalananh.com.vn` là nguồn cũ không có quyền quản trị hiện tại (01/01/2027). Không đổi DNS/hosting, không thực hiện Change of Address hay yêu cầu gỡ index. Các URL cũ chỉ là tham khảo lịch sử; liên kết điều hướng hiện tại ưu tiên website này. Nếu quyền quản trị được xác minh lại: kiểm kê URL cũ, chuyển 301 từng trang tương đương, duy trì redirect ít nhất một năm và xác minh cả hai tên miền tại Search Console. Không chuyển mọi URL cũ về trang chủ; nội dung đã loại bỏ có thể trả 404/410. Sau đó gửi sitemap `.com` và theo dõi index. Tài liệu Google: https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes , https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls , https://developers.google.com/search/docs/appearance/structured-data/organization , https://developers.google.com/search/docs/appearance/favicon-in-search .

**Đối chiếu migration chỉ để tham khảo (không thao tác trên `.com.vn`):** 01/01/2027, HTTP trang gốc cũ trả 200 và tự canonical HTTP; HTTPS apex/www trả 503 từ môi trường kiểm tra. Các đường dẫn dưới đây được quan sát qua menu trang gốc HTTP, chưa xác minh toàn bộ route cũ hoặc quyền vận hành. Không quảng bá là 12 cơ sở đã xác minh.

| Đường dẫn cũ quan sát | Đích tương đương trên `.com` nếu thực sự có quyền migration và nội dung phù hợp |
| --- | --- |
| `/` | `https://salalananh.com/` |
| `/khach-san/` | `https://salalananh.com/khach-san` |
| `/sala-coffee/` | `https://salalananh.com/sala-coffee` |
| `/massage/` | `https://salalananh.com/massage` |
| `/lan-anh-club-pickleball/` | `https://salalananh.com/lan-anh-club-pickleball` |
| `/mua-sam/` | `https://salalananh.com/mua-sam` |
| `/contact-us/` | `https://salalananh.com/#contact` (xem xét trang liên hệ riêng nếu cần nội dung tương đương) |
| `/12-co-so-mot-tieu-chuan-dich-vu-tai-sala-lan-anh/` | Đối chiếu nội dung trước, chỉ chuyển `/khach-san` nếu tương đương; website hiện danh mục 10 mã hiện có, không khẳng định 12 |
| `/hinh-anh-video/`, `/nguoi-sang-lap/` | Cần đối chiếu nội dung và quyền sử dụng; tránh redirect không liên quan |
| `/khuyen-mai/`, `/thanh-toan/`, `/checkout/`, `/cart/`, `/lost-password/` | Không chuyển thẳng về trang chủ, không chuyển luồng thanh toán/tài khoản; kiểm tra phụ thuộc và nội dung hợp lệ trước; 404/410 nếu đã loại bỏ |

Do không có quyền quản trị `.com.vn`, không thể triển khai 301 hoặc Change of Address hiện nay. Ưu tiên xác minh Search Console cho chính `.com` khi được phê duyệt tài khoản; gửi sitemap, kiểm tra URL Inspection, theo dõi canonical/index; cập nhật URL `.com` trên các hồ sơ doanh nghiệp, social, OTA do chủ tài khoản quản lý khi có phê duyệt. Không tạo quảng cáo, mua liên kết hay hứa thứ hạng Google; Google có thể cần vài tuần trở lên để thu thập và sắp xếp lại kết quả.


### Hotel 03 tạm ngừng nhận đặt phòng
Hotel 03 (Nguyễn Hữu Cảnh, Long Thành) tạm ngừng nhận đặt phòng để sửa chữa theo xác nhận của chủ tài khoản; không ấn định ngày mở lại. Giữ ảnh và thông tin liên hệ; không hiện OTA, giá chào bán hay yêu cầu đặt phòng. URL chính xác của hồ sơ Booking thay thế vẫn được lưu nội bộ để phục hồi sau khi có phê duyệt mở lại; không sử dụng hồ sơ cũ. Cơ sở Hotel 10/16 có 4 tầng (1 trệt + 3 lầu), Hotel 12 có 4 tầng (tầng 1–4).
