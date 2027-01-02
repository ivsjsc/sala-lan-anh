# E30 — cập nhật nghiệm thu tích hợp chỉ đọc (TEST)

Phạm vi: dữ liệu PMS giả lập, đường truyền TEST tách biệt. Đây là tóm tắt kết quả, không phải bằng chứng nghiệm thu production hay cấu hình triển khai. Không chứa dữ liệu khách, thông tin xác thực, đường dẫn hạ tầng, định danh môi trường hoặc log nguyên bản.

| Hạng mục | Kết quả và giới hạn |
|---|---|
| R1 — phân quyền | Đã kiểm chứng trên giao diện TEST cô lập: từ chối truy cập khác cơ sở và phiên đã thu hồi; kiểm soát cập nhật đồng thời. |
| R2 — kiểm tra catalog | Đã đối chiếu dữ liệu PMS TEST với HTTPS và UI qua luồng truyền thực tế; đầy đủ trang, dữ liệu thuế/tổng tiền, điều kiện dừng bán. Dữ liệu không phải tồn phòng thực tế. |
| R3 — vòng đời quyền đọc | Đã kiểm chứng giao diện đối với khóa cũ sau xoay, khóa hiện hành sau khi hết hạn, khôi phục quyền đọc, thu hồi từng quyền độc lập và thu hồi cả hai. Khi xác thực lỗi, bản chụp catalog không được giữ lại; quyền còn hiệu lực không bị ảnh hưởng. |
| R4 — gián đoạn và dừng | Đã quan sát WSS mất/kết nối lại, UI lỗi mà không giữ catalog, ngắt trong lúc đọc và từ chối phản hồi muộn. Cách ly riêng egress backend trên hạ tầng hosted chưa được xác minh; **R4 NOT VERIFIED**. Không suy diễn đảm bảo trên mọi instance toàn cầu. |
| Kết thúc phiên | Admin TEST trở về OFF, không catalog; phiên xác thực tạm bị vô hiệu, quyền đọc được thu hồi. Bản triển khai QA được phục hồi. |

Phát hành production/LIVE, ghi đặt phòng, thanh toán và OTA vẫn **NO-GO**. Không có yêu cầu chạy lại các ca đã chứng minh khi không có thay đổi ảnh hưởng.

## Candidate mã nguồn công khai

`e30-native-guard.mjs` tách các kiểm tra chung an toàn từ hành vi nghiệm thu: khóa STAGING, revision/source, request correlation và không gian trạng thái riêng. Cấu hình endpoint, mapping, tài nguyên và dữ liệu TEST phải do triển khai QA riêng cấp từ server. Mô-đun này là tham chiếu server-side chưa nối vào Worker production hay entrypoint công khai, không chứa adapter đầy đủ hoặc cơ chế phát hành. Các bổ sung UI trong `e30-editor.mjs` hiển thị dấu vết nguồn/thời gian và không hiển thị snapshot hết hạn khi được backend cung cấp metadata.

Kiểm thử cục bộ của candidate: `node --test infra/pms-stage/e30-native-guard.test.mjs` **7/7 PASS** bằng response giả lập không dùng mạng; cùng `e30-qa.test.mjs` và `core.test.mjs` tổng **17/17 PASS**. `node --check infra/pms-stage/e30-editor.mjs` PASS. Không khởi động phiên QA mới hoặc thay đổi hạ tầng để tạo commit này. Không công bố quyền truy cập, mã triển khai riêng hoặc bằng chứng thô.
