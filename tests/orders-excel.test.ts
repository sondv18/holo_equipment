// SPDX-License-Identifier: GPL-3.0-or-later
// Excel đơn hàng hằng ngày: tùy chọn trong Sao lưu, mặc định bật, giữ 5 bản gần nhất.
// HOLO Equipment: đơn thuê có phát sinh trong ngày + thiết bị thuê + phiếu thu chi trong ngày.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { Client, DAY, book, createCustomer, createMachine, createMachineType, idem, inspection, makeEnv, openShift, type TestEnv } from './helpers.ts';
import { exportOrdersExcel, ordersExcelDir, runDailyOrdersExcel } from '../apps/server/src/application/ordersExcel.ts';

let env: TestEnv;
let admin: Client;
// exceljs là phụ thuộc của apps/server, nạp từ đó để đọc lại file đã xuất.
const ExcelJS = createRequire(new URL('../apps/server/package.json', import.meta.url))('exceljs') as typeof import('exceljs');

beforeEach(async () => {
  env = await makeEnv();
  admin = await Client.login(env);
});
afterEach(async () => {
  await env.close();
});

/** Đặt máy xúc 2 ngày, thu đủ cọc tiền mặt, bàn giao máy ngay trong ngày. */
async function rentOne() {
  const typeId = (await createMachineType(admin)).id;
  const mach = await createMachine(admin, typeId, 'KX-0001');
  const kh = await createCustomer(admin, 'Công ty Xây dựng An Phú', { phone: '0901234567' });
  const r = (await book(admin, [[mach.id, 1]], kh.id, env.clock.now, env.clock.now + 2 * DAY)).json();
  await openShift(admin);
  await admin.ok('POST', `/rentals/${r.id}/payments`, { kind: 'deposit', method: 'cash', amountMinor: r.depositRequiredMinor, idempotencyKey: idem() });
  const lines = r.lines.map((l: any) => ({ lineId: l.id, ...inspection(l.assetMeterHours ?? 0) }));
  const h = await admin.ok<any>('POST', `/rentals/${r.id}/handover`, { lines, docsVerified: true, clientKey: idem() });
  return { rental: h, mach };
}

describe('Excel đơn hàng hằng ngày', () => {
  it('mặc định bật; hôm nay chưa xuất, qua ngày xuất đúng 1 file có đơn thuê, thiết bị, phiếu thu; chạy lại không xuất trùng', async () => {
    const settings = await admin.ok<any>('GET', '/settings');
    expect(settings.backupOrdersExcel).toBe(true);
    const { rental, mach } = await rentOne();
    expect(await runDailyOrdersExcel(env.ctx)).toEqual([]); // ngày đang làm chưa xuất
    env.clock.now += DAY;
    expect(await runDailyOrdersExcel(env.ctx)).toEqual(['DonHang_2026-12-14.xlsx']);
    expect(await runDailyOrdersExcel(env.ctx)).toEqual([]);

    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(path.join(ordersExcelDir(env.ctx), 'DonHang_2026-12-14.xlsx'));
    const orders = wb.getWorksheet('Đơn thuê')!;
    expect(orders.rowCount).toBe(2);
    const o = orders.getRow(2);
    expect(o.getCell(1).value).toBe(rental.code);
    expect(o.getCell(2).value).toBe('Đang thuê');
    expect(o.getCell(3).value).toBe('Công ty Xây dựng An Phú');
    expect(o.getCell(4).value).toBe('0901234567');
    expect(o.getCell(11).value).toBe('Nhận tại cửa hàng');
    expect(o.getCell(12).value).toBe(rental.money.baseMinor);
    expect(o.getCell(16).value).toBe(rental.money.totalMinor);
    expect(o.getCell(17).value).toBe(0); // chưa thanh toán tiền thuê
    expect(o.getCell(19).value).toBe(5_000_000); // đang giữ cọc
    const lines = wb.getWorksheet('Thiết bị thuê')!;
    expect(lines.rowCount).toBe(2);
    expect(lines.getRow(2).getCell(2).value).toBe(mach.code);
    expect(lines.getRow(2).getCell(3).value).toContain('Máy xúc test');
    expect(lines.getRow(2).getCell(4).value).toBe(1);
    expect(lines.getRow(2).getCell(12).value).toBe('Tại công trình');
    const pays = wb.getWorksheet('Phiếu thu chi')!;
    expect(pays.rowCount).toBe(2);
    expect([5, 6, 7].map((c) => pays.getRow(2).getCell(c).value)).toEqual(['Thu cọc', 'Tiền mặt', 5_000_000]);
  });

  it('đơn lập hôm trước, ngày sau chỉ thu tiền vẫn có trong file ngày sau', async () => {
    const { rental } = await rentOne();
    env.clock.now += DAY;
    admin = await Client.login(env);
    await openShift(admin).catch(() => undefined);
    await admin.ok('POST', `/rentals/${rental.id}/payments`, { kind: 'payment', method: 'bank_transfer', amountMinor: 500_000, idempotencyKey: idem() });
    env.clock.now += DAY;
    expect(await runDailyOrdersExcel(env.ctx)).toEqual(['DonHang_2026-12-14.xlsx', 'DonHang_2026-12-15.xlsx']);
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(path.join(ordersExcelDir(env.ctx), 'DonHang_2026-12-15.xlsx'));
    expect(wb.getWorksheet('Đơn thuê')!.rowCount).toBe(1); // không phát sinh trên đơn: chỉ có tiêu đề
    const pays = wb.getWorksheet('Phiếu thu chi')!;
    expect(pays.rowCount).toBe(2);
    expect([3, 5, 6, 7].map((c) => pays.getRow(2).getCell(c).value)).toEqual([rental.code, 'Thu tiền thuê', 'Chuyển khoản', 500_000]);
  });

  it('API liệt kê và tải về; nhân viên không có quyền; tên file lạ bị chặn', async () => {
    const { mach } = await rentOne();
    env.clock.now += DAY;
    await runDailyOrdersExcel(env.ctx);
    admin = await Client.login(env); // phiên cũ hết hạn sau khi đồng hồ qua ngày
    const list = await admin.ok<any>('GET', '/admin/orders-excel');
    expect(list.enabled).toBe(true);
    expect(list.keep).toBe(5);
    expect(list.items.map((f: any) => f.name)).toEqual(['DonHang_2026-12-14.xlsx']);
    const dl = await admin.get('/admin/orders-excel/DonHang_2026-12-14.xlsx/download');
    expect(dl.statusCode).toBe(200);
    expect(dl.headers['content-type']).toContain('spreadsheetml');
    expect((await admin.get('/admin/orders-excel/..%2Fequipment.db/download')).statusCode).toBe(422);
    await admin.ok('POST', '/admin/users', { username: 'nhanvien', fullName: 'Nhân viên', role: 'agent', password: 'nhanvien123', branchId: mach.branchId });
    const agent = await Client.login(env, 'nhanvien', 'nhanvien123');
    expect((await agent.get('/admin/orders-excel')).statusCode).toBe(403);
  });

  it('giữ 5 bản gần nhất, cả ở thư mục sao lưu ngoài', async () => {
    const ext = path.join(env.dir, 'usb');
    env.ctx.setSetting('backupExternalDir', ext);
    await rentOne();
    const dir = ordersExcelDir(env.ctx);
    fs.mkdirSync(path.join(ext, 'excel'), { recursive: true });
    for (let d = 1; d <= 6; d++) {
      const n = `DonHang_2026-12-0${d}.xlsx`;
      fs.writeFileSync(path.join(dir, n), 'x');
      fs.writeFileSync(path.join(ext, 'excel', n), 'x');
    }
    fs.writeFileSync(path.join(dir, 'ghi-chu.txt'), 'không phải file Excel đơn, không được xóa');
    expect(await exportOrdersExcel(env.ctx, '20261214')).toBe('DonHang_2026-12-14.xlsx');
    const kept = fs.readdirSync(dir).filter((f) => f.startsWith('DonHang_')).sort();
    expect(kept).toEqual(['DonHang_2026-12-03.xlsx', 'DonHang_2026-12-04.xlsx', 'DonHang_2026-12-05.xlsx', 'DonHang_2026-12-06.xlsx', 'DonHang_2026-12-14.xlsx']);
    expect(fs.readdirSync(path.join(ext, 'excel')).sort()).toEqual(kept);
    expect(fs.existsSync(path.join(dir, 'ghi-chu.txt'))).toBe(true);
  });

  it('ngày không có đơn không tạo file; tắt tùy chọn thì không xuất', async () => {
    expect(await exportOrdersExcel(env.ctx, '20261214')).toBeNull();
    const s = await admin.ok<any>('GET', '/settings');
    await admin.ok('PUT', '/settings', { ...s, backupOrdersExcel: false, timezone: undefined, sessionIdleHours: 12 }); // helpers đặt 24*60 giờ cho test, vượt giới hạn form
    expect((await admin.ok<any>('GET', '/settings')).backupOrdersExcel).toBe(false);
    await rentOne();
    env.clock.now += DAY;
    expect(await runDailyOrdersExcel(env.ctx)).toEqual([]);
    expect(fs.readdirSync(ordersExcelDir(env.ctx))).toEqual([]);
  });
});
