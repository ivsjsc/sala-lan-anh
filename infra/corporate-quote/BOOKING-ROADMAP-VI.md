# Sala Lan Anh — lộ trình đặt phòng trực tiếp và khách doanh nghiệp

Nguyên tắc: Khách vãng lai không phải tạo tài khoản để yêu cầu báo giá hoặc đặt phòng. Tài khoản là lựa chọn sau khi có giá trị thực tế. Cổng doanh nghiệp ưu tiên quản lý đoàn dài hạn, giá hợp đồng, hóa đơn và công nợ; không phát triển chương trình tích điểm đại trà ở giai đoạn đầu.

## 1. Hiện tại: B2B lead intake (PR #56)
- Web VI/EN/ZH → endpoint HTTPS cùng origin → private DO và mã yêu cầu idempotent → Admin phân quyền → thông báo nội bộ tối thiểu dữ liệu.
- Form công khai gửi nhu cầu hóa đơn, chưa buộc nhập dữ liệu kế toán. Sau khi khách xác nhận riêng, Admin lưu tên pháp lý, địa chỉ đăng ký, MST/Tax ID nếu áp dụng, email kế toán, PO/cost center tùy chọn. Đây không phải phát hành hóa đơn.
- Gate: xác nhận hộp thư trực tiếp phụ trách, bật cấu hình TEST cô lập, một lần xác minh lưu lead/tra cứu Admin/kiểm tra thư nhận, chính sách bảo mật và quy trình xử lý thông tin đã duyệt. Không phụ thuộc vào HotelCare.
- Chỉ để thông báo trạng thái tiếp nhận sau khi ghi bền vững thành công. Không tạo booking hoặc cam kết phòng, giá, thanh toán, hóa đơn. Form dự phòng email/Zalo.

## 2. Khách vãng lai đặt trực tiếp (chỉ sau GO nghiệp vụ/pháp lý/PMS)
- Chọn cơ sở, ngày đến/đi, số khách/phòng, chọn hạng/gói giá từ HotelCare; hiển thị tổng sau thuế/phí và điều kiện đổi/hủy; không tự đoán giá/tồn. Dữ liệu stale hoặc PMS offline => không cho xác nhận; hướng dẫn yêu cầu lễ tân.
- Nhập họ tên, email/điện thoại, điều khoản và lựa chọn xuất hóa đơn; không yêu cầu mật khẩu. Xác minh email/OTP nếu cần chống abuse. Đặt giữ phòng nguyên tử với idempotency và thời hạn; chỉ xác nhận sau khi PMS trả thành công. Tiền cọc/online payment là gate riêng; không thu card trực tiếp tại website.
- Mã xác nhận và liên kết tra cứu ngắn hạn, token entropy cao lưu hash, không cho xem đơn bằng mã công khai đơn lẻ. Quyền đổi/hủy theo chính sách; khi PMS chưa kết nối chỉ hiển thị thông tin xác minh được. Email xác nhận không được dùng làm open mail relay.
- Trước mở bán: HotelCare QA R1–R4 READ không thay thế kiểm thử WRITE giữ phòng/chống bán trùng, retry, cancel và offline. Owner duyệt riêng booking, hồ sơ pháp lý và chính sách thực tế. Test synthetic 2 tenant; go pilot một cơ sở; OTA/payment/LIVE giữ OFF đến gate riêng.

## 3. Tài khoản tùy chọn và portal doanh nghiệp
- Khách cá nhân: email xác minh, lịch sử đơn thuộc đúng chủ, yêu cầu hóa đơn/hỗ trợ; đăng ký tự nguyện sau xác nhận booking. Không tự gộp đơn dựa riêng trên email chưa xác minh.
- Doanh nghiệp: company_id, legal entity + tax jurisdiction/TAX ID, registered billing address, accounts payable contact email, optional PO/cost center; tách người đặt (coordinator), khách lưu trú, bên thanh toán/pháp nhân nhận hóa đơn. Mã tài khoản và quyền được cấp/thu hồi theo lời mời; tránh tự đăng ký doanh nghiệp rồi chiếm dữ liệu của tổ chức khác.
- Vai trò corporate admin, booking coordinator, accounting/read-only, hotel operations; tenant isolation và server RBAC; tài khoản khách tách hẳn nhân sự Sala Admin/Firebase. Không cấp quyền service_role trực tiếp, không dùng chung cơ sở dữ liệu vận hành hoặc JWT tùy tiện.
- Quản lý báo giá/giá hợp đồng được duyệt, booking theo đoàn và lịch thay ca, trạng thái giữ phòng, chính sách thanh toán/công nợ và hóa đơn do bộ phận kế toán/HĐĐT hợp lệ xử lý. Không tự cam kết tín dụng, Net 30/90 hoặc tự phát hành hóa đơn. Chỉ port hồ sơ sau khi đồng ý và đã xác minh tổ chức, định danh, quyền truy cập.
- Kiến trúc API hợp đồng trước, feature flags OFF. Không tạo thêm dự án cloud, thay nhà cung cấp Auth hay sửa HotelCare/Sala integration trong bước này. Chọn cơ chế Auth và lưu trữ phù hợp sau khi xác minh nguồn authoritative, mô hình vai trò, dữ liệu/chi phí và consent.
- Tiêu chí nghiệm thu: guest không tài khoản đặt phòng được; tenant A không xem hồ sơ/giá/hoá đơn tenant B; thay đổi/hết hạn quyền thực thi ở server; mọi tổng tiền đối soát với HotelCare; thao tác destructive/financial được xác nhận; tắt feature flag an toàn.
