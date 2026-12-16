# HOLO Equipment — ghi chú cho Claude

- Phần mềm quản lý cửa hàng **cho thuê máy móc, dụng cụ** (máy công trình, dụng cụ cầm tay, máy phát,
  giàn giáo, cốp pha). **Bản 0.1 = Giai đoạn 1** (`docs/release-notes/v0.1.0.md`); đặc tả ở
  `docs/01-mo-ta-san-pham.md`, `docs/02-dac-ta.md` (quy tắc `BR-01…BR-28`), `docs/03-ke-hoach.md`.
- Dựng từ khuôn HOLO CarRental (`D:/ai_code/holo_carrental`, **chỉ đọc**); là **khuôn cho HOLO Event**.
  Giữ lõi không phụ thuộc ngành: `assets` (serial `quantity = 1` hoặc kho số lượng), `asset_types` (bảng
  giá, `tracking` serial / bulk), `asset_holds` (giữ lịch có `qty`), `rentals` + `rental_lines` (nhiều
  dòng, giá chốt theo dòng, `root_line_id` cho đổi máy), `rental_inspections` (theo dòng), `rental_charges`,
  `rental_payments`, `rental_collaterals`, `maintenance_orders`, `asset_qty_moves`. Mã:
  `apps/server/src/application/{holds,assets,rentals,maintenance,reports}.ts`; tính giá thuần ở
  `packages/shared/src/rental.ts` (`rentalPrice`, `lateFee`, `extraHours`, `fuelFee`, `peakLoad`,
  `transportFee`, `depreciation`, `serviceState`).
- **Chống trùng theo số lượng (BR-02)**: tổng `qty` giữ cùng lúc ≤ `assets.quantity` (quét `peakLoad`);
  kiểm tra + ghi `asset_holds` trong **cùng** `db.tx` (`BEGIN IMMEDIATE`); khoảng nửa mở + `buffer_ms`;
  `open_ended` khi thiết bị ở công trình; trả từng phần giải phóng đúng số (`releaseHold(..., qty)`).
  Đừng tách kiểm tra và ghi ra hai giao dịch.
- **Bảo dưỡng định kỳ (BR-23)**: `ensureServiceOrders` tự lập phiếu `periodic` (giữ lịch `force`) khi máy ở
  kho đến hạn theo giờ máy / ngày; gọi lúc khởi động, mỗi 15 phút, khi mở Tổng quan, sau nhận lại / đổi máy.
- Giá chốt vào từng `rental_lines`; máy chủ tự tính lại tiền. Thao tác ghi có idempotency (`client_key` /
  `Idempotency-Key`). Sửa / hủy / giảm giá / điều chỉnh / khóa an toàn / ghi giảm tồn bắt buộc lý do; đơn
  `closed` chỉ điều chỉnh bằng chứng từ (BR-17).
- Monorepo pnpm: `apps/server` (Fastify 5 + node:sqlite), `apps/web` (React 19 + Vite + Tailwind 4 +
  TanStack Query), `packages/shared` (`@equipment/shared`: zod, quyền, i18n, tính giá), `launcher` (C#),
  `installer` (NSIS).
- Tên kỹ thuật `EquipmentHoloAI`; tiền tố biến `EQ_`; cổng 48090 (Vite 48091); localStorage `eq.`; cookie
  `eqsid`; sao lưu `.eqbak`; repo `sondv18/holo_equipment`.
- Node portable: `export PATH="/d/ai_code/pos_local/.tools/node:$PATH"` (dùng `pnpm exec`, không `npx`).
- Trước khi commit: `pnpm typecheck && pnpm lint && pnpm test && pnpm build`. Test đặt tên theo mã BR
  (`tests/rental.test.ts`, `packages/shared/src/rental.test.ts`).
- i18n: khóa là câu tiếng Việt trong `t('...')`; `node scripts/i18n.mjs missing` liệt kê câu thiếu,
  `merge <file.json> <nhóm>` thêm bản dịch vào `packages/shared/src/i18n/en/rental.ts`. `tests/i18n-coverage.test.ts`
  chặn câu thiếu (cả nhãn gián tiếp: menu, trạng thái, nhóm thiết bị, điều khoản mẫu). Thông báo máy chủ
  dịch bằng mẫu `{x}` (`translateMessage`).
- Tiền số nguyên đồng; thời gian ms UTC, nhập / hiển thị theo múi giờ cửa hàng (`DateTimeInput`).
  Migration chỉ thêm mới (0001 chưa phát hành). Lỗi API `{code,message,details}`; 428 ⇒ client hỏi PIN,
  gửi lại `X-Approval-Token`.
- Giao diện: không `font-weight` 800 (dùng 700); tiếng Việt không bọc dấu nháy; hỏi lý do bằng
  `ReasonDialog` (`pages/Assets.tsx`), không dùng `window.prompt`.
- Giấy phép & miễn trừ bắt buộc: `MIEN-TRU-TRACH-NHIEM.md`, `DIEU-KHOAN-BO-SUNG.md`, `SECURITY.md`, ô đồng ý
  ở Thiết lập lần đầu. Không nhúng khóa / mật khẩu mặc định. Dữ liệu thử ở `.devdata/` (gitignore); tài
  khoản thử chỉ ghi `.devdata/test-credentials.txt`.
