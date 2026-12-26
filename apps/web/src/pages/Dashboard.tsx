// SPDX-License-Identifier: GPL-3.0-or-later
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { api } from '../lib/api.ts';
import { d as d0, docTypeLabel, dt, money, pct, units } from '../lib/format.ts';
import { serviceText } from './Assets.tsx';
import { useApp } from '../lib/store.ts';
import { t, tMsg } from '../lib/i18n.ts';
import { Alert, Card, Loading, PageHeader, Stat } from '../components/ui.tsx';
import { UpdateButton, type UpdateCheck } from '../components/UpdateButton.tsx';
import { OnboardingChecklist } from '../onboarding/index.ts';

export default function Dashboard() {
  const can = useApp((s) => s.can);
  const me = useApp((s) => s.me)!;
  const q = useQuery({ queryKey: ['dashboard'], queryFn: () => api.get('/reports/dashboard'), refetchInterval: 60_000 });
  const info = useQuery({ queryKey: ['system-info'], queryFn: () => api.get('/system/info') });
  const upd = useQuery({ queryKey: ['update-check'], queryFn: () => api.get<UpdateCheck>('/system/update-check'), staleTime: 6 * 3600_000 });
  const d = q.data;

  return (
    <div>
      <PageHeader title={t('Xin chào, {name}', { name: me.user.fullName })}>{t('Tổng quan hoạt động hôm nay')}</PageHeader>
      <OnboardingChecklist />
      <div className="mb-4 space-y-2">
        {info.data?.backup?.externalWarning && can('backup.create') && (
          <Alert kind="warn">
            {t('Đã lâu chưa có bản sao lưu ra ổ ngoài/USB. Vào')}{' '}
            <Link className="font-semibold underline" to="/backup">
              {t('Sao lưu')}
            </Link>{' '}
            {t('để cấu hình thư mục sao lưu ngoài.')}
          </Alert>
        )}
        {info.data?.backup?.lastExternalError && can('backup.create') && <Alert kind="error">{t('Sao lưu ra thư mục ngoài lỗi: {error}', { error: tMsg(info.data.backup.lastExternalError) })}</Alert>}
        {upd.data?.newer && (
          <Alert kind="info">
            {t('Có phiên bản mới {version}.', { version: upd.data.latest ?? '' })}{' '}
            <a className="font-semibold underline" href={upd.data.url} target="_blank" rel="noreferrer">
              {t('Xem chi tiết')}
            </a>
            <UpdateButton info={upd.data} />
          </Alert>
        )}
      </div>
      {q.isLoading || !d ? (
        <div data-tour="dashboard-stats">
          <Loading />
        </div>
      ) : (
        <div className="space-y-4">
          <div data-tour="dashboard-stats" className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-4">
            <Stat label={t('Máy đang cho thuê')} value={`${d.assetStates.on_rent ?? 0}`} sub={t('Công suất hiện tại {pct}', { pct: pct(d.utilizationNowBp) })} />
            <Stat
              label={t('Máy sẵn sàng')}
              value={`${d.assetStates.ready ?? 0}`}
              sub={t('{n} đang bảo dưỡng / sửa, {u} khóa an toàn', { n: d.assetStates.maintenance ?? 0, u: d.assetStates.unsafe ?? 0 })}
              tone="green"
            />
            <Stat label={t('Quá hạn trả')} value={d.overdue.length} tone={d.overdue.length ? 'red' : undefined} sub={t('{n} đơn chờ quyết toán', { n: d.toSettle.length })} />
            {d.today ? (
              <Stat label={t('Doanh thu ghi nhận hôm nay')} value={money(d.today.revenueMinor)} sub={t('{n} đơn đã nhận lại', { n: d.today.rentals })} />
            ) : (
              <Stat label={t('Cần bàn giao hôm nay')} value={d.pickups.length} />
            )}
          </div>
          {d.unsafe.length > 0 && (
            <Alert kind="error">
              <div className="font-semibold">{t('Thiết bị đang khóa vì không đạt an toàn')}</div>
              {d.unsafe.map((x: any) => (
                <div key={x.assetId}>
                  <Link className="font-mono underline" to={`/assets?id=${x.assetId}`}>
                    {x.code}
                  </Link>{' '}
                  · {x.reason ?? ''}
                </div>
              ))}
            </Alert>
          )}
          {d.blocked.length > 0 && (
            <Alert kind="error">
              <div className="font-semibold">{t('Đơn sắp giao nhưng thiết bị chưa về / đang bảo dưỡng / bị khóa')}</div>
              {d.blocked.map((r: any) => (
                <div key={r.id}>
                  <Link className="font-mono underline" to={`/rentals/${r.id}`}>
                    {r.code}
                  </Link>{' '}
                  · {r.items} · {r.customerName} · {dt(r.startAt)}
                </div>
              ))}
            </Alert>
          )}
          <div className="grid gap-4 lg:grid-cols-2">
            <RentalList title={t('Quá hạn trả')} rows={d.overdue} at="endAt" tone="red" empty={t('Không có đơn quá hạn')} />
            <RentalList title={t('Cần bàn giao (đến hết hôm nay)')} rows={d.pickups} at="startAt" empty={t('Không có thiết bị cần giao')} />
            <RentalList title={t('Đến hạn trả hôm nay')} rows={d.returns} at="endAt" empty={t('Không có thiết bị cần nhận lại')} />
            <RentalList title={t('Chờ quyết toán')} rows={d.toSettle} at="endAt" empty={t('Không có đơn chờ quyết toán')} />
            <Card title={t('Đến hạn bảo dưỡng')}>
              {d.service.length === 0 ? (
                <div className="text-sm text-slate-400">{t('Chưa có máy đến hạn bảo dưỡng')}</div>
              ) : (
                <ul className="space-y-1 text-sm">
                  {d.service.map((x: any) => (
                    <li key={x.assetId} className="flex justify-between gap-2">
                      <Link className="font-mono hover:underline" to={`/assets?id=${x.assetId}`}>
                        {x.code}
                      </Link>
                      <span className={x.due ? 'font-semibold text-red-600' : 'text-amber-700'}>{serviceText(x)}</span>
                      <span className="text-slate-500">{x.orderCode ?? ''}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
            <Card title={t('Kiểm định sắp / đã hết hạn')}>
              {d.docs.length === 0 ? (
                <div className="text-sm text-slate-400">{t('Giấy tờ, kiểm định các thiết bị còn hạn')}</div>
              ) : (
                <ul className="space-y-1 text-sm">
                  {d.docs.map((x: any) => (
                    <li key={`${x.assetId}${x.docType}${x.expiresAt}`} className="flex justify-between gap-2">
                      <Link className="font-mono hover:underline" to={`/assets?id=${x.assetId}`}>
                        {x.code}
                      </Link>
                      <span>{docTypeLabel(x.docType)}</span>
                      <span className={x.expired ? 'font-semibold text-red-600' : 'text-amber-700'}>{d0(x.expiresAt)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
            {d.bulk.length > 0 && (
              <Card title={t('Hàng theo số lượng')}>
                <ul className="space-y-1 text-sm">
                  {d.bulk.map((x: any) => (
                    <li key={x.assetId} className="flex justify-between gap-2">
                      <Link className="hover:underline" to={`/assets?id=${x.assetId}`}>
                        <span className="font-mono">{x.code}</span> · {x.typeName}
                      </Link>
                      <span>
                        {t('ở công trình {out} / tồn {total}', { out: x.qtyOut, total: units(x.quantity, x.unit) })}
                        {x.qtyRepair ? ` · ${t('đang sửa {n}', { n: x.qtyRepair })}` : ''}
                      </span>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function RentalList({ title, rows, at, empty, tone }: { title: string; rows: any[]; at: 'startAt' | 'endAt'; empty: string; tone?: 'red' }) {
  return (
    <Card title={`${title} (${rows.length})`}>
      {rows.length === 0 ? (
        <div className="text-sm text-slate-400">{empty}</div>
      ) : (
        <ul className="divide-y divide-slate-100 text-sm">
          {rows.map((r) => (
            <li key={r.id}>
              <Link to={`/rentals/${r.id}`} className="flex items-center justify-between gap-2 py-1.5 hover:bg-slate-50">
                <span>
                  <span className="font-semibold">{r.customerName}</span> · <span className="text-slate-600">{r.items}</span>
                  <span className="block text-xs text-slate-500">
                    {[r.code, r.phone, r.siteAddress].filter(Boolean).join(' · ')}
                  </span>
                </span>
                <span className={tone === 'red' ? 'font-semibold text-red-600' : 'text-slate-600'}>{dt(r[at])}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
