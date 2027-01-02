# E30 · Bàn giao gateway HotelCare cho Sala Admin

[HotelCare #11](https://github.com/ivsjsc/HotelCare/pull/11) tại [f3a8e53](https://github.com/ivsjsc/HotelCare/blob/f3a8e53adcc5c098c959d583f2a1a2ff741f2419/docs/SALA-E30-VI.md) ↔ [Sala Admin #66](https://github.com/ivsjsc/sala-lan-anh/pull/66).

**BLOCKED HTTPS từ xa.** Tại checkpoint trên, PR và [release gate E30 SaLa](https://github.com/ivsjsc/HotelCare/blob/f3a8e53adcc5c098c959d583f2a1a2ff741f2419/docs/SANDBOX-RESULTS.md#release-gates) đều ghi chưa triển khai function DEV và chưa cấp khóa. Không gọi thử domain khi chưa có bằng chứng. 44 kiểm thử PASS của PR #11 là kết quả kế thừa, gồm 8 ca HTTPS giữa hai container cô lập.

**PASS đối chiếu tĩnh mới.** Nạp [handler.ts](https://github.com/ivsjsc/HotelCare/blob/f3a8e53adcc5c098c959d583f2a1a2ff741f2419/supabase/functions/hc-sala-e30-test/handler.ts) bằng Node 24, kiểm tra project + prefix, revision và hai bộ tenantId, clientId, propertyId, credentialRef với tài liệu. Không sử dụng khóa. Chỉ dùng registry TEST sau với hai scope catalog.read và availability.read.

| TEST | tenantId | clientId | propertyId | Tham chiếu server QA |
|---|---|---|---|---|
| Aster | 10000000-0000-4000-8000-000000000001 | 30000000-0000-4000-8000-000000000001 | 20000000-0000-4000-8000-000000000001 | HC_E30_ASTER_READ |
| Birch | 10000000-0000-4000-8000-000000000002 | 30000000-0000-4000-8000-000000000002 | 20000000-0000-4000-8000-000000000002 | HC_E30_BIRCH_READ |

Base dự kiến `https://hqatlurvlmxczewbptcb.supabase.co/functions/v1/hc-sala-e30-test/api/v1`. Header X-HotelCare-Revision phải là `v1-e30.1`, revision dữ liệu 1. Chỉ GET từ backend. Function chặn Origin và chỉ cấp hai quyền đọc cố định. Không tự coi thử sai khóa là thử thiếu scope.

## Mốc đối soát cho mỗi cơ sở

Asia/Ho_Chi_Minh, [2027-01-02, 2027-01-04), limit 1 ngày, cursor 0 rồi 1 cho từng plan. Đơn vị VND đã gồm thuế 10% trên giá gốc cộng phí. BAR và BF cùng dùng một pool mỗi hạng/ngày. Tồn là số nhận từ availability.

| Ngày | Hạng | Tồn pool | Tổng BAR | Tổng BF | Trạng thái BAR / BF |
|---|---|---:|---:|---:|---|
| 02/01 | DLX | 1 | 1.155.000 | 1.287.000 | OPEN / OPEN |
| 02/01 | STD | 0 | 935.000 | 1.067.000 | SOLD_OUT / SOLD_OUT |
| 03/01 | DLX | 3 | 1.100.000 | 1.232.000 | OPEN / STOP_SELL |
| 03/01 | STD | 2 | 880.000 | 1.012.000 | OPEN / STOP_SELL |

## Điều kiện mở QA từ xa

Đề nghị chủ HotelCare duyệt một lượt operator/CI giới hạn ở function hc-sala-e30-test trên DEV, hai verifier và kho QA tương ứng, theo hợp đồng liên kết trên. Kho QA cấp riêng từng READ, chỉ mount đọc cho backend, TTL tối đa 24 giờ. Operator giữ quyền quản trị, không giao service_role hoặc quyền DB cho Admin.

Trước khi cho phép kết nối, nhận bằng chứng triển khai gồm project, function, phiên bản mã, UTC, chứng chỉ hợp lệ, đường dẫn, header revision, mã yêu cầu GET thành công và xác nhận log đã che bí mật. Không lưu bearer, verifier hoặc header xác thực trong bằng chứng. Sau đó kiểm tra riêng hai cơ sở qua Admin staging, gồm phân quyền, đối soát bảng trên, từ chối chéo, khóa sai/hết hạn, xoay/thu hồi từng khóa trên mọi instance, mất mạng và ngắt kết nối. Dừng khi 429 và tôn trọng Retry-After. Kết thúc QA bằng thu hồi cả hai khóa. Giữ LIVE, OTA, booking và thanh toán tắt.
