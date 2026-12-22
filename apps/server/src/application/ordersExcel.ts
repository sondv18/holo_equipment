// SPDX-License-Identifier: GPL-3.0-or-later
// Xuất Excel danh sách đơn hằng ngày, cất cạnh bản sao lưu (tùy chọn trong Sao lưu, mặc định bật).
// File Excel đọc được bằng Excel/Google Sheets mà không cần phần mềm: phòng khi máy hỏng hoặc cần đối chiếu nhanh.
//
// KHUÔN CHUNG cho các app HOLO: phần riêng của từng ngành chỉ là hàm dailyOrderSheets() bên dưới
// (đơn là gì, cột nào). Phần còn lại (lịch xuất, tên file, giữ 5 bản, chép ra thư mục ngoài, tải về) giữ nguyên.
import fs from 'node:fs';
import path from 'node:path';
import { LINE_STATUS_LABELS, PAYMENT_KIND_LABELS, RENTAL_STATUS_LABELS, businessDate, zonedDateToEpoch } from '@equipment/shared';
import type { AppContext } from '../core/context.ts';
import { badRequest, notFound } from '../core/errors.ts';
import type { Row } from '../db/database.ts';
import { backupDir, externalBackupDir } from './backup.ts';
import { sheetToXlsx } from './io.ts';
import type { Sheet } from './reports.ts';

/** Số file Excel giữ lại (mỗi nơi lưu). */
export const ORDERS_EXCEL_KEEP = 5;
/** Khi máy tắt nhiều ngày, lúc bật lại xuất bù tối đa từng này ngày gần nhất. */
const CATCH_UP_DAYS = ORDERS_EXCEL_KEEP;
const PREFIX = 'DonHang_';
const NAME_RE = /^DonHang_\d{4}-\d{2}-\d{2}\.xlsx$/;

export function ordersExcelEnabled(ctx: AppContext): boolean {
  return ctx.getSetting<boolean>('backupOrdersExcel', true);
}

export function ordersExcelDir(ctx: AppContext): string {
  const d = path.join(backupDir(ctx), 'excel');
  fs.mkdirSync(d, { recursive: true });
  return d;
}

const dashed = (day: string) => `${day.slice(0, 4)}-${day.slice(4, 6)}-${day.slice(6, 8)}`;
const fileName = (day: string) => `${PREFIX}${dashed(day)}.xlsx`;

/** Ngày kinh doanh (YYYYMMDD) cách hôm nay `back` ngày, theo múi giờ cửa hàng. */
function dayBefore(ctx: AppContext, back: number): string {
  const tz = ctx.tz();
  const today = zonedDateToEpoch(businessDate(ctx.now(), tz), tz);
  // Lùi từng ngày theo giờ cửa hàng (an toàn với giờ mùa hè): lấy giữa trưa ngày trước rồi tính lại ngày.
  return businessDate(today - back * 86400_000 + 12 * 3600_000, tz);
}

/** Khoảng giờ [00:00, 24:00) của một ngày kinh doanh theo múi giờ cửa hàng (an toàn với giờ mùa hè). */
function dayRange(ctx: AppContext, day: string): [number, number] {
  const tz = ctx.tz();
  const from = zonedDateToEpoch(day, tz);
  return [from, zonedDateToEpoch(businessDate(from + 36 * 3600_000, tz), tz)];
}

const METHOD: Record<string, string> = { cash: 'Tiền mặt', bank_transfer: 'Chuyển khoản', card: 'Thẻ', internal: 'Nội bộ' };
const label = (m: Record<string, string>, v: unknown) => m[v as string] ?? String(v ?? '');

/**
 * PHẦN RIÊNG TỪNG APP: các trang tính cho đơn của một ngày kinh doanh.
 * HOLO Equipment (cho thuê thiết bị): không có cột ngày kinh doanh nên tính theo giờ 00:00–24:00 của cửa hàng.
 * - Đơn thuê: đơn có phát sinh trong ngày (lập đơn, giao máy, nhận lại, quyết toán hoặc hủy), mỗi đơn một dòng với số tiền hiện tại.
 * - Thiết bị thuê: các dòng thiết bị của những đơn đó.
 * - Phiếu thu chi: tiền cọc, tiền thuê, hoàn tiền... lập trong ngày (cái làm ra tiền trong ngày).
 */
export function dailyOrderSheets(ctx: AppContext, day: string): Sheet[] {
  const sid = ctx.storeId();
  const [from, to] = dayRange(ctx, day);
  const inDay = (col: string) => `(${col} >= ? AND ${col} < ?)`;
  const rentals = ctx.db.all<Row>(
    `SELECT r.*, c.name AS customer_name, c.phone AS customer_phone, b.name AS branch_name, u.full_name AS created_by_name,
       (SELECT COALESCE(SUM(amount_minor),0) FROM rental_charges WHERE rental_id = r.id AND voided_at IS NULL) AS charges_minor,
       (SELECT COALESCE(SUM(CASE kind WHEN 'payment' THEN amount_minor WHEN 'deposit_apply' THEN amount_minor WHEN 'to_debt' THEN amount_minor WHEN 'refund' THEN -amount_minor ELSE 0 END),0) FROM rental_payments WHERE rental_id = r.id) AS paid_minor,
       (SELECT COALESCE(SUM(CASE kind WHEN 'deposit' THEN amount_minor WHEN 'deposit_refund' THEN -amount_minor WHEN 'deposit_apply' THEN -amount_minor ELSE 0 END),0) FROM rental_payments WHERE rental_id = r.id) AS deposit_held
     FROM rentals r JOIN customers c ON c.id = r.customer_id JOIN branches b ON b.id = r.branch_id JOIN users u ON u.id = r.created_by
     WHERE r.store_id = ? AND (${inDay('r.created_at')} OR ${inDay('r.actual_start_at')} OR ${inDay('r.actual_end_at')} OR ${inDay('r.closed_at')} OR ${inDay('r.cancelled_at')})
     ORDER BY r.created_at`,
    sid,
    ...Array<number[]>(5)
      .fill([from, to])
      .flat(),
  );
  const ids = rentals.map((r) => r.id as string);
  const lines = ids.length
    ? ctx.db.all<Row>(
        `SELECT r.code, a.code AS asset_code, t.name AS type_name, a.brand, a.model, l.status, l.qty, l.qty_returned, l.qty_lost, l.qty_damaged,
                l.rate_day_minor, l.base_minor, l.handed_at, l.returned_at
         FROM rental_lines l JOIN rentals r ON r.id = l.rental_id JOIN assets a ON a.id = l.asset_id JOIN asset_types t ON t.id = l.type_id
         WHERE l.rental_id IN (${ids.map(() => '?').join(',')}) ORDER BY r.created_at, l.seq`,
        ...ids,
      )
    : [];
  const pays = ctx.db.all<Row>(
    `SELECT p.doc_no, p.created_at, p.kind, p.method, p.amount_minor, p.note, r.code, c.name AS customer_name, u.full_name AS created_by_name
     FROM rental_payments p JOIN rentals r ON r.id = p.rental_id JOIN customers c ON c.id = r.customer_id JOIN users u ON u.id = p.created_by
     WHERE p.store_id = ? AND ${inDay('p.created_at')} ORDER BY p.created_at`,
    sid,
    from,
    to,
  );
  return [
    {
      title: 'Đơn thuê',
      columns: [
        { key: 'code', header: 'Mã đơn' },
        { key: 'status', header: 'Trạng thái' },
        { key: 'customer', header: 'Khách hàng' },
        { key: 'phone', header: 'Điện thoại' },
        { key: 'branch', header: 'Chi nhánh' },
        { key: 'createdAt', header: 'Giờ lập', type: 'datetime' },
        { key: 'startAt', header: 'Thuê từ', type: 'datetime' },
        { key: 'endAt', header: 'Thuê đến', type: 'datetime' },
        { key: 'actualStartAt', header: 'Giao máy', type: 'datetime' },
        { key: 'actualEndAt', header: 'Nhận lại', type: 'datetime' },
        { key: 'site', header: 'Giao tới' },
        { key: 'base', header: 'Tiền thuê', type: 'money' },
        { key: 'transport', header: 'Phí vận chuyển', type: 'money' },
        { key: 'charges', header: 'Phụ phí', type: 'money' },
        { key: 'discount', header: 'Giảm giá', type: 'money' },
        { key: 'total', header: 'Tổng tiền', type: 'money' },
        { key: 'paid', header: 'Đã thanh toán', type: 'money' },
        { key: 'balance', header: 'Còn lại', type: 'money' },
        { key: 'deposit', header: 'Đang giữ cọc', type: 'money' },
        { key: 'staff', header: 'Người lập' },
        { key: 'note', header: 'Ghi chú' },
      ],
      rows: rentals.map((r) => {
        const total = (r.base_minor as number) + (r.transport_minor as number) + (r.charges_minor as number) - (r.discount_minor as number);
        return {
          code: r.code,
          status: label(RENTAL_STATUS_LABELS, r.status),
          customer: r.customer_name,
          phone: r.customer_phone ?? '',
          branch: r.branch_name,
          createdAt: r.created_at,
          startAt: r.start_at,
          endAt: r.end_at,
          actualStartAt: r.actual_start_at,
          actualEndAt: r.actual_end_at,
          site: r.delivery_mode === 'site' ? r.site_address ?? '' : 'Nhận tại cửa hàng',
          base: r.base_minor,
          transport: r.transport_minor,
          charges: r.charges_minor,
          discount: r.discount_minor,
          total,
          paid: r.paid_minor,
          balance: total - (r.paid_minor as number),
          deposit: r.deposit_held,
          staff: r.created_by_name,
          note: r.status === 'cancelled' ? r.cancel_reason ?? '' : r.note ?? '',
        };
      }),
    },
    {
      title: 'Thiết bị thuê',
      columns: [
        { key: 'code', header: 'Mã đơn' },
        { key: 'assetCode', header: 'Mã thiết bị' },
        { key: 'name', header: 'Thiết bị' },
        { key: 'qty', header: 'Số lượng', type: 'number' },
        { key: 'returned', header: 'Đã trả', type: 'number' },
        { key: 'lost', header: 'Mất', type: 'number' },
        { key: 'damaged', header: 'Hư hỏng', type: 'number' },
        { key: 'rateDay', header: 'Giá ngày', type: 'money' },
        { key: 'base', header: 'Tiền thuê', type: 'money' },
        { key: 'handedAt', header: 'Giao máy', type: 'datetime' },
        { key: 'returnedAt', header: 'Nhận lại', type: 'datetime' },
        { key: 'status', header: 'Trạng thái' },
      ],
      rows: lines.map((l) => ({
        code: l.code,
        assetCode: l.asset_code,
        name: [l.type_name, l.brand, l.model].filter(Boolean).join(' '),
        qty: l.qty,
        returned: l.qty_returned,
        lost: l.qty_lost,
        damaged: l.qty_damaged,
        rateDay: l.rate_day_minor,
        base: l.base_minor,
        handedAt: l.handed_at,
        returnedAt: l.returned_at,
        status: label(LINE_STATUS_LABELS, l.status),
      })),
    },
    {
      title: 'Phiếu thu chi',
      columns: [
        { key: 'docNo', header: 'Số phiếu' },
        { key: 'at', header: 'Giờ', type: 'datetime' },
        { key: 'code', header: 'Mã đơn' },
        { key: 'customer', header: 'Khách hàng' },
        { key: 'kind', header: 'Loại' },
        { key: 'method', header: 'Hình thức' },
        { key: 'amount', header: 'Số tiền', type: 'money' },
        { key: 'staff', header: 'Người lập' },
        { key: 'note', header: 'Ghi chú' },
      ],
      rows: pays.map((p) => ({
        docNo: p.doc_no,
        at: p.created_at,
        code: p.code,
        customer: p.customer_name,
        kind: label(PAYMENT_KIND_LABELS, p.kind),
        method: label(METHOD, p.method),
        amount: p.amount_minor,
        staff: p.created_by_name,
        note: p.note ?? '',
      })),
    },
  ];
}

function prune(dir: string): void {
  const files = fs
    .readdirSync(dir)
    .filter((f) => NAME_RE.test(f))
    .sort()
    .reverse();
  for (const f of files.slice(ORDERS_EXCEL_KEEP)) fs.rmSync(path.join(dir, f), { force: true });
}

/** Ghi file Excel của một ngày (ghi đè nếu đã có). Ngày không có đơn thì không tạo file. Trả tên file hoặc null. */
export async function exportOrdersExcel(ctx: AppContext, day: string): Promise<string | null> {
  const sheets = dailyOrderSheets(ctx, day);
  if (sheets.every((s) => s.rows.length === 0)) return null;
  const name = fileName(day);
  const buf = await sheetToXlsx(ctx, sheets);
  const dir = ordersExcelDir(ctx);
  fs.writeFileSync(path.join(dir, name), buf);
  prune(dir);
  const ext = externalBackupDir(ctx);
  if (ext) {
    try {
      const extDir = path.join(ext, 'excel');
      fs.mkdirSync(extDir, { recursive: true });
      fs.copyFileSync(path.join(dir, name), path.join(extDir, name));
      prune(extDir);
    } catch (e) {
      ctx.setMeta('last_orders_excel_error', (e as Error).message);
    }
  }
  return name;
}

/**
 * Gọi định kỳ (cùng nhịp sao lưu hằng ngày). Xuất các ngày đã kết thúc chưa xuất, tối đa CATCH_UP_DAYS ngày gần nhất.
 * Ngày hôm nay chưa xuất vì còn đang bán.
 */
export async function runDailyOrdersExcel(ctx: AppContext): Promise<string[]> {
  if (!ordersExcelEnabled(ctx)) return [];
  const yesterday = dayBefore(ctx, 1);
  const last = ctx.getMeta('orders_excel_last_day') ?? '';
  if (last >= yesterday) return [];
  const done: string[] = [];
  for (let back = CATCH_UP_DAYS; back >= 1; back--) {
    const day = dayBefore(ctx, back);
    if (day <= last) continue;
    const name = await exportOrdersExcel(ctx, day);
    if (name) done.push(name);
  }
  ctx.setMeta('orders_excel_last_day', yesterday);
  return done;
}

export function listOrdersExcel(ctx: AppContext) {
  const dir = ordersExcelDir(ctx);
  return fs
    .readdirSync(dir)
    .filter((f) => NAME_RE.test(f))
    .sort()
    .reverse()
    .map((f) => {
      const st = fs.statSync(path.join(dir, f));
      return { name: f, size: st.size, createdAt: st.mtimeMs };
    });
}

export function readOrdersExcel(ctx: AppContext, name: string): Buffer {
  if (!NAME_RE.test(name)) throw badRequest('Tên file không hợp lệ');
  const f = path.join(ordersExcelDir(ctx), name);
  if (!fs.existsSync(f)) throw notFound('File');
  return fs.readFileSync(f);
}
