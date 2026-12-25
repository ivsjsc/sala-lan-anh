# Sala Lan Anh

Mở `index.html` trực tiếp hoặc phục vụ nguyên thư mục bằng máy chủ tĩnh. Không cần build.

## Cấu trúc

- Trang chủ và đặt phòng dùng `index.html` và `app.js`. Các trang riêng là `sala-coffee.html`, `khach-san.html`, `massage.html`, `lan-anh-club-pickleball.html` và `mua-sam.html`. Liên kết cũ dạng `index.html#massage` được chuyển đến trang tương ứng.
- `components/shared.js` chứa danh sách trang, chi nhánh, URL và hàm khởi tạo. Các trang nạp các component header, footer, dialog và contact bằng script thường để chạy được cả qua `file://`. Mỗi trang định nghĩa `render()` rồi gọi `renderSite()`. Tham số `lang=en` chọn tiếng Anh. Liên kết dạng `index.html?hotel=16#book` chọn chi nhánh để hỏi phòng.
- `site.css` dùng chung. `fonts/` chứa các bản WOFF2 Latin và Vietnamese từ Fontsource, kèm giấy phép của từng họ font. Không gọi Google Fonts khi mở trang.
- `explore.js` và `explore.css` dùng cho trang dịch vụ. Các trang có bảng giá nạp thêm `catalog.js` và `components/products.js`.

## Nội dung dịch vụ

- `catalog.js` lưu bản chụp danh mục từ [Coffee](http://salalananh.com.vn/sala-coffee/) và [Khách sạn](http://salalananh.com.vn/khach-san/). Giá là số nguyên VND, không đồng bộ trực tiếp. Đối chiếu tên, giá bán và giá gạch ngang trên cùng thẻ sản phẩm. Một số slug cũ khác tên món hiện tại.
- Mỗi mã trong `products` dùng ảnh `media/<slug>.jpg`. Dùng lại mã trong `catalogGroups` và `roomListings`. Một phòng có thể có mặt tại nhiều cơ sở. Chỉ gắn mã chi nhánh dạng số khi đã xác nhận trùng với `branches` trong `components/shared.js`.
- `explore.js` dựng album và video. Ảnh album đánh số liên tiếp từ 1. Khi cập nhật ảnh, kiểm tra số lượng trong lời gọi `album` và tên trong `coffeeLabels`. Các nhóm Mart dùng chung trên hai trang. Bảng giá `media/mart.pdf` riêng từ [Mua sắm](http://salalananh.com.vn/mua-sam/), có thể khác thời điểm với danh mục.
- Nguồn sự kiện và ảnh là [Beauty Center](http://salalananh.com.vn/massage/) và [Pickleball](http://salalananh.com.vn/lan-anh-club-pickleball/). Video YouTube và đặt sân KiotViet cần kết nối mạng.
