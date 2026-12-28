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

- Mặc định `bookingSites` trong `components/booking.js` trống. Các chi nhánh vẫn có đối tác, điện thoại, sao chép và soạn email theo yêu cầu đã chọn. Website không gửi email tự động.
- Chỉ bật khi có máy chủ HTTPS và chi nhánh đã được duyệt. Khai báo theo mã số trong `branches`, ví dụ `bookingSites[11]={origin:'https://pms.example.org',property:'Tên Property đã xác minh',slug:'slug-da-xac-minh'}`. Đối chiếu đúng Property, page_slug, VND, bảng giá, tồn phòng, múi giờ và chính sách cọc. Không lưu khóa hay mật khẩu. Máy chủ phải cho phép CORS từ đúng origin của website.
- Khi khách bấm Đặt phòng cho một phòng, trình duyệt gọi GET `/api/method/kamra.public_api.search_stay` với mã cơ sở, ngày và số người lớn. Giá hiển thị lấy từ gói đầu tiên sau thuế của các hạng phòng đặt được. Nhiều phòng chuyển sang Kamra để phân bổ khách. Chỉ trang `/kamra/book` của Kamra xử lý thông tin cá nhân và tạo đơn. Giờ dự kiến và tiện ích cần báo riêng cho lễ tân.
- Kiểm thử VI/ZH/EN trên điện thoại và desktop, xác nhận ngày và cơ sở ở trang đích, kiểm tra phòng trống, hết phòng, lỗi mạng, nhiều phòng và cơ sở chưa bật. Gỡ cấu hình chi nhánh và phát hành lại để ngừng chuyển khách mới. Đơn trong PMS vẫn giữ nguyên.

## Video nền trang chủ

Banner dùng ảnh WebP trước, sau đó tải một video MP4 không âm thanh theo khung hình ban đầu. Bản dọc dành cho màn hình dọc rộng tối đa 760 px. Không tự phát khi trình duyệt báo giảm chuyển động, tiết kiệm dữ liệu hoặc mạng 3G trở xuống. Video dừng khi banner khuất, tab ẩn, đổi ảnh hoặc mở hộp thoại. Nút xem giới thiệu vẫn mở riêng bản đầy đủ có âm thanh.
