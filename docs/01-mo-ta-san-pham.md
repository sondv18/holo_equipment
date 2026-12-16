# 01 · Mô tả sản phẩm — HOLO Equipment

**HOLO Equipment** — phần mềm quản lý cửa hàng **cho thuê máy móc, dụng cụ** (máy xúc mini, máy đầm, máy
khoan, máy phát, máy nén, giàn giáo, cốp pha…): từ báo giá, giữ lịch thiết bị, nhận cọc và giấy tờ, ký
hợp đồng, giao tận công trình có phí vận chuyển, biên bản bàn giao có đồng hồ giờ máy, theo dõi thiết bị
tại công trình (gia hạn, đổi máy, bảo trì tại chỗ, trả từng phần), nhận lại có kiểm tra hỏng / mất, tính
phụ phí (trễ, vượt giờ máy, nhiên liệu, bồi thường), quyết toán cọc; tới bảo dưỡng định kỳ theo giờ máy
hoặc ngày (tự khóa lịch khi đến hạn), sửa chữa, khóa thiết bị không đạt an toàn, khấu hao và lợi nhuận
từng tài sản.

Thuộc bộ sản phẩm HOLO (dựng từ khuôn HOLO CarRental, gốc HOLO POS): chạy **offline trên một máy Windows**
hoặc **trên VPS** (nhiều máy / điện thoại qua mạng), giao diện Việt / Anh, sáng / tối, mã nguồn mở
GPL-3.0-or-later. Bản này là **khuôn cho HOLO Event** (cho thuê đồ sự kiện: nhiều dòng, hàng số lượng,
giao tận nơi).

## Lõi dùng chung: lịch tài sản cho thuê
| Khái niệm lõi | Ở ngành thiết bị | Ở ngành khác (ví dụ) |
|---|---|---|
| **Tài sản theo serial** (`assets`, `quantity = 1`) | Máy xúc, máy phát có số serial | Xe, máy chiếu, váy cưới |
| **Tài sản theo số lượng** (`assets.quantity`) | 500 bộ giàn giáo, 300 m² cốp pha | Bàn ghế, khăn trải, đèn sự kiện |
| **Loại tài sản + bảng giá** (`asset_types`) giờ / ngày / tuần, cọc mỗi đơn vị | Loại thiết bị, công suất | Mẫu trang phục, gói sự kiện |
| **Giấy tờ có hạn** (`asset_documents`) | Kiểm định an toàn, bảo hành | Đăng kiểm, bảo hiểm |
| **Giữ lịch chống trùng theo số lượng** (`asset_holds.qty`) + thời gian chuẩn bị | Kiểm tra, vệ sinh giữa hai đơn | Giặt ủi, dựng / tháo |
| **Đơn nhiều dòng** (`rental_lines`) báo giá → đặt → đang thuê → nhận lại → quyết toán | Hợp đồng thuê thiết bị | Phiếu thuê đồ sự kiện |
| **Biên bản giao / nhận theo dòng** có chỉ số, phụ kiện, ảnh | Giờ máy, nhiên liệu, hỏng / mất | Số lượng, hư hỏng |
| **Tiền cọc + giấy tờ giữ** | CCCD, giấy phép kinh doanh, thư bảo lãnh | CCCD |
| **Phụ phí** trễ / vượt mức / hư hỏng / mất | Trễ giờ, vượt giờ máy, nhiên liệu, bồi thường | Trễ ngày, hư hỏng |
| **Bảo dưỡng khóa lịch** (định kỳ tự động, sửa chữa) | Theo giờ máy hoặc ngày | Vệ sinh, sửa chữa |
| **Giao tận nơi** có phí vận chuyển | Giao tận công trình | Giao tận địa điểm sự kiện |

## Quy trình một đơn thuê
1. **Báo giá** (không giữ lịch) → hoặc **Đặt thiết bị** (giữ lịch từng dòng, đủ số lượng mới lưu được).
   Một đơn nhiều dòng: máy theo serial và hàng theo số lượng; giao tận công trình tính phí vận chuyển
   theo km và số chuyến.
2. **Thu cọc** (mỗi đơn vị theo loại), nhận **giấy tờ giữ**, in **hợp đồng**.
3. **Bàn giao**: kiểm tra giấy tờ người nhận, kiểm định còn hạn, máy không đến hạn bảo dưỡng, đủ cọc;
   lập **biên bản** từng dòng (giờ máy, nhiên liệu, phụ kiện, tình trạng, ảnh). Thiếu điều kiện thì
   quản lý duyệt bằng PIN; máy không đạt an toàn / đang sửa thì không giao được.
4. Tại công trình: **gia hạn** (nếu lịch còn đủ), **đổi máy** (nhận máy cũ + giao máy mới, máy cũ tự
   vào sửa), **bảo trì tại chỗ** (ghi chi phí cửa hàng, phí thu khách nếu có), **sự cố**.
5. **Nhận lại** (được trả từng phần): ghi số trả, số hỏng, số mất từng dòng; hệ thống tự tính phí trễ,
   vượt giờ máy, nhiên liệu thiếu, bồi thường mất; hỏng thì tự lập phiếu sửa khóa đúng số lượng.
6. **Quyết toán**: cấn trừ cọc, hoàn phần cọc dư hoặc thu thêm / ghi công nợ, trả giấy tờ, đóng đơn.
7. Sau khi đóng đơn chỉ **điều chỉnh bằng chứng từ liên kết** (có lý do, có quyền).

## Tài sản & bảo dưỡng
- Thiết bị theo serial: đồng hồ giờ máy, nhiên liệu, kỳ bảo dưỡng theo giờ máy / ngày — **đến hạn thì hệ
  thống tự lập phiếu bảo dưỡng và khóa lịch**; đặt máy qua kỳ bảo dưỡng cần quản lý duyệt.
- Kiểm định an toàn có hạn; thiếu / hết hạn trước giờ trả thì cảnh báo, cần duyệt khi giao.
- **Khóa không đạt an toàn** (kỹ thuật): không đặt, không giao tới khi mở khóa có lý do.
- Hàng theo số lượng: nhập thêm / ghi giảm tồn có lý do; mất, hủy sau sửa tự ghi giảm.
- Phiếu sửa chữa ghi tiền công, phụ tùng thay thế; báo cáo **chi phí bảo dưỡng, khấu hao, lợi nhuận và
  công suất (đơn vị·giờ)** từng tài sản.

## Kiểm soát chung
- Phân quyền theo **vai trò** (chủ, quản lý, nhân viên cho thuê, kỹ thuật) và **chi nhánh**.
- Sửa / hủy / giảm giá / điều chỉnh / khóa an toàn / ghi giảm tồn đều ghi **ai, lúc nào, lý do**.
- Chống bấm trùng: khóa idempotency cho tạo đơn, bàn giao, nhận lại, thu chi, quyết toán.
- Tìm kiếm, lọc, **xuất Excel / CSV**; **sao lưu** tự động + ra USB; **đối soát cuối ca** tiền mặt.

## Phạm vi theo giai đoạn
- **0.1 (bản này):** như trên.
- **0.2:** kho phụ tùng (nhập / xuất / tồn, gắn vào phiếu sửa), ca theo chi nhánh, chữ ký điện tử ở biên
  bản, gửi hợp đồng PDF, nhắc hạn kiểm định / trả thiết bị qua Zalo / SMS, bảng giá theo khách / hợp đồng
  khung, xuất hóa đơn.
- **1.0:** đặt thuê online, định vị máy, đồng bộ giờ máy từ thiết bị IoT, tách lõi lịch tài sản thành gói
  dùng chung cho HOLO Event / Costume / Library; phát hành bộ cài / Docker.

Chi tiết đặc tả ở [02-dac-ta.md](02-dac-ta.md); kế hoạch & màn hình ở [03-ke-hoach.md](03-ke-hoach.md).
