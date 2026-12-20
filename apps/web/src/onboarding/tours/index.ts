// SPDX-License-Identifier: GPL-3.0-or-later
// Nội dung các tour của HOLO Equipment. Chỉ là dữ liệu: câu tiếng Việt gốc (dịch ở ../i18n.en.ts) + tên data-tour.
// Thêm tour mới: viết một TourDef, thêm vào TOURS, gắn data-tour="..." vào JSX của màn tương ứng,
// thêm bản dịch tiếng Anh vào ../i18n.en.ts. onboarding.test.ts tự kiểm tra selector có trong mã nguồn.
import type { ChecklistItemDef, JourneyDef, TourDef } from '../types.ts';

const welcome: TourDef = {
  id: 'welcome',
  title: 'Chào mừng đến HOLO Equipment',
  screen: 'Tổng quan',
  summary: 'Làm quen menu, nút tạo đơn thuê và danh sách việc cần làm.',
  routes: ['/'],
  steps: [
    {
      route: '/',
      title: 'Chào mừng đến HOLO Equipment',
      body: 'Hướng dẫn sẽ đi lần lượt qua các màn chính, từ chuẩn bị cửa hàng, kho thiết bị tới cho thuê và báo cáo. Bấm "Tiếp" để xem, "Bỏ qua" để dừng; mở lại và tiếp tục bất cứ lúc nào ở mục Hướng dẫn.',
    },
    {
      target: ['nav-main', 'nav-mobile-menu'],
      title: 'Menu chính',
      body: 'Các màn được chia theo nhóm: Cho thuê, Kho thiết bị, Quản trị. Bạn chỉ thấy các màn mà tài khoản được phép dùng.',
      side: 'bottom',
    },
    {
      target: 'nav-new-rental',
      device: 'desktop',
      optional: true,
      title: 'Tạo đơn thuê (F1)',
      body: 'Bấm đây hoặc phím F1 ở bất kỳ đâu để báo giá, đặt thiết bị cho khách.',
      side: 'bottom',
    },
    {
      target: 'dashboard-stats',
      optional: true,
      title: 'Hôm nay có gì',
      body: 'Số máy đang cho thuê, máy sẵn sàng, đơn quá hạn trả và doanh thu hôm nay. Bên dưới là thiết bị cần bàn giao, đơn sắp đến hạn trả, máy bị khóa an toàn.',
      side: 'bottom',
    },
    {
      target: 'onb-checklist',
      optional: true,
      title: 'Việc cần làm để bắt đầu',
      body: 'Danh sách 6 việc tự đánh dấu khi bạn làm xong (tính từ dữ liệu cửa hàng). Bấm một việc để được hướng dẫn từng bước.',
      side: 'bottom',
    },
    {
      target: 'onb-help',
      title: 'Cần trợ giúp?',
      body: 'Nút ❓ ở góc màn hình mở hướng dẫn từ màn đang xem đến hết, hoặc chỉ màn đó. Trang Hướng dẫn trong menu cho xem lại toàn bộ hoặc tiếp tục từ chỗ dừng.',
      side: 'left',
    },
  ],
};

const storeInfo: TourDef = {
  id: 'store-info',
  title: 'Thông tin cửa hàng và hợp đồng',
  screen: 'Cài đặt cửa hàng',
  summary: 'Tên, số điện thoại, địa chỉ, điều khoản in trên hợp đồng.',
  routes: ['/settings'],
  perms: ['settings.manage'],
  steps: [
    {
      target: 'settings-store',
      route: '/settings',
      title: 'Thông tin cửa hàng',
      body: 'Điền số điện thoại, địa chỉ, mã số thuế. Các thông tin này được in trên hợp đồng và biên bản bàn giao.',
      side: 'bottom',
    },
    {
      target: 'settings-contract',
      title: 'Điều khoản hợp đồng',
      body: 'Mỗi dòng một điều khoản, in trong hợp đồng thuê thiết bị. Để trống sẽ dùng điều khoản mẫu; hãy tự rà soát cho phù hợp với cửa hàng.',
      side: 'top',
    },
    {
      target: 'settings-rental',
      optional: true,
      title: 'Phí vận chuyển và thời gian chuẩn bị',
      body: 'Phí mỗi chuyến, phí mỗi km khi giao tận công trình; thời gian kiểm tra máy giữa hai đơn; ân hạn trả trễ.',
      side: 'top',
    },
    {
      target: 'settings-bank',
      optional: true,
      title: 'Nhận chuyển khoản VietQR',
      body: 'Nhập ngân hàng và số tài khoản để hiện mã VietQR khi thu tiền và trên hợp đồng.',
      side: 'top',
    },
    {
      target: 'settings-save',
      title: 'Lưu cài đặt',
      body: 'Bấm "Lưu cài đặt" sau khi sửa. Việc này trong danh sách tự đánh dấu xong khi đã có số điện thoại hoặc địa chỉ.',
      side: 'bottom',
    },
  ],
};

const assetTypes: TourDef = {
  id: 'asset-types',
  title: 'Loại thiết bị và bảng giá thuê',
  screen: 'Loại thiết bị & giá',
  summary: 'Giá theo giờ, ngày, tuần; tiền cọc; theo dõi theo serial hay theo số lượng; chu kỳ bảo dưỡng.',
  routes: ['/asset-types'],
  perms: ['assets.write'],
  steps: [
    {
      target: 'asset-types-list',
      route: '/asset-types',
      title: 'Bảng giá theo loại thiết bị',
      body: 'Mỗi loại (máy xúc mini, máy đầm, máy phát, giàn giáo...) có một bảng giá: giờ, ngày, tuần, tiền cọc. Giá tính theo tuần → ngày → giờ, giờ lẻ không vượt giá một ngày.',
      side: 'top',
    },
    {
      target: 'asset-types-add',
      optional: true,
      title: 'Thêm loại thiết bị',
      body: 'Bấm "Thêm loại thiết bị" để mở form. Hướng dẫn sẽ tự đi tiếp khi form hiện ra.',
      side: 'bottom',
      advanceWhen: { appear: 'asset-type-form' },
    },
    {
      target: 'asset-type-form',
      optional: true,
      title: 'Giá thuê và phụ phí',
      body: 'Chọn theo dõi theo serial (máy từng chiếc) hay theo số lượng (giàn giáo, cốp pha). Nhập giá giờ / ngày / tuần, tiền cọc, giá bồi thường khi mất, giờ máy miễn phí mỗi ngày, phí vượt giờ máy, chu kỳ bảo dưỡng. Bấm Lưu khi xong.',
      side: 'top',
    },
  ],
};

const assets: TourDef = {
  id: 'assets',
  title: 'Thiết bị và kiểm định',
  screen: 'Thiết bị',
  summary: 'Thêm máy theo serial hoặc kho số lượng, giờ máy, kiểm định có hạn.',
  routes: ['/assets'],
  perms: ['assets.write'],
  steps: [
    {
      target: 'assets-add',
      route: '/assets',
      title: 'Thêm thiết bị',
      body: 'Bấm "Thêm thiết bị" để mở form: loại thiết bị, serial hoặc số lượng, chi nhánh, giờ máy hiện tại. Hướng dẫn sẽ tự đi tiếp khi form hiện ra.',
      side: 'bottom',
      advanceWhen: { appear: 'asset-form' },
    },
    {
      target: 'asset-form',
      optional: true,
      title: 'Thông tin thiết bị',
      body: 'Máy theo serial: nhập số serial, giờ máy, lần bảo dưỡng gần nhất. Hàng số lượng: nhập tổng số bộ / tấm. Bấm Lưu khi xong.',
      side: 'top',
    },
    {
      target: 'assets-filter',
      title: 'Tìm và lọc thiết bị',
      body: 'Tìm theo mã, serial, hãng, model; lọc theo trạng thái, nhóm thiết bị, chi nhánh.',
      side: 'bottom',
    },
    {
      target: 'assets-list',
      title: 'Kiểm định và cảnh báo',
      body: 'Cột Cảnh báo báo kiểm định sắp / đã hết hạn và máy sắp đến hạn bảo dưỡng. Bấm một thiết bị để thêm kiểm định, nhập thêm / ghi giảm số lượng, khóa máy không đạt an toàn.',
      side: 'top',
    },
  ],
};

const customers: TourDef = {
  id: 'customers',
  title: 'Khách hàng và công nợ',
  screen: 'Khách hàng',
  summary: 'Thêm khách, CCCD, mã số thuế doanh nghiệp, xem công nợ, thu nợ.',
  routes: ['/customers'],
  perms: ['customers.write'],
  steps: [
    {
      target: 'customers-add',
      route: '/customers',
      title: 'Thêm khách',
      body: 'Bấm "Thêm khách" để mở form. Có thể thêm khách ngay khi tạo đơn thuê. Hướng dẫn sẽ tự đi tiếp khi form hiện ra.',
      side: 'bottom',
      advanceWhen: { appear: 'customer-form' },
    },
    {
      target: 'customer-form',
      optional: true,
      title: 'Giấy tờ của khách',
      body: 'Nhập tên khách hoặc công ty, số điện thoại, CCCD / hộ chiếu, mã số thuế (khách doanh nghiệp), hạn mức nợ. Thiếu giấy tờ thì khi bàn giao cần quản lý nhập PIN.',
      side: 'top',
    },
    {
      target: 'customers-search',
      title: 'Tìm khách và công nợ',
      body: 'Tìm theo tên, SĐT, CCCD, mã số thuế. Đánh dấu "Chỉ khách đang nợ" để xem ai đang nợ; bấm một khách để xem lịch sử thuê và thu nợ.',
      side: 'bottom',
    },
  ],
};

const calendar: TourDef = {
  id: 'calendar',
  title: 'Lịch thiết bị',
  screen: 'Lịch thiết bị',
  summary: 'Xem máy nào trống, máy nào đang ở công trình; bấm ô trống để đặt.',
  routes: ['/calendar'],
  perms: ['rentals.read'],
  steps: [
    {
      target: 'calendar-filter',
      route: '/calendar',
      title: 'Chọn khoảng ngày',
      body: 'Lùi / tới, về hôm nay; xem 7, 14 hoặc 31 ngày; lọc theo nhóm thiết bị và chi nhánh.',
      side: 'bottom',
    },
    {
      target: 'calendar-legend',
      device: 'desktop',
      optional: true,
      title: 'Màu theo trạng thái',
      body: 'Đã đặt, đang thuê, quá hạn trả, đã nhận lại, đã quyết toán và bảo dưỡng. Vạch đỏ là giờ hiện tại.',
      side: 'left',
    },
    {
      target: 'calendar-grid',
      title: 'Mỗi thiết bị một dòng',
      body: 'Hàng số lượng (giàn giáo, cốp pha) xếp làn kèm số bộ. Bấm ô trống để tạo đơn với thiết bị và ngày đó; bấm một thanh để mở đơn. Hệ thống không cho đặt quá số còn, kể cả khi hai người đặt cùng lúc.',
      side: 'top',
    },
  ],
};

const rentalNew: TourDef = {
  id: 'rental-new',
  title: 'Báo giá và đặt thiết bị',
  screen: 'Tạo đơn thuê',
  summary: 'Chọn thời gian, thiết bị còn trống, khách hàng, giao tận công trình, tiền cọc; lưu báo giá hoặc đặt.',
  routes: ['/rentals/new'],
  perms: ['rentals.create'],
  steps: [
    {
      target: 'rental-new-time',
      route: '/rentals/new',
      title: '1. Thời gian thuê',
      body: 'Chọn giờ giao và giờ trả thiết bị. Có thể lọc theo nhóm thiết bị và chi nhánh.',
      side: 'bottom',
    },
    {
      target: 'rental-new-assets',
      title: '2. Chọn thiết bị còn trống',
      body: 'Chỉ thiết bị còn trống trong khoảng đó mới chọn được, hàng số lượng hiện số còn. Một đơn có thể nhiều máy; mỗi dòng hiện giá đã tính sẵn và tiền cọc.',
      side: 'top',
    },
    {
      target: 'rental-new-customer',
      title: '3. Khách hàng',
      body: 'Tìm khách theo tên, SĐT, CCCD hoặc thêm khách mới ngay tại đây.',
      side: 'top',
    },
    {
      target: 'rental-new-terms',
      title: '4. Giao nhận, tiền cọc, giảm giá',
      body: 'Khách tự lấy hoặc giao tận công trình (phí vận chuyển tự tính theo km và số chuyến). Sửa tiền cọc, giảm giá (ghi lý do; vượt hạn mức cần PIN quản lý).',
      side: 'top',
    },
    {
      target: 'rental-new-submit',
      title: 'Lưu báo giá hoặc đặt thiết bị',
      body: '"Lưu báo giá" không giữ lịch. "Đặt thiết bị (giữ lịch)" giữ lịch ngay và mở đơn để in hợp đồng, thu cọc, bàn giao.',
      side: 'top',
    },
  ],
};

const handover: TourDef = {
  id: 'handover',
  title: 'Bàn giao, nhận lại, thu tiền',
  screen: 'Bàn giao / nhận lại',
  summary: 'Mở đơn thuê để in hợp đồng, thu cọc, bàn giao, nhận lại thiết bị và quyết toán.',
  routes: ['/rentals'],
  perms: ['rentals.read'],
  steps: [
    {
      target: 'rentals-filter',
      // Không dùng '/rentals': bộ chạy khớp theo tiền tố nên ở /rentals/new (màn trước) sẽ không chuyển trang.
      // '?status=' = danh sách mọi trạng thái, giống bấm menu Đơn thuê.
      route: '/rentals?status=',
      title: 'Tìm đơn thuê',
      body: 'Tìm theo số hợp đồng, tên khách, SĐT, serial; lọc theo trạng thái (có cả Quá hạn trả), chi nhánh, ngày.',
      side: 'bottom',
    },
    {
      target: 'rentals-list',
      title: 'Mở một đơn',
      body: 'Bấm vào một đơn để mở. Mọi việc với khách (in hợp đồng, thu tiền, bàn giao, nhận lại thiết bị) làm trong đơn. Hướng dẫn sẽ tự đi tiếp khi đơn mở ra.',
      side: 'top',
      advanceWhen: { appear: 'rental-actions' },
    },
    {
      target: 'rental-actions',
      // Màn chi tiết của một đơn ('/rentals/' + id): người dùng bấm vào đơn thì đi tiếp; bấm "Tiếp" khi chưa mở đơn thì bỏ qua.
      // Thiếu route thì bước kế thừa '/rentals?status=' và lõi kéo người dùng về danh sách ngay khi đơn vừa mở.
      route: '/rentals/',
      optional: true,
      title: 'Bàn giao, nhận lại thiết bị',
      body: 'Nút đổi theo trạng thái đơn: Bàn giao (ghi giờ máy, nhiên liệu, phụ kiện, ảnh, giấy tờ giữ) → Nhận lại (trả từng phần, ghi số hỏng / mất; tự tính phí trễ, vượt giờ máy, nhiên liệu) → Quyết toán & đóng đơn. Có cả Gia hạn, Đổi máy, Sự cố tại chỗ và In hợp đồng.',
      side: 'bottom',
    },
    {
      target: 'rental-payments',
      optional: true,
      title: 'Thu tiền và cọc',
      body: 'Tiền thuê, vận chuyển, phụ phí, đã thu, còn phải thu. Thu cọc, thu tiền bằng tiền mặt, chuyển khoản VietQR hoặc thẻ. Khi quyết toán, phụ phí được cấn trừ vào cọc, phần dư hoàn lại hoặc ghi công nợ.',
      side: 'top',
    },
  ],
};

const maintenance: TourDef = {
  id: 'maintenance',
  title: 'Bảo dưỡng và sửa chữa',
  screen: 'Bảo dưỡng',
  summary: 'Phiếu bảo dưỡng định kỳ, sửa chữa, kiểm định; máy đang bảo dưỡng bị khóa lịch.',
  routes: ['/maintenance'],
  perms: ['maintenance.read'],
  steps: [
    {
      target: 'maintenance-filter',
      route: '/maintenance',
      title: 'Phiếu chưa xong và đã xong',
      body: 'Lọc theo trạng thái (chưa xong, hoàn tất, đã hủy) và loại phiếu: bảo dưỡng định kỳ, sửa chữa, kiểm định.',
      side: 'bottom',
    },
    {
      target: 'maintenance-list',
      title: 'Tự lập phiếu khi đến hạn',
      body: 'Máy ở kho đủ giờ máy hoặc đủ ngày theo chu kỳ được tự lập phiếu và khóa lịch. Thiết bị trả về bị hỏng cũng tự có phiếu sửa. Bấm Bắt đầu / Hoàn tất, ghi tiền công và phụ tùng.',
      side: 'top',
    },
    {
      target: 'maintenance-add',
      optional: true,
      title: 'Lập phiếu',
      body: 'Lập phiếu bảo dưỡng / sửa chữa bằng tay: chọn thiết bị, thời gian (giữ lịch) và nội dung.',
      side: 'left',
    },
  ],
};

const shifts: TourDef = {
  id: 'shifts',
  title: 'Ca làm việc và tiền mặt',
  screen: 'Ca & tiền mặt',
  summary: 'Mở ca, kết ca, đối soát tiền mặt thu trong ca.',
  routes: ['/shifts'],
  perms: ['shifts.open_close'],
  steps: [
    {
      target: 'shifts-current',
      route: '/shifts',
      title: 'Ca hiện tại',
      body: 'Mở ca với số tiền mặt đầu ca. Mọi khoản thu, chi tiền mặt của đơn thuê được tính vào ca đang mở.',
      side: 'bottom',
    },
    {
      target: 'shifts-history',
      optional: true,
      title: 'Lịch sử ca',
      body: 'Cuối ca đếm tiền và bấm Kết ca: lệch so với dự kiến thì phải ghi chú. Bấm một ca để xem, in phiếu ca.',
      side: 'top',
    },
  ],
};

const reports: TourDef = {
  id: 'reports',
  title: 'Báo cáo',
  screen: 'Báo cáo',
  summary: 'Doanh thu, lợi nhuận, công suất, khấu hao từng thiết bị, công nợ; xuất Excel.',
  routes: ['/reports'],
  perms: ['reports.view'],
  steps: [
    {
      target: 'reports-filter',
      route: '/reports',
      title: 'Khoảng ngày và chi nhánh',
      body: 'Chọn hôm nay, 7 ngày, tháng này hoặc khoảng tùy ý; lọc theo chi nhánh.',
      side: 'bottom',
    },
    {
      target: 'reports-stats',
      optional: true,
      title: 'Số liệu tổng',
      body: 'Doanh thu ghi nhận khi nhận lại đủ thiết bị (tiền thuê + vận chuyển + phụ phí − giảm giá), chi phí bảo dưỡng và lợi nhuận.',
      side: 'bottom',
    },
    {
      target: 'reports-tabs',
      title: 'Các loại báo cáo',
      body: 'Hiệu quả từng tài sản (số lượt, đơn vị·giờ thuê, công suất, chi phí bảo dưỡng, khấu hao, lợi nhuận), doanh thu theo ngày, công nợ khách hàng.',
      side: 'bottom',
    },
    {
      target: 'reports-export',
      title: 'Xuất Excel / CSV',
      body: 'Tải báo cáo về máy để gửi kế toán hoặc lưu trữ.',
      side: 'left',
    },
  ],
};

const printing: TourDef = {
  id: 'printing',
  title: 'In hợp đồng',
  summary: 'Khổ giấy, điều khoản, in hợp đồng và biên bản từ đơn thuê.',
  perms: ['settings.manage'],
  steps: [
    {
      target: 'settings-contract',
      route: '/settings',
      title: 'Điều khoản và khổ giấy',
      body: 'Sửa điều khoản in trong hợp đồng, chọn khổ giấy A4. Bật "In im lặng" để in thẳng ra máy in mặc định.',
      side: 'top',
    },
    {
      target: 'rentals-list',
      route: '/rentals',
      title: 'In từ đơn thuê',
      body: 'Mở một đơn rồi bấm "In hợp đồng" (hoặc "In báo giá"). Biên bản bàn giao, biên bản nhận lại in từ cùng nút đó sau khi bàn giao / nhận lại.',
      side: 'top',
    },
  ],
};

export const TOURS: TourDef[] = [welcome, storeInfo, assetTypes, assets, customers, calendar, rentalNew, handover, maintenance, shifts, reports, printing];

/**
 * Hành trình đầy đủ: đi liền mạch qua các màn theo thứ tự nghiệp vụ cho thuê thiết bị
 * (cài đặt → loại thiết bị / giá → thiết bị → khách → lịch thiết bị → tạo đơn thuê, cọc → bàn giao / nhận lại →
 * bảo dưỡng → ca → báo cáo). Màn người dùng không có quyền thì tự bỏ qua (nhân viên cho thuê: Tổng quan → Khách hàng →
 * Lịch thiết bị → Tạo đơn thuê → Bàn giao / nhận lại → Bảo dưỡng → Ca & tiền mặt; kỹ thuật: Tổng quan → Lịch thiết bị →
 * Bàn giao / nhận lại → Bảo dưỡng).
 */
export const FULL_JOURNEY: JourneyDef = {
  id: 'journey-full',
  title: 'Hướng dẫn đầy đủ',
  summary: 'Đi lần lượt qua các màn chính, từ chuẩn bị cửa hàng, kho thiết bị tới cho thuê, bàn giao, nhận lại, bảo dưỡng và xem báo cáo.',
  tourIds: ['welcome', 'store-info', 'asset-types', 'assets', 'customers', 'calendar', 'rental-new', 'handover', 'maintenance', 'shifts', 'reports'],
  autoStartRoles: ['admin'],
};
export const JOURNEYS: JourneyDef[] = [FULL_JOURNEY];

/** Checklist người mới (chỉ hiện cho chủ cửa hàng, xem CHECKLIST_PERM). */
export const CHECKLIST: ChecklistItemDef[] = [
  { id: 'store-info', title: 'Điền thông tin cửa hàng', tourId: 'store-info', fact: 'storeInfo' },
  { id: 'first-asset', title: 'Thêm thiết bị đầu tiên', tourId: 'assets', fact: 'hasAsset' },
  { id: 'first-rental', title: 'Tạo đơn thuê đầu tiên', tourId: 'rental-new', fact: 'hasRental' },
  { id: 'handover', title: 'Bàn giao thiết bị cho khách', tourId: 'handover', fact: 'hasHandover' },
  { id: 'print', title: 'In hợp đồng', tourId: 'printing', events: ['print:rental'] },
  { id: 'reports', title: 'Xem báo cáo', tourId: 'reports', events: ['visit:/reports'] },
];

/** Quyền cần có để thấy checklist người mới (chủ cửa hàng). */
export const CHECKLIST_PERM = 'settings.manage';
