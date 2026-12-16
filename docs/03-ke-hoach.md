# 03 · Kế hoạch xây dựng — HOLO Equipment

Nguyên tắc:
- **Dựng từ khuôn HOLO CarRental** (`D:/ai_code/holo_carrental`, chỉ đọc; gốc là HOLO POS): giữ đăng
  nhập, phân quyền + PIN duyệt, i18n, giao diện sáng / tối & màu, khách hàng & công nợ, ca, thanh toán /
  VietQR, sao lưu, launcher Windows, bộ cài, Docker, CI, lõi lịch tài sản (giữ lịch, cọc, bàn giao / nhận
  lại, quyết toán).
- Đổi ngành xe → máy móc / dụng cụ: tài sản **theo serial hoặc theo số lượng**, đơn **nhiều dòng**,
  **giờ máy** thay km, **bảo dưỡng định kỳ** theo giờ máy / ngày tự khóa lịch, sửa chữa có phụ tùng,
  khóa không đạt an toàn, **khấu hao**, **giao tận công trình** có phí vận chuyển, trả từng phần, hỏng /
  mất.
- Bản này là **khuôn cho HOLO Event**: lõi (`assets` + `quantity`, `asset_holds.qty`, `rental_lines`,
  biên bản theo dòng, giao tận nơi) không gắn ngành máy móc ngoài giờ máy / nhiên liệu / kỳ bảo dưỡng.
- Mỗi giai đoạn kết thúc bằng một bản dùng được. Quy tắc theo mã `BR-xx` ở `02-dac-ta.md`; test đặt tên
  theo mã.
- Giấy phép & miễn trừ bắt buộc: `MIEN-TRU-TRACH-NHIEM.md`, `DIEU-KHOAN-BO-SUNG.md`, `SECURITY.md`,
  ô đồng ý ở màn Thiết lập lần đầu.

## Tên

| | Giá trị |
|---|---|
| Tên hiển thị | HOLO Equipment |
| Tên kỹ thuật (exe, thư mục dữ liệu, registry, mutex) | `EquipmentHoloAI` |
| Repo | GitHub `sondv18/holo_equipment` (thư mục máy `D:/ai_code/holo_equipment`) |
| Thư mục dữ liệu Windows | `%LOCALAPPDATA%\EquipmentHoloAI\data` |
| Tiền tố biến môi trường | `EQ_` (`EQ_DATA_DIR`, `EQ_WEB_DIR`, `EQ_PORT`, `EQ_MODE`, `EQ_ALLOW_LAN`, `EQ_PUBLIC_HOSTS`) |
| Khóa localStorage | `eq.` (`eq.lang`, `eq.theme`, `eq.accent`, `eq.menu`, `eq.nav`) |
| Gói | `@equipment/shared`, `@equipment/web`, `@equipment/server` |
| Cổng mặc định | 48090 (Vite dev 48091) |
| Cookie phiên | `eqsid`; tệp sao lưu `.eqbak`; CSDL `equipment.db` |

> Đã phát hành thì **không đổi tên kỹ thuật** — máy đã cài sẽ mất dữ liệu. Chỉ đổi tên hiển thị.

## Giai đoạn 0 — Dựng khung ✅
- Sao chép khung HOLO CarRental (bỏ `node_modules`, `release`, `.git`, `.devdata`), đổi tên theo bảng
  trên, 0.1.0 ở cả 4 `package.json`, cookie `eqsid`.
- Migration 0001 viết lại cho lõi thiết bị (chưa phát hành nên sửa thẳng).
- Đổi favicon / biểu tượng đăng nhập theo ngành; rà chữ sót ngành xe.

**Xong khi:** typecheck, lint, test, build qua; đăng nhập được.

## Giai đoạn 1 — Lõi thiết bị → bản 0.1 ✅

| STT | Màn hình | Quy tắc |
|---|---|---|
| 1 | Tổng quan: cần bàn giao, đến hạn trả, quá hạn, chờ quyết toán, đơn bị ảnh hưởng, máy khóa an toàn, đến hạn bảo dưỡng, kiểm định sắp hết hạn, tồn hàng số lượng | BR-02, BR-08, BR-23, BR-24 |
| 2 | Lịch thiết bị (dòng thời gian, hàng số lượng xếp làn kèm số đơn vị, bấm ô trống để đặt) | BR-02 |
| 3 | Tạo đơn: chọn giờ → thiết bị trống kèm số còn & báo giá → giỏ nhiều dòng → khách → giao tận công trình → báo giá / đặt | BR-02, BR-03, BR-04, BR-15, BR-16, BR-26 |
| 4 | Chi tiết đơn: xác nhận, sửa, hủy, thu cọc, giấy tờ giữ, bàn giao từng dòng, gia hạn, đổi máy, bảo trì tại chỗ / sự cố, nhận lại từng phần (hỏng / mất), phụ phí, quyết toán, điều chỉnh | BR-05…BR-17, BR-25, BR-28 |
| 5 | In hợp đồng / báo giá (bảng thiết bị), biên bản bàn giao, biên bản nhận lại (A4) | BR-09 |
| 6 | Thiết bị & kiểm định (serial / số lượng, nhập / ghi giảm, khóa an toàn, khấu hao); loại thiết bị & bảng giá | BR-01, BR-04, BR-08, BR-24, BR-27 |
| 7 | Bảo dưỡng & sửa chữa (định kỳ tự động, tiền công, phụ tùng, số hủy) | BR-18, BR-23 |
| 8 | Khách hàng (CCCD, mã số thuế, danh sách hạn chế) & công nợ | BR-13 |
| 9 | Ca làm việc & đối soát | BR-20 |
| 10 | Báo cáo hiệu quả từng tài sản (công suất đơn vị·giờ, doanh thu, bảo dưỡng, khấu hao, lợi nhuận), doanh thu theo ngày, dòng tiền, công nợ; Excel / CSV | BR-22, BR-27 |
| 11 | Chi nhánh, người dùng, cài đặt (thời gian chuẩn bị, ân hạn, phí vận chuyển, điều khoản, hạn mức giảm giá) | BR-16, BR-19, BR-26 |
| 12 | Dữ liệu mẫu khi thiết lập lần đầu (máy xúc, máy đầm, máy phát, giàn giáo, cốp pha, các đơn ở mọi trạng thái) | — |

**Xong khi:** một ngày làm việc chạy trọn: báo giá nhiều dòng → đặt → thu cọc → giao tận công trình →
trả từng phần có hỏng / mất, vượt giờ máy → quyết toán cấn cọc; hai người đặt phần giàn giáo cuối cùng
chỉ một người được; máy đến hạn bảo dưỡng tự khóa lịch; số liệu ca và báo cáo khớp. Test theo mã BR
(`tests/rental.test.ts`, `packages/shared/src/rental.test.ts`).

## Giai đoạn 2 → bản 0.2
1. **Kho phụ tùng**: danh mục, nhập / xuất / tồn, xuất cho phiếu sửa (bản 0.1 ghi phụ tùng ngay trong phiếu).
2. Ca theo chi nhánh (hiện một ca chung cho cả cửa hàng).
3. Chữ ký người nhận trên điện thoại / máy tính bảng ở biên bản; gửi hợp đồng PDF qua Zalo / email.
4. Nhắc hạn kiểm định, hạn trả thiết bị, đến hạn bảo dưỡng qua thông báo.
5. Bảng giá theo khách / hợp đồng khung dài hạn, giá theo tháng.
6. Ảnh lưu ra thư mục riêng (giảm dung lượng CSDL) và sao lưu kèm.

## Giai đoạn 3 → bản 1.0
- Đặt thuê online, đồng bộ giờ máy / vị trí từ thiết bị định vị, cổng thanh toán.
- Tách lõi lịch tài sản thành gói dùng chung cho HOLO Event / Costume / Library.
- Kiểm thử ở cửa hàng thật ≥ 1 tuần; phát hành Setup.exe, portable.zip, Docker.
