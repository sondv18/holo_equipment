// SPDX-License-Identifier: GPL-3.0-or-later
// Tạo đơn thuê: chọn thời gian → xem thiết bị còn trống kèm số lượng và báo giá (BR-02, BR-04) → thêm vào đơn
// (nhiều dòng, hàng số lượng nhập số) → chọn khách → giao tận công trình có phí vận chuyển (BR-26) → báo giá
// hoặc đặt giữ lịch (BR-03).
import { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router';
import { Minus, Plus, Search, Trash2 } from 'lucide-react';
import { ASSET_CATEGORIES, DAY_MS, transportFee } from '@equipment/shared';
import { api, errMsg, newIdemKey } from '../lib/api.ts';
import { categoryLabel, dt, duration, meter, money, units } from '../lib/format.ts';
import { toast } from '../lib/store.ts';
import { t, tMsg } from '../lib/i18n.ts';
import { Alert, Badge, Button, Card, Field, Input, MoneyInput, PageHeader, Select, Table, Textarea, cx } from '../components/ui.tsx';
import { DateTimeInput, nextHalfHour } from '../components/DateTime.tsx';
import { BranchSelect } from './Rentals.tsx';
import { CustomerForm } from './Customers.tsx';

export default function RentalNew() {
  const nav = useNavigate();
  const qc = useQueryClient();
  const [sp] = useSearchParams();
  const initStart = Number(sp.get('startAt')) || nextHalfHour();
  const [startAt, setStartAt] = useState<number | null>(initStart);
  const [endAt, setEndAt] = useState<number | null>(Number(sp.get('endAt')) || initStart + DAY_MS);
  const [category, setCategory] = useState('');
  const [branchId, setBranchId] = useState('');
  const [q, setQ] = useState('');
  // Giỏ: assetId → số lượng
  const [cart, setCart] = useState<Record<string, number>>(() => (sp.get('assetId') ? { [sp.get('assetId')!]: 1 } : {}));
  const [customer, setCustomer] = useState<any | null>(null);
  const [cq, setCq] = useState('');
  const [newCustomer, setNewCustomer] = useState(false);
  const [deposit, setDeposit] = useState<number | null>(null);
  const [discount, setDiscount] = useState<number | null>(0);
  const [discountReason, setDiscountReason] = useState('');
  const [deliveryMode, setDeliveryMode] = useState<'pickup' | 'site'>('pickup');
  const [siteAddress, setSiteAddress] = useState('');
  const [siteKm, setSiteKm] = useState('0');
  const [trips, setTrips] = useState('2');
  const [note, setNote] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // Một khóa cho một lần tạo: bấm hai lần không sinh hai đơn (BR-15)
  const [clientKey] = useState(newIdemKey);

  const validRange = !!startAt && !!endAt && endAt > startAt;
  const avail = useQuery({
    queryKey: ['availability', startAt, endAt, category, branchId, q],
    queryFn: () =>
      api.get<any[]>(`/availability?startAt=${startAt}&endAt=${endAt}${category ? `&category=${category}` : ''}${branchId ? `&branchId=${branchId}` : ''}${q ? `&q=${encodeURIComponent(q)}` : ''}`),
    enabled: validRange,
  });
  // Các dòng đã chọn có thể bị lọc khỏi danh sách hiện tại: hỏi riêng
  const cartAvail = useQuery({
    queryKey: ['availability', startAt, endAt, 'cart', branchId],
    queryFn: () => api.get<any[]>(`/availability?startAt=${startAt}&endAt=${endAt}${branchId ? `&branchId=${branchId}` : ''}`),
    enabled: validRange && Object.keys(cart).length > 0,
  });
  const settings = useQuery({ queryKey: ['settings'], queryFn: () => api.get<any>('/settings') });
  const customers = useQuery({
    queryKey: ['customers', cq, 'pick'],
    queryFn: () => api.get<{ items: any[] }>(`/customers?q=${encodeURIComponent(cq)}&limit=8`),
    enabled: !customer,
  });
  const lines = useMemo(
    () =>
      Object.entries(cart)
        .map(([id, n]) => ({ a: cartAvail.data?.find((x) => x.asset.id === id) ?? avail.data?.find((x) => x.asset.id === id), qty: n }))
        .filter((l): l is { a: any; qty: number } => !!l.a),
    [cart, cartAvail.data, avail.data],
  );
  const branchMix = new Set(lines.map((l) => l.a.asset.branchId)).size > 1;
  const overQty = lines.some((l) => l.qty > l.a.availableQty);
  const base = lines.reduce((s, l) => s + l.qty * l.a.quote.totalMinor, 0);
  const depositSuggest = lines.reduce((s, l) => s + l.qty * l.a.quote.depositMinor, 0);
  const km = Math.max(0, Math.floor(Number(siteKm) || 0));
  const nTrips = Math.max(0, Math.floor(Number(trips) || 0));
  const transport = deliveryMode === 'site' && settings.data ? transportFee(km, nTrips, settings.data.transportBaseMinor ?? 0, settings.data.transportPerKmMinor ?? 0) : 0;
  const total = base + transport - (discount ?? 0);
  const setQty = (id: string, n: number) => setCart((c) => (n <= 0 ? Object.fromEntries(Object.entries(c).filter(([k]) => k !== id)) : { ...c, [id]: n }));

  const submit = async (quoteOnly: boolean) => {
    if (!lines.length || !customer || !startAt || !endAt) return;
    setBusy(true);
    setErr(null);
    try {
      const r = await api.post<{ id: string; code: string }>('/rentals', {
        lines: lines.map((l) => ({ assetId: l.a.asset.id, qty: l.qty })),
        customerId: customer.id,
        startAt,
        endAt,
        quoteOnly,
        depositRequiredMinor: deposit ?? depositSuggest,
        discountMinor: discount ?? 0,
        discountReason: discountReason || null,
        deliveryMode,
        siteAddress: deliveryMode === 'site' ? siteAddress || null : null,
        siteDistanceKm: deliveryMode === 'site' ? km : 0,
        transportTrips: deliveryMode === 'site' ? nTrips : 0,
        note: note || null,
        clientKey,
      });
      toast(quoteOnly ? t('Đã lưu báo giá {code}', { code: r.code }) : t('Đã đặt thiết bị, hợp đồng {code}', { code: r.code }));
      for (const k of ['rentals', 'calendar', 'dashboard', 'availability']) void qc.invalidateQueries({ queryKey: [k] });
      nav(`/rentals/${r.id}`);
    } catch (e) {
      setErr(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader title={t('Tạo đơn thuê')}>{t('Chọn thời gian thuê, hệ thống chỉ cho chọn thiết bị còn trống trong khoảng đó.')}</PageHeader>
      <Card tour="rental-new-time" title={t('1. Thời gian thuê')}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label={t('Giao thiết bị lúc')}>
            <DateTimeInput value={startAt} onChange={(v) => (setStartAt(v), v && endAt && endAt <= v && setEndAt(v + DAY_MS))} />
          </Field>
          <Field label={t('Trả thiết bị lúc')} hint={validRange ? duration(endAt! - startAt!) : undefined} error={startAt && endAt && endAt <= startAt ? t('Thời gian trả phải sau thời gian nhận') : null}>
            <DateTimeInput value={endAt} min={startAt ?? undefined} onChange={setEndAt} />
          </Field>
          <Field label={t('Nhóm thiết bị')}>
            <Select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">{t('Tất cả')}</option>
              {ASSET_CATEGORIES.map((k) => (
                <option key={k} value={k}>
                  {categoryLabel(k)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t('Chi nhánh')}>
            <BranchSelect value={branchId} onChange={setBranchId} />
          </Field>
        </div>
      </Card>

      <Card tour="rental-new-assets" title={t('2. Chọn thiết bị')}>
        <div className="mb-3">
          <Input placeholder={t('Mã, serial, hãng, model…')} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {avail.isError && <Alert kind="error">{errMsg(avail.error)}</Alert>}
        {avail.data?.length === 0 && <div className="py-6 text-center text-slate-500">{t('Chưa có thiết bị nào. Vào Thiết bị & kiểm định để thêm.')}</div>}
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {avail.data?.map((a) => {
            const inCart = cart[a.asset.id] ?? 0;
            const bulk = a.asset.tracking === 'bulk';
            return (
              <div
                key={a.asset.id}
                className={cx(
                  'rounded-lg border p-3 text-left text-sm transition',
                  inCart ? 'border-brand-600 bg-brand-50 ring-2 ring-brand-500' : 'border-slate-200 bg-white',
                  !a.available && 'opacity-60',
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-mono text-base font-bold">{bulk ? a.asset.code : (a.asset.serial ?? a.asset.code)}</div>
                    <div className="text-slate-600">
                      {a.asset.typeName} · {categoryLabel(a.asset.category)}
                    </div>
                  </div>
                  {a.available ? (
                    <Badge color="green">{bulk ? t('Còn {n}', { n: units(a.availableQty, a.asset.unit) }) : t('Trống')}</Badge>
                  ) : a.asset.state === 'unsafe' ? (
                    <Badge color="red">{t('Không đạt an toàn')}</Badge>
                  ) : (
                    <Badge color="red">{t('Đã kín lịch')}</Badge>
                  )}
                </div>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-lg font-bold text-brand-700">
                    {money(a.quote.totalMinor)}
                    {bulk && <span className="text-xs font-normal text-slate-500"> / {a.asset.unit}</span>}
                  </span>
                  <span className="text-xs text-slate-500">
                    {t('Cọc')} {money(a.quote.depositMinor)}
                  </span>
                </div>
                <div className="text-xs text-slate-500">
                  {priceText(a.quote)}
                  {a.quote.hoursAllowance ? ` · ${t('gồm {h}', { h: meter(a.quote.hoursAllowance) })}` : ''}
                </div>
                {!a.available &&
                  a.conflicts.slice(0, 2).map((c: any) => (
                    <div key={c.holdId} className="mt-1 text-xs text-red-600">
                      {t('Trùng lịch')}: {c.label ?? ''} {dt(c.startAt)} → {dt(c.endAt)}
                    </div>
                  ))}
                {(a.docProblems.length > 0 || a.serviceProblem) && (
                  <div className="mt-1 text-xs text-amber-700">
                    {a.docProblems.map((p: string) => (
                      <div key={p}>⚠ {tMsg(p)}</div>
                    ))}
                    {a.serviceProblem && <div>⚠ {tMsg(a.serviceProblem)}</div>}
                  </div>
                )}
                {a.available && (
                  <div className="mt-2 flex items-center gap-2">
                    {inCart ? (
                      <>
                        {bulk && (
                          <>
                            <Button size="sm" variant="outline" aria-label={t('Bớt')} onClick={() => setQty(a.asset.id, inCart - 1)}>
                              <Minus size={14} />
                            </Button>
                            <Input
                              className="w-20 text-center"
                              inputMode="numeric"
                              value={inCart}
                              onChange={(e) => setQty(a.asset.id, Math.min(a.availableQty, Math.floor(Number(e.target.value.replace(/\D/g, '')) || 0)))}
                            />
                            <Button size="sm" variant="outline" aria-label={t('Thêm')} disabled={inCart >= a.availableQty} onClick={() => setQty(a.asset.id, inCart + 1)}>
                              <Plus size={14} />
                            </Button>
                          </>
                        )}
                        <Button size="sm" variant="ghost" onClick={() => setQty(a.asset.id, 0)}>
                          {t('Bỏ khỏi đơn')}
                        </Button>
                      </>
                    ) : (
                      <Button size="sm" onClick={() => (setQty(a.asset.id, 1), setDeposit(null))}>
                        <Plus size={14} /> {t('Thêm vào đơn')}
                      </Button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {lines.length > 0 && (
        <Card title={t('Thiết bị trong đơn')}>
          <Table
            rows={lines}
            rowKey={(l) => l.a.asset.id}
            columns={[
              { key: 'c', header: t('Thiết bị'), render: (l) => `${l.a.asset.serial ?? l.a.asset.code} · ${l.a.asset.typeName}` },
              {
                key: 'q',
                header: t('Số lượng'),
                align: 'right',
                render: (l) => <span className={l.qty > l.a.availableQty ? 'font-semibold text-red-600' : ''}>{units(l.qty, l.a.asset.unit)}</span>,
              },
              { key: 'p', header: t('Đơn giá'), align: 'right', render: (l) => money(l.a.quote.totalMinor) },
              { key: 't', header: t('Thành tiền'), align: 'right', render: (l) => money(l.qty * l.a.quote.totalMinor) },
              {
                key: 'x',
                header: '',
                render: (l) => (
                  <Button size="sm" variant="ghost" aria-label={t('Bỏ khỏi đơn')} onClick={() => setQty(l.a.asset.id, 0)}>
                    <Trash2 size={14} />
                  </Button>
                ),
              },
            ]}
          />
          {branchMix && <Alert kind="error">{t('Các thiết bị trong một đơn phải cùng chi nhánh')}</Alert>}
          {overQty && <Alert kind="error">{t('Số lượng vượt quá số còn trống trong khoảng thời gian này')}</Alert>}
        </Card>
      )}

      <Card tour="rental-new-customer" title={t('3. Khách hàng')}>
        {customer ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-semibold">
                {customer.name} {customer.blacklisted && <Badge color="red">{t('Hạn chế')}</Badge>}
              </div>
              <div className="text-sm text-slate-500">
                {[customer.phone, customer.idNo && `${t('CCCD')} ${customer.idNo}`, customer.taxCode && `${t('MST')} ${customer.taxCode}`].filter(Boolean).join(' · ')}
              </div>
              {customer.debtBalanceMinor > 0 && <div className="text-sm text-red-600">{t('Đang nợ {amount}', { amount: money(customer.debtBalanceMinor) })}</div>}
            </div>
            <Button variant="outline" onClick={() => setCustomer(null)}>
              {t('Đổi khách')}
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <Input className="pl-9" placeholder={t('Tìm theo tên, SĐT, CCCD, mã số thuế…')} value={cq} onChange={(e) => setCq(e.target.value)} />
              </div>
              <Button variant="outline" onClick={() => setNewCustomer(true)}>
                <Plus size={16} /> {t('Khách mới')}
              </Button>
            </div>
            <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
              {customers.data?.items.map((c) => (
                <button key={c.id} type="button" className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-slate-50" onClick={() => setCustomer(c)}>
                  <span>
                    <span className="font-semibold">{c.name}</span> <span className="text-slate-500">{c.phone}</span>
                  </span>
                  <span className="text-xs text-slate-500">{c.idNo}</span>
                </button>
              ))}
              {customers.data?.items.length === 0 && <div className="px-3 py-4 text-center text-sm text-slate-500">{t('Không tìm thấy khách hàng')}</div>}
            </div>
          </div>
        )}
      </Card>

      <Card tour="rental-new-terms" title={t('4. Giao nhận, tiền cọc, giảm giá')}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label={t('Hình thức giao nhận')}>
            <Select value={deliveryMode} onChange={(e) => setDeliveryMode(e.target.value as 'pickup' | 'site')}>
              <option value="pickup">{t('Khách tự nhận tại kho')}</option>
              <option value="site">{t('Giao tận công trình')}</option>
            </Select>
          </Field>
          {deliveryMode === 'site' && (
            <>
              <Field label={t('Địa chỉ công trình')} className="sm:col-span-2 lg:col-span-3">
                <Input value={siteAddress} onChange={(e) => setSiteAddress(e.target.value)} />
              </Field>
              <Field label={t('Khoảng cách (km)')}>
                <Input inputMode="numeric" value={siteKm} onChange={(e) => setSiteKm(e.target.value.replace(/\D/g, ''))} />
              </Field>
              <Field label={t('Số chuyến (giao + nhận)')}>
                <Input inputMode="numeric" value={trips} onChange={(e) => setTrips(e.target.value.replace(/\D/g, ''))} />
              </Field>
              <Field label={t('Phí vận chuyển')} hint={settings.data ? t('{base} mỗi chuyến + {perKm} mỗi km', { base: money(settings.data.transportBaseMinor), perKm: money(settings.data.transportPerKmMinor) }) : undefined}>
                <div className="py-2 font-semibold">{money(transport)}</div>
              </Field>
            </>
          )}
          <Field label={t('Tiền cọc yêu cầu')}>
            <MoneyInput value={deposit ?? depositSuggest} onChange={setDeposit} />
          </Field>
          <Field label={t('Giảm giá')}>
            <MoneyInput value={discount} onChange={setDiscount} />
          </Field>
          <Field label={t('Lý do giảm giá')} className="sm:col-span-2">
            <Input value={discountReason} disabled={!discount} onChange={(e) => setDiscountReason(e.target.value)} />
          </Field>
          <Field label={t('Ghi chú')} className="sm:col-span-2 lg:col-span-4">
            <Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
        </div>
      </Card>

      <Card tour="rental-new-submit">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            {lines.length ? (
              <>
                <div className="text-sm text-slate-500">
                  {t('{n} dòng thiết bị', { n: lines.length })} · {dt(startAt)} → {dt(endAt)}
                </div>
                <div className="text-2xl font-bold">{money(total)}</div>
                <div className="text-sm text-slate-500">
                  {t('Tiền thuê')} {money(base)}
                  {transport ? ` · ${t('Vận chuyển')} ${money(transport)}` : ''} · {t('Cọc')} {money(deposit ?? depositSuggest)}
                </div>
              </>
            ) : (
              <div className="text-slate-500">{t('Chọn thiết bị và khách hàng để tạo đơn.')}</div>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" disabled={!lines.length || !customer || branchMix} loading={busy} onClick={() => void submit(true)}>
              {t('Lưu báo giá')}
            </Button>
            <Button disabled={!lines.length || !customer || branchMix || overQty} loading={busy} onClick={() => void submit(false)}>
              {t('Đặt thiết bị (giữ lịch)')}
            </Button>
          </div>
        </div>
        {err && (
          <div className="mt-3">
            <Alert kind="error">{err}</Alert>
          </div>
        )}
      </Card>
      {newCustomer && <CustomerForm customer={null} onClose={() => setNewCustomer(false)} onSaved={(c) => setCustomer(c)} />}
    </div>
  );
}

export function priceText(p: { weeks: number; days: number; extraHours: number }): string {
  const parts: string[] = [];
  if (p.weeks) parts.push(t('{n} tuần', { n: p.weeks }));
  if (p.days) parts.push(t('{n} ngày', { n: p.days }));
  if (p.extraHours) parts.push(t('{n} giờ', { n: p.extraHours }));
  return parts.join(' + ');
}
