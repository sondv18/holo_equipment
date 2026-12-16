// SPDX-License-Identifier: GPL-3.0-or-later
// Dữ liệu mẫu để dùng thử (chọn trong màn Thiết lập lần đầu). Tên khách / giấy tờ đều là dữ liệu giả, có chữ "(mẫu)".
import type { Row } from '../db/database.ts';
import type { AppContext } from '../core/context.ts';
import { DAY_MS, HOUR_MS } from '@equipment/shared';
import { loadActor } from './auth.ts';
import { saveAsset, saveAssetDoc, saveBranch, saveType } from './assets.ts';
import { createMaintenance, ensureServiceOrders } from './maintenance.ts';
import { saveCustomer } from './partners.ts';
import { addCollateral, addPayment, createRental, getRental, handover, returnRental, settleRental } from './rentals.ts';
import { openShift } from './shifts.ts';

/** Chạy fn như thể đồng hồ đang ở thời điểm `at` (để dựng lịch sử mẫu). */
function at<T>(ctx: AppContext, t: number, fn: () => T): T {
  const old = ctx.opts.now;
  (ctx.opts as { now?: () => number }).now = () => t;
  try {
    return fn();
  } finally {
    (ctx.opts as { now?: () => number }).now = old;
  }
}

export function seedSampleData(ctx: AppContext, adminId: string): void {
  const actor = loadActor(ctx, adminId, 'seed')!;
  const now = ctx.now();
  const hourStart = now - (now % HOUR_MS);
  const main = ctx.db.get<Row>('SELECT id FROM branches WHERE store_id = ? ORDER BY code LIMIT 1', ctx.storeId())!.id as string;
  const b2 = saveBranch(ctx, actor, null, { name: 'Kho Bình Dương (mẫu)', address: null, phone: null, active: true });
  const yearMs = 365 * DAY_MS;

  const T = (name: string, o: Partial<Parameters<typeof saveType>[3]>) =>
    saveType(ctx, actor, null, {
      name,
      category: 'machine',
      tracking: 'serial',
      unit: 'cái',
      capacity: null,
      rateHourMinor: null,
      rateDayMinor: 100_000,
      rateWeekMinor: null,
      depositMinor: 0,
      hoursPerDay: null,
      extraHourFeeMinor: 0,
      lateHourFeeMinor: null,
      fuelFeePerPctMinor: 0,
      replacementCostMinor: 0,
      serviceIntervalHours: null,
      serviceIntervalDays: null,
      serviceDurationHours: 4,
      inspectionRequired: false,
      usefulLifeMonths: null,
      accessories: [],
      active: true,
      ...o,
    });
  const excavator = T('Máy xúc mini 1,7 tấn (mẫu)', {
    capacity: '1,7 tấn, gầu 0,04 m³',
    rateHourMinor: 350_000,
    rateDayMinor: 2_500_000,
    rateWeekMinor: 15_000_000,
    depositMinor: 20_000_000,
    hoursPerDay: 8,
    extraHourFeeMinor: 300_000,
    lateHourFeeMinor: 350_000,
    fuelFeePerPctMinor: 25_000,
    replacementCostMinor: 450_000_000,
    serviceIntervalHours: 250,
    serviceIntervalDays: 180,
    serviceDurationHours: 6,
    inspectionRequired: true,
    usefulLifeMonths: 96,
    accessories: ['Chìa khóa', 'Gầu 30 cm', 'Bình chữa cháy', 'Sổ tay vận hành'],
  });
  const compactor = T('Máy đầm cóc xăng (mẫu)', {
    category: 'power_tool',
    capacity: '70 kg, lực đầm 12 kN',
    rateDayMinor: 250_000,
    rateWeekMinor: 1_500_000,
    depositMinor: 3_000_000,
    hoursPerDay: 8,
    extraHourFeeMinor: 30_000,
    fuelFeePerPctMinor: 2_000,
    replacementCostMinor: 25_000_000,
    serviceIntervalHours: 100,
    serviceDurationHours: 2,
    usefulLifeMonths: 48,
    accessories: ['Can xăng 5 lít'],
  });
  const generator = T('Máy phát điện 10 kVA (mẫu)', {
    category: 'generator',
    capacity: '10 kVA, 1 pha',
    rateHourMinor: 80_000,
    rateDayMinor: 600_000,
    rateWeekMinor: 3_600_000,
    depositMinor: 5_000_000,
    hoursPerDay: 10,
    extraHourFeeMinor: 50_000,
    fuelFeePerPctMinor: 8_000,
    replacementCostMinor: 60_000_000,
    serviceIntervalHours: 200,
    serviceIntervalDays: 90,
    serviceDurationHours: 3,
    usefulLifeMonths: 60,
    accessories: ['Dây điện 20 m', 'Ổ cắm công nghiệp'],
  });
  const scaffold = T('Giàn giáo khung 1,7 m (mẫu)', {
    category: 'scaffold',
    tracking: 'bulk',
    unit: 'bộ',
    capacity: 'Khung 1,7 m + 2 chéo',
    rateDayMinor: 3_000,
    rateWeekMinor: 15_000,
    depositMinor: 50_000,
    replacementCostMinor: 450_000,
    usefulLifeMonths: 120,
    accessories: [],
  });
  const formwork = T('Cốp pha thép 1,2 × 0,5 m (mẫu)', {
    category: 'formwork',
    tracking: 'bulk',
    unit: 'tấm',
    rateDayMinor: 4_000,
    rateWeekMinor: 20_000,
    depositMinor: 60_000,
    replacementCostMinor: 650_000,
    usefulLifeMonths: 84,
  });

  const A = (typeId: string, serial: string, meter: number, o: Partial<Parameters<typeof saveAsset>[3]> = {}) =>
    saveAsset(ctx, actor, null, {
      typeId,
      branchId: main,
      serial,
      quantity: 1,
      brand: null,
      model: null,
      year: 2023,
      meterHours: meter,
      fuelPct: 100,
      purchaseCostMinor: null,
      purchasedAt: now - yearMs,
      lastServiceAt: now - 30 * DAY_MS,
      lastServiceMeter: meter,
      note: 'Thiết bị mẫu',
      ...o,
    });
  const ex1 = A(excavator, 'KX017-DEMO-0001', 1_240, { brand: 'Kubota', model: 'U17', purchaseCostMinor: 420_000_000, purchasedAt: now - 2 * yearMs });
  // Máy xúc thứ hai sắp đến hạn bảo dưỡng theo giờ máy (còn 12 giờ)
  const ex2 = A(excavator, 'KX017-DEMO-0002', 860, { brand: 'Kubota', model: 'U17', purchaseCostMinor: 450_000_000, lastServiceMeter: 622 });
  const ex3 = A(excavator, 'KX017-DEMO-0003', 300, { branchId: b2, brand: 'Kubota', model: 'U17', purchaseCostMinor: 460_000_000 });
  const cp1 = A(compactor, 'MT55-DEMO-01', 420, { brand: 'Mikasa', model: 'MT-55', purchaseCostMinor: 22_000_000 });
  const cp2 = A(compactor, 'MT55-DEMO-02', 515, { brand: 'Mikasa', model: 'MT-55', purchaseCostMinor: 22_000_000, lastServiceMeter: 410 });
  const gen1 = A(generator, 'GEN10-DEMO-01', 2_010, { brand: 'Honda', purchaseCostMinor: 55_000_000 });
  const gen2 = A(generator, 'GEN10-DEMO-02', 1_480, { brand: 'Honda', purchaseCostMinor: 55_000_000 });
  const B = (typeId: string, quantity: number, branchId = main, cost: number | null = null) =>
    saveAsset(ctx, actor, null, { typeId, branchId, serial: null, quantity, year: null, meterHours: 0, fuelPct: 100, purchaseCostMinor: cost, purchasedAt: now - yearMs, note: 'Kho mẫu' });
  const sc1 = B(scaffold, 500, main, 500 * 380_000);
  B(scaffold, 200, b2, 200 * 380_000);
  const fw1 = B(formwork, 300, main, 300 * 550_000);
  // Kiểm định an toàn máy xúc (một máy sắp hết hạn để thấy cảnh báo)
  for (const [id, exp] of [
    [ex1, now + 200 * DAY_MS],
    [ex2, now + 12 * DAY_MS],
    [ex3, now + 300 * DAY_MS],
  ] as const) {
    saveAssetDoc(ctx, actor, id, null, { docType: 'inspection', number: 'KĐ-DEMO', issuedAt: now - 160 * DAY_MS, expiresAt: exp, note: 'Trung tâm kiểm định (mẫu)' });
  }
  // Một máy phát bị khóa vì không đạt an toàn
  ctx.db.run("UPDATE assets SET state = 'unsafe', state_reason = 'Rò điện vỏ máy, chờ thay dây (mẫu)' WHERE id = ?", gen2);

  const C = (name: string, phone: string, n: string, taxCode: string | null = null) =>
    saveCustomer(ctx, actor, null, {
      name,
      phone,
      idNo: taxCode ? null : `DEMO${n}`,
      taxCode,
      address: 'Công trình mẫu, TP. Hồ Chí Minh',
      note: 'Khách mẫu',
      blacklisted: false,
      active: true,
    });
  const kh1 = C('Công ty Xây dựng An Phát (mẫu)', '0900000001', '0001', '0300000001');
  const kh2 = C('Anh Hùng, đội thợ (mẫu)', '0900000002', '0002');
  const kh3 = C('Công ty Cơ điện Minh Long (mẫu)', '0900000003', '0003', '0300000003');

  const lineIds = (rid: string) => getRental(ctx, null, rid).lines.filter((l) => l.status === 'reserved' || l.status === 'out');
  const insp = (meter: number, fuel = 100) => ({ meterHours: meter, fuelPct: fuel, accessories: [], condition: 'Hoạt động tốt', note: null, photos: [], signedBy: null });
  const handAll = (rid: string, key: string) =>
    handover(
      ctx,
      actor,
      rid,
      {
        lines: lineIds(rid).map((l) => ({ lineId: l.id, ...insp(l.tracking === 'serial' ? l.assetMeterHours : 0), accessories: l.accessories })),
        docsVerified: true,
        clientKey: key,
      },
      null,
    );
  const site = (addr: string, km: number) => ({ deliveryMode: 'site' as const, siteAddress: addr, siteDistanceKm: km, transportTrips: 2 });

  // Lịch sử: đơn tuần trước đã trả, quyết toán
  const t0 = hourStart - 9 * DAY_MS;
  at(ctx, t0 - HOUR_MS, () => openShift(ctx, actor, 0));
  const r1 = at(ctx, t0 - HOUR_MS, () =>
    createRental(ctx, actor, { lines: [{ assetId: ex1, qty: 1 }, { assetId: sc1, qty: 120 }], customerId: kh1, startAt: t0, endAt: t0 + 4 * DAY_MS, quoteOnly: false, discountMinor: 0, ...site('Lô B2, KCN Tân Bình (mẫu)', 12), clientKey: 'seed-r1-create' }, null),
  ).id;
  at(ctx, t0 - HOUR_MS / 2, () => addPayment(ctx, actor, r1, { kind: 'deposit', method: 'bank_transfer', amountMinor: 26_000_000, idempotencyKey: 'seed-r1-dep' }));
  at(ctx, t0, () => handAll(r1, 'seed-r1-ho'));
  at(ctx, t0 + 4 * DAY_MS + 2 * HOUR_MS, () => {
    const ls = lineIds(r1);
    return returnRental(ctx, actor, r1, {
      lines: ls.map((l) => ({ lineId: l.id, ...insp(l.tracking === 'serial' ? l.startMeter! + 38 : 0, 85), qty: l.tracking === 'bulk' ? l.qtyOut - 2 : l.qtyOut, qtyDamaged: l.tracking === 'bulk' ? 3 : 0, qtyLost: l.tracking === 'bulk' ? 2 : 0, damageFeeMinor: 0, needsRepair: false })),
      cleaningFeeMinor: 0,
      clientKey: 'seed-r1-ret',
    });
  });
  at(ctx, t0 + 4 * DAY_MS + 3 * HOUR_MS, () => settleRental(ctx, actor, r1, { collectMethod: 'cash', refundMethod: 'bank_transfer', idempotencyKey: 'seed-r1-settle' }));
  ctx.db.run("UPDATE shifts SET status = 'closed', closed_at = ?, expected_cash_minor = 0, counted_cash_minor = 0, diff_minor = 0 WHERE store_id = ? AND status = 'open'", t0 + 4 * DAY_MS + 4 * HOUR_MS, ctx.storeId());
  // Phiếu sửa 3 bộ giàn giáo hỏng đã xong
  ctx.db.run("UPDATE maintenance_orders SET status = 'done', done_at = ?, labor_cost_minor = 150000, cost_minor = 150000 WHERE rental_id = ? AND kind = 'repair'", t0 + 5 * DAY_MS, r1);
  ctx.db.run("UPDATE asset_holds SET status = 'released', released_at = ? WHERE source_type = 'maintenance' AND source_id IN (SELECT id FROM maintenance_orders WHERE rental_id = ?)", t0 + 5 * DAY_MS, r1);

  // Ca hiện tại
  openShift(ctx, actor, 2_000_000);
  // Đang thuê tại công trình: máy xúc + 200 bộ giàn giáo + 100 tấm cốp pha, nhận 3 ngày trước, trả sau 4 ngày
  const s2 = hourStart - 3 * DAY_MS;
  const r2 = at(ctx, s2 - HOUR_MS, () =>
    createRental(
      ctx,
      actor,
      { lines: [{ assetId: ex2, qty: 1 }, { assetId: sc1, qty: 200 }, { assetId: fw1, qty: 100 }], customerId: kh1, startAt: s2, endAt: s2 + 7 * DAY_MS, quoteOnly: false, discountMinor: 0, ...site('Nhà xưởng Long An (mẫu)', 35), clientKey: 'seed-r2-create' },
      null,
    ),
  ).id;
  at(ctx, s2 - HOUR_MS / 2, () => addPayment(ctx, actor, r2, { kind: 'deposit', method: 'bank_transfer', amountMinor: 36_000_000, idempotencyKey: 'seed-r2-dep' }));
  at(ctx, s2 - HOUR_MS / 2, () => addCollateral(ctx, actor, r2, { kind: 'business_license', description: 'Bản sao giấy phép kinh doanh có dấu (mẫu)' }));
  at(ctx, s2, () => handAll(r2, 'seed-r2-ho'));
  // Máy đầm đang thuê quá hạn
  const s3 = hourStart - 2 * DAY_MS;
  const r3 = at(ctx, s3, () =>
    createRental(ctx, actor, { lines: [{ assetId: cp1, qty: 1 }], customerId: kh2, startAt: s3, endAt: hourStart - 2 * HOUR_MS, quoteOnly: false, discountMinor: 0, deliveryMode: 'pickup', siteDistanceKm: 0, transportTrips: 0, clientKey: 'seed-r3-create' }, null),
  ).id;
  at(ctx, s3, () => addPayment(ctx, actor, r3, { kind: 'deposit', method: 'cash', amountMinor: 3_000_000, idempotencyKey: 'seed-r3-dep' }));
  at(ctx, s3, () => handAll(r3, 'seed-r3-ho'));
  // Đặt trước: giao chiều nay và tuần sau; một báo giá
  createRental(
    ctx,
    actor,
    { lines: [{ assetId: gen1, qty: 1 }, { assetId: sc1, qty: 80 }], customerId: kh3, startAt: hourStart + 4 * HOUR_MS, endAt: hourStart + 4 * HOUR_MS + 5 * DAY_MS, quoteOnly: false, discountMinor: 0, ...site('Tòa nhà văn phòng Quận 7 (mẫu)', 8), clientKey: 'seed-r4-create' },
    null,
  );
  createRental(ctx, actor, { lines: [{ assetId: cp2, qty: 1 }], customerId: kh2, startAt: hourStart + 5 * DAY_MS, endAt: hourStart + 8 * DAY_MS, quoteOnly: false, discountMinor: 0, deliveryMode: 'pickup', siteDistanceKm: 0, transportTrips: 0, clientKey: 'seed-r5-create' }, null);
  createRental(ctx, actor, { lines: [{ assetId: ex3, qty: 1 }], customerId: kh3, startAt: hourStart + 2 * DAY_MS, endAt: hourStart + 6 * DAY_MS, quoteOnly: true, discountMinor: 0, ...site('Bình Dương (mẫu)', 20), clientKey: 'seed-r6-create' }, null);
  // Lịch kiểm định định kỳ cho máy xúc
  createMaintenance(ctx, actor, { assetId: ex1, kind: 'inspection', title: 'Kiểm định an toàn định kỳ (mẫu)', qty: 1, startAt: hourStart + 3 * DAY_MS, endAt: hourStart + 3 * DAY_MS + 4 * HOUR_MS, vendor: 'Trung tâm kiểm định mẫu', estimatedCostMinor: 1_500_000 });
  // Máy đầm 2 đã chạy quá chu kỳ 100 giờ → tự tạo phiếu bảo dưỡng định kỳ, khóa lịch (BR-23)
  ensureServiceOrders(ctx);
}
