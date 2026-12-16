// SPDX-License-Identifier: GPL-3.0-or-later
// Lõi tính tiền cho thuê tài sản theo thời gian (dùng chung máy chủ + giao diện báo giá).
// Mọi số tiền là số nguyên đồng; thời gian là mili-giây.

export const HOUR_MS = 3_600_000;
export const DAY_MS = 24 * HOUR_MS;
export const WEEK_MS = 7 * DAY_MS;

export interface RateCard {
  /** Giá giờ; null = không cho thuê theo giờ (giờ lẻ tính tròn 1 ngày). */
  rateHourMinor: number | null;
  rateDayMinor: number;
  /** Giá tuần; null = không có giá tuần. */
  rateWeekMinor: number | null;
}

export interface PriceBreakdown {
  totalMinor: number;
  /** Số giờ tính tiền (làm tròn lên, tối thiểu 1). */
  hours: number;
  weeks: number;
  days: number;
  extraHours: number;
  /** Số ngày dùng tính giờ máy miễn phí (làm tròn lên). */
  billedDays: number;
}

/**
 * BR-04: Giá thuê = tuần → ngày → giờ. Thời gian làm tròn lên theo giờ, tối thiểu 1 giờ.
 * Giờ lẻ không vượt giá 1 ngày (vượt thì tính 1 ngày); phần ngày + giờ lẻ không vượt giá 1 tuần.
 */
export function rentalPrice(durationMs: number, rate: RateCard): PriceBreakdown {
  if (!(durationMs > 0)) return { totalMinor: 0, hours: 0, weeks: 0, days: 0, extraHours: 0, billedDays: 0 };
  const hours = Math.max(1, Math.ceil(durationMs / HOUR_MS));
  const billedDays = Math.max(1, Math.ceil(hours / 24));
  let weeks = rate.rateWeekMinor !== null ? Math.floor(hours / 168) : 0;
  const rem = hours - weeks * 168;
  let days = Math.floor(rem / 24);
  let extraHours = rem % 24;
  let hourCost = 0;
  if (extraHours > 0) {
    if (rate.rateHourMinor === null || extraHours * rate.rateHourMinor >= rate.rateDayMinor) {
      days += 1;
      extraHours = 0;
    } else {
      hourCost = extraHours * rate.rateHourMinor;
    }
  }
  let tail = days * rate.rateDayMinor + hourCost;
  if (rate.rateWeekMinor !== null && tail >= rate.rateWeekMinor) {
    weeks += 1;
    days = 0;
    extraHours = 0;
    tail = 0;
  }
  const totalMinor = weeks * (rate.rateWeekMinor ?? 0) + tail;
  return { totalMinor, hours, weeks, days, extraHours, billedDays };
}

/** BR-06: Phí trả trễ. Trong thời gian ân hạn thì 0; quá ân hạn tính toàn bộ thời gian trễ theo giá giờ trễ, trần theo ngày. */
export function lateFee(dueAt: number, returnedAt: number, rate: RateCard, lateHourMinor: number | null, graceMinutes: number): { lateMs: number; feeMinor: number } {
  const lateMs = Math.max(0, returnedAt - dueAt);
  if (lateMs <= graceMinutes * 60_000) return { lateMs, feeMinor: 0 };
  const p = rentalPrice(lateMs, { rateHourMinor: lateHourMinor ?? rate.rateHourMinor, rateDayMinor: rate.rateDayMinor, rateWeekMinor: null });
  return { lateMs, feeMinor: p.totalMinor };
}

/** BR-05: Giờ máy vượt = giờ chạy − giờ miễn phí/ngày × số ngày tính tiền. hoursPerDay null = không giới hạn. */
export function extraHours(usedHours: number, hoursPerDay: number | null, billedDays: number): { allowanceHours: number | null; extraHours: number } {
  if (hoursPerDay === null || hoursPerDay <= 0) return { allowanceHours: null, extraHours: 0 };
  const allowanceHours = hoursPerDay * Math.max(1, billedDays);
  return { allowanceHours, extraHours: Math.max(0, usedHours - allowanceHours) };
}

/** BR-07: Phí nhiên liệu thiếu (theo % bình) so với lúc giao. */
export function fuelFee(handoverPct: number, returnPct: number, feePerPctMinor: number): number {
  return Math.max(0, handoverPct - returnPct) * Math.max(0, feePerPctMinor);
}

/** BR-01: Chuẩn hóa số serial để so trùng: bỏ khoảng trắng, gạch, chấm; in hoa. */
export function normalizeSerial(input: string): string {
  return input.toUpperCase().replace(/[\s.\-_/]/g, '');
}

/** BR-02: Hai khoảng [s1, e1) và [s2, e2) có giao nhau không. */
export function overlaps(s1: number, e1: number, s2: number, e2: number): boolean {
  return s1 < e2 && s2 < e1;
}

export interface QtyInterval {
  start: number;
  end: number;
  qty: number;
}

/**
 * BR-02: số lượng bị giữ cao nhất cùng lúc trong [from, to) (quét các mốc thời gian).
 * Hàng theo serial có tổng số lượng 1 nên mọi khoảng giao nhau đều là trùng.
 */
export function peakLoad(intervals: QtyInterval[], from: number, to: number): number {
  const ev: [number, number][] = [];
  for (const i of intervals) {
    const s = Math.max(i.start, from);
    const e = Math.min(i.end, to);
    if (s < e && i.qty > 0) {
      ev.push([s, i.qty], [e, -i.qty]);
    }
  }
  // Cùng mốc: trả trước rồi mới giữ (khoảng nửa mở).
  ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let cur = 0;
  let peak = 0;
  for (const [, d] of ev) {
    cur += d;
    if (cur > peak) peak = cur;
  }
  return peak;
}

/** BR-26: Phí vận chuyển tới công trình = số lượt × (phí cơ bản + phí mỗi km × km). */
export function transportFee(distanceKm: number, trips: number, baseMinor: number, perKmMinor: number): number {
  if (!(trips > 0)) return 0;
  return trips * (Math.max(0, baseMinor) + Math.max(0, perKmMinor) * Math.max(0, Math.ceil(distanceKm)));
}

/**
 * BR-27: Khấu hao đường thẳng: nguyên giá / số tháng sử dụng (tháng = 30 ngày), tính theo ngày trong [from, to),
 * bắt đầu từ ngày mua, không vượt nguyên giá. Trả số nguyên đồng.
 */
export function depreciation(costMinor: number | null, purchasedAt: number | null, lifeMonths: number | null, from: number, to: number): number {
  if (!costMinor || !purchasedAt || !lifeMonths || lifeMonths <= 0 || to <= from) return 0;
  const lifeMs = lifeMonths * 30 * DAY_MS;
  const endLife = purchasedAt + lifeMs;
  const accumulated = (t: number) => Math.round((costMinor * Math.min(lifeMs, Math.max(0, t - purchasedAt))) / lifeMs);
  return accumulated(Math.min(to, endLife)) - accumulated(Math.min(Math.max(from, purchasedAt), endLife));
}

/** Giá trị còn lại tại thời điểm `at` (BR-27). */
export function bookValue(costMinor: number | null, purchasedAt: number | null, lifeMonths: number | null, at: number): number | null {
  if (!costMinor) return null;
  if (!purchasedAt || !lifeMonths) return costMinor;
  return costMinor - depreciation(costMinor, purchasedAt, lifeMonths, purchasedAt, at);
}

export interface ServiceState {
  /** Giờ máy còn lại tới hạn (âm = quá hạn); null = không theo giờ. */
  hoursLeft: number | null;
  /** Thời điểm đến hạn theo ngày; null = không theo ngày. */
  dueAt: number | null;
  due: boolean;
  soon: boolean;
}

/**
 * BR-23: Bảo dưỡng định kỳ theo giờ chạy hoặc theo ngày, cái nào tới trước.
 * Sắp đến hạn: còn ≤ 10% chu kỳ giờ (tối thiểu 10 giờ) hoặc ≤ 7 ngày.
 */
export function serviceState(
  a: { meterHours: number; lastServiceMeter: number; lastServiceAt: number | null },
  t: { serviceIntervalHours: number | null; serviceIntervalDays: number | null },
  now: number,
): ServiceState {
  const hoursLeft = t.serviceIntervalHours ? a.lastServiceMeter + t.serviceIntervalHours - a.meterHours : null;
  const dueAt = t.serviceIntervalDays && a.lastServiceAt !== null ? a.lastServiceAt + t.serviceIntervalDays * DAY_MS : null;
  const due = (hoursLeft !== null && hoursLeft <= 0) || (dueAt !== null && dueAt <= now);
  const soon =
    !due &&
    ((hoursLeft !== null && hoursLeft <= Math.max(10, Math.round((t.serviceIntervalHours ?? 0) / 10))) || (dueAt !== null && dueAt - now <= 7 * DAY_MS));
  return { hoursLeft, dueAt, due, soon };
}

export const RENTAL_STATUSES = ['quote', 'reserved', 'active', 'returned', 'closed', 'cancelled'] as const;
export type RentalStatus = (typeof RENTAL_STATUSES)[number];
export const RENTAL_STATUS_LABELS: Record<RentalStatus, string> = {
  quote: 'Báo giá',
  reserved: 'Đã đặt',
  active: 'Đang thuê',
  returned: 'Đã nhận lại',
  closed: 'Đã quyết toán',
  cancelled: 'Đã hủy',
};

export const LINE_STATUSES = ['quote', 'reserved', 'out', 'returned', 'swapped', 'cancelled'] as const;
export type LineStatus = (typeof LINE_STATUSES)[number];
export const LINE_STATUS_LABELS: Record<LineStatus, string> = {
  quote: 'Báo giá',
  reserved: 'Chờ giao',
  out: 'Tại công trình',
  returned: 'Đã trả',
  swapped: 'Đã đổi',
  cancelled: 'Đã hủy',
};

export const ASSET_STATES = ['ready', 'on_rent', 'maintenance', 'unsafe', 'retired'] as const;
export type AssetState = (typeof ASSET_STATES)[number];
export const ASSET_STATE_LABELS: Record<AssetState, string> = {
  ready: 'Sẵn sàng',
  on_rent: 'Đang cho thuê',
  maintenance: 'Bảo dưỡng',
  unsafe: 'Không đạt an toàn',
  retired: 'Ngừng khai thác',
};

export const ASSET_CATEGORIES = ['machine', 'power_tool', 'scaffold', 'formwork', 'generator', 'other'] as const;
export type AssetCategory = (typeof ASSET_CATEGORIES)[number];
export const ASSET_CATEGORY_LABELS: Record<AssetCategory, string> = {
  machine: 'Máy công trình',
  power_tool: 'Dụng cụ cầm tay',
  scaffold: 'Giàn giáo',
  formwork: 'Cốp pha',
  generator: 'Máy phát, máy nén',
  other: 'Khác',
};

export const TRACKING_MODES = ['serial', 'bulk'] as const;
export type TrackingMode = (typeof TRACKING_MODES)[number];
export const TRACKING_LABELS: Record<TrackingMode, string> = {
  serial: 'Theo serial (từng chiếc)',
  bulk: 'Theo số lượng',
};

export const DOC_TYPES = ['inspection', 'warranty', 'insurance', 'registration', 'other'] as const;
export type DocType = (typeof DOC_TYPES)[number];
export const DOC_TYPE_LABELS: Record<DocType, string> = {
  inspection: 'Kiểm định an toàn',
  warranty: 'Bảo hành',
  insurance: 'Bảo hiểm',
  registration: 'Đăng ký',
  other: 'Giấy tờ khác',
};

export const CHARGE_KINDS = ['late', 'extra_hours', 'fuel', 'damage', 'lost', 'cleaning', 'transport', 'incident', 'other', 'adjust'] as const;
export type ChargeKind = (typeof CHARGE_KINDS)[number];
export const CHARGE_KIND_LABELS: Record<ChargeKind, string> = {
  late: 'Phí trả trễ',
  extra_hours: 'Phí vượt giờ máy',
  fuel: 'Phí nhiên liệu thiếu',
  damage: 'Phí hư hỏng',
  lost: 'Bồi thường mất',
  cleaning: 'Phí vệ sinh',
  transport: 'Phí vận chuyển phát sinh',
  incident: 'Phí sự cố',
  other: 'Phí khác',
  adjust: 'Điều chỉnh',
};

export const PAYMENT_KINDS = ['deposit', 'deposit_refund', 'payment', 'refund', 'deposit_apply', 'to_debt'] as const;
export type PaymentKind = (typeof PAYMENT_KINDS)[number];
export const PAYMENT_KIND_LABELS: Record<PaymentKind, string> = {
  deposit: 'Thu cọc',
  deposit_refund: 'Hoàn cọc',
  payment: 'Thu tiền thuê',
  refund: 'Hoàn tiền',
  deposit_apply: 'Cấn trừ cọc',
  to_debt: 'Ghi công nợ',
};

export const COLLATERAL_KINDS = ['id_card', 'passport', 'business_license', 'guarantee', 'other'] as const;
export type CollateralKind = (typeof COLLATERAL_KINDS)[number];
export const COLLATERAL_KIND_LABELS: Record<CollateralKind, string> = {
  id_card: 'CCCD',
  passport: 'Hộ chiếu',
  business_license: 'Giấy phép kinh doanh',
  guarantee: 'Thư bảo lãnh',
  other: 'Khác',
};

export const MAINT_KINDS = ['periodic', 'repair', 'inspection', 'onsite', 'other'] as const;
export type MaintKind = (typeof MAINT_KINDS)[number];
export const MAINT_KIND_LABELS: Record<MaintKind, string> = {
  periodic: 'Bảo dưỡng định kỳ',
  repair: 'Sửa chữa',
  inspection: 'Kiểm định',
  onsite: 'Bảo trì tại công trình',
  other: 'Khác',
};

export interface RentalMoney {
  baseMinor: number;
  transportMinor: number;
  chargesMinor: number;
  discountMinor: number;
  totalMinor: number;
  paidMinor: number;
  depositHeldMinor: number;
  balanceMinor: number;
}

/** BR-13: tổng hợp tiền của một đơn: tiền thuê các dòng + vận chuyển + phụ phí − giảm giá; thu chi. */
export function rentalMoney(
  baseMinor: number,
  discountMinor: number,
  charges: number[],
  payments: { kind: PaymentKind; amountMinor: number }[],
  transportMinor = 0,
): RentalMoney {
  const chargesMinor = charges.reduce((a, b) => a + b, 0);
  const sum = (k: PaymentKind) => payments.filter((p) => p.kind === k).reduce((a, p) => a + p.amountMinor, 0);
  const depositHeldMinor = sum('deposit') - sum('deposit_refund') - sum('deposit_apply');
  const paidMinor = sum('payment') + sum('deposit_apply') + sum('to_debt') - sum('refund');
  const totalMinor = baseMinor + transportMinor + chargesMinor - discountMinor;
  return { baseMinor, transportMinor, chargesMinor, discountMinor, totalMinor, paidMinor, depositHeldMinor, balanceMinor: totalMinor - paidMinor };
}
