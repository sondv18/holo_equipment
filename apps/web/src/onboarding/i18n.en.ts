// SPDX-License-Identifier: GPL-3.0-or-later
// Bản dịch tiếng Anh của module Hướng dẫn. Khóa = câu tiếng Việt gốc (như packages/shared/src/i18n/en).
// Để riêng trong module để chép sang app HOLO khác chỉ cần chép cả thư mục onboarding/.
const en: Record<string, string> = {
  // Giao diện chung
  'Hướng dẫn': 'Guide',
  'Hướng dẫn màn này': 'Guide for this screen',
  'Tiếp': 'Next',
  'Trước': 'Back',
  'Xong': 'Done',
  'Đóng': 'Close',
  'Bước {current}/{total}': 'Step {current}/{total}',
  'Xem': 'Start',
  'Xem lại': 'Replay',
  'Đã xem': 'Viewed',
  'Có cập nhật': 'Updated',
  'Mới': 'New',
  'Tất cả hướng dẫn': 'All guides',
  'Hướng dẫn từng bước': 'Step-by-step guides',
  'Bấm "Xem" để được chỉ từng bước ngay trên màn hình. Chỉ liệt kê các màn tài khoản của bạn được dùng.':
    'Click "Start" for an on-screen walkthrough. Only screens your account can use are listed.',
  'Hiện lại hướng dẫn cho người mới': 'Show beginner guides again',
  'Đã bật lại hướng dẫn cho người mới.': 'Beginner guides are back on.',
  'Bật hướng dẫn và mẹo trên màn hình': 'Show on-screen guides and tips',
  'Tắt thì không tự hiện hướng dẫn, ẩn nút ❓ và danh sách việc cần làm. Lưu riêng trên máy này cho tài khoản của bạn.':
    'When off, guides no longer start on their own and the ❓ button and to-do list are hidden. Saved on this device for your account.',
  'Hướng dẫn đang tắt. Bật lại để dùng nút ❓ và danh sách việc cần làm.': 'Guides are turned off. Turn them on to use the ❓ button and the to-do list.',
  'Hướng dẫn đã bị tắt khi đóng gói phần mềm.': 'Guides were disabled when this build was made.',
  'Hướng dẫn nhanh (văn bản)': 'Quick guide (text)',
  'Bản hướng dẫn dạng chữ hiện có bằng tiếng Việt.': 'The text guide is currently available in Vietnamese only.',
  'Không mở được hướng dẫn trên màn này.': 'Could not open the guide on this screen.',
  'Màn này chưa có hướng dẫn từng bước. Xem tất cả hướng dẫn?': 'This screen has no walkthrough yet. See all guides?',
  // Checklist
  'Việc cần làm để bắt đầu': 'Getting started',
  'Bấm một việc để được hướng dẫn từng bước.': 'Click a task for a step-by-step walkthrough.',
  '{done}/{total} việc': '{done}/{total} tasks',
  'Thu gọn': 'Collapse',
  'Mở rộng': 'Expand',
  'Ẩn': 'Hide',
  'Hiện danh sách việc cần làm': 'Show the to-do list',
  'Đã ẩn danh sách việc cần làm. Mở lại ở trang Hướng dẫn.': 'To-do list hidden. Reopen it from the Guide page.',
  'Tuyệt vời! Bạn đã hoàn thành các bước bắt đầu.': 'Great! You have finished getting started.',
  'Điền thông tin cửa hàng': 'Fill in store details',
  'Thêm xe đầu tiên': 'Add your first vehicle',
  'Tạo đơn thuê đầu tiên': 'Create your first rental',
  'Giao xe cho khách': 'Hand over a vehicle',
  'In hợp đồng': 'Print a contract',
  'Xem báo cáo': 'View reports',
  // Tour: HOLO Equipment (cho thuê thiết bị)
  'Chào mừng đến HOLO Equipment':
    'Welcome to HOLO Equipment',
  'Hướng dẫn sẽ đi lần lượt qua các màn chính, từ chuẩn bị cửa hàng, kho thiết bị tới cho thuê và báo cáo. Bấm "Tiếp" để xem, "Bỏ qua" để dừng; mở lại và tiếp tục bất cứ lúc nào ở mục Hướng dẫn.':
    'This guide walks you through the main screens, from setting up the store and the equipment yard to renting and reports. Click "Next" to continue, "Skip" to stop; reopen and resume any time from the Guide menu.',
  'Các màn được chia theo nhóm: Cho thuê, Kho thiết bị, Quản trị. Bạn chỉ thấy các màn mà tài khoản được phép dùng.':
    'Screens are grouped: Rentals, Equipment yard, Administration. You only see the screens your account is allowed to use.',
  'Bấm đây hoặc phím F1 ở bất kỳ đâu để báo giá, đặt thiết bị cho khách.':
    'Click here or press F1 anywhere to quote or book equipment for a customer.',
  'Số máy đang cho thuê, máy sẵn sàng, đơn quá hạn trả và doanh thu hôm nay. Bên dưới là thiết bị cần bàn giao, đơn sắp đến hạn trả, máy bị khóa an toàn.':
    'Machines on rent, machines ready, overdue rentals and today\'s revenue. Below are equipment to hand over, rentals due back soon and machines locked for safety.',
  'Điền số điện thoại, địa chỉ, mã số thuế. Các thông tin này được in trên hợp đồng và biên bản bàn giao.':
    'Fill in phone, address and tax code. They are printed on contracts and handover records.',
  'Mỗi dòng một điều khoản, in trong hợp đồng thuê thiết bị. Để trống sẽ dùng điều khoản mẫu; hãy tự rà soát cho phù hợp với cửa hàng.':
    'One term per line, printed on the equipment rental contract. Leave empty to use the sample terms; review them to fit your business.',
  'Phí vận chuyển và thời gian chuẩn bị':
    'Transport fees and preparation time',
  'Phí mỗi chuyến, phí mỗi km khi giao tận công trình; thời gian kiểm tra máy giữa hai đơn; ân hạn trả trễ.':
    'Fee per trip and per km for site delivery; inspection time between two rentals; late-return grace period.',
  'Loại thiết bị và bảng giá thuê':
    'Equipment types and rental prices',
  'Loại thiết bị & giá':
    'Equipment types & prices',
  'Giá theo giờ, ngày, tuần; tiền cọc; theo dõi theo serial hay theo số lượng; chu kỳ bảo dưỡng.':
    'Hourly, daily, weekly prices; deposit; tracked by serial or by quantity; service interval.',
  'Bảng giá theo loại thiết bị':
    'Price list per equipment type',
  'Mỗi loại (máy xúc mini, máy đầm, máy phát, giàn giáo...) có một bảng giá: giờ, ngày, tuần, tiền cọc. Giá tính theo tuần → ngày → giờ, giờ lẻ không vượt giá một ngày.':
    'Each type (mini excavator, plate compactor, generator, scaffolding...) has a price list: hour, day, week, deposit. Prices go week → day → hour; extra hours never exceed one day\'s price.',
  'Thêm loại thiết bị':
    'Add equipment type',
  'Bấm "Thêm loại thiết bị" để mở form. Hướng dẫn sẽ tự đi tiếp khi form hiện ra.':
    'Click "Add equipment type" to open the form. The guide continues once the form appears.',
  'Chọn theo dõi theo serial (máy từng chiếc) hay theo số lượng (giàn giáo, cốp pha). Nhập giá giờ / ngày / tuần, tiền cọc, giá bồi thường khi mất, giờ máy miễn phí mỗi ngày, phí vượt giờ máy, chu kỳ bảo dưỡng. Bấm Lưu khi xong.':
    'Choose tracking by serial (one machine each) or by quantity (scaffolding, formwork). Enter hourly / daily / weekly price, deposit, replacement price if lost, free engine hours per day, fee per extra engine hour, service interval. Click Save when done.',
  'Thiết bị và kiểm định':
    'Equipment and inspections',
  'Thiết bị':
    'Equipment',
  'Thêm máy theo serial hoặc kho số lượng, giờ máy, kiểm định có hạn.':
    'Add machines by serial or quantity stock, engine hours, inspections with expiry.',
  'Thêm thiết bị':
    'Add equipment',
  'Bấm "Thêm thiết bị" để mở form: loại thiết bị, serial hoặc số lượng, chi nhánh, giờ máy hiện tại. Hướng dẫn sẽ tự đi tiếp khi form hiện ra.':
    'Click "Add equipment" to open the form: equipment type, serial or quantity, branch, current engine hours. The guide continues once the form appears.',
  'Thông tin thiết bị':
    'Equipment details',
  'Máy theo serial: nhập số serial, giờ máy, lần bảo dưỡng gần nhất. Hàng số lượng: nhập tổng số bộ / tấm. Bấm Lưu khi xong.':
    'Serial machines: enter serial number, engine hours, last service. Quantity stock: enter the total sets / panels. Click Save when done.',
  'Tìm và lọc thiết bị':
    'Search and filter equipment',
  'Tìm theo mã, serial, hãng, model; lọc theo trạng thái, nhóm thiết bị, chi nhánh.':
    'Search by code, serial, brand, model; filter by status, equipment group, branch.',
  'Kiểm định và cảnh báo':
    'Inspections and warnings',
  'Cột Cảnh báo báo kiểm định sắp / đã hết hạn và máy sắp đến hạn bảo dưỡng. Bấm một thiết bị để thêm kiểm định, nhập thêm / ghi giảm số lượng, khóa máy không đạt an toàn.':
    'The Warnings column flags inspections expiring or expired and machines due for service. Click an item to add inspections, receive / write off stock, or lock a machine that failed safety checks.',
  'Thêm khách, CCCD, mã số thuế doanh nghiệp, xem công nợ, thu nợ.':
    'Add customers, ID, company tax code, view debt, collect debt.',
  'Nhập tên khách hoặc công ty, số điện thoại, CCCD / hộ chiếu, mã số thuế (khách doanh nghiệp), hạn mức nợ. Thiếu giấy tờ thì khi bàn giao cần quản lý nhập PIN.':
    'Enter customer or company name, phone, ID / passport, tax code (business customers), credit limit. Missing documents require a manager PIN at handover.',
  'Tìm theo tên, SĐT, CCCD, mã số thuế. Đánh dấu "Chỉ khách đang nợ" để xem ai đang nợ; bấm một khách để xem lịch sử thuê và thu nợ.':
    'Search by name, phone, ID, tax code. Tick "Only customers in debt" to see who owes; click a customer to see rental history and collect debt.',
  'Lịch thiết bị':
    'Equipment calendar',
  'Xem máy nào trống, máy nào đang ở công trình; bấm ô trống để đặt.':
    'See which machines are free and which are on site; click an empty cell to book.',
  'Lùi / tới, về hôm nay; xem 7, 14 hoặc 31 ngày; lọc theo nhóm thiết bị và chi nhánh.':
    'Back / forward, today; show 7, 14 or 31 days; filter by equipment group and branch.',
  'Đã đặt, đang thuê, quá hạn trả, đã nhận lại, đã quyết toán và bảo dưỡng. Vạch đỏ là giờ hiện tại.':
    'Booked, on rent, overdue, returned, settled and maintenance. The red line is the current time.',
  'Mỗi thiết bị một dòng':
    'One row per item',
  'Hàng số lượng (giàn giáo, cốp pha) xếp làn kèm số bộ. Bấm ô trống để tạo đơn với thiết bị và ngày đó; bấm một thanh để mở đơn. Hệ thống không cho đặt quá số còn, kể cả khi hai người đặt cùng lúc.':
    'Quantity stock (scaffolding, formwork) is laid out in lanes with the number of sets. Click an empty cell to create a rental for that item and date; click a bar to open the rental. The system never books more than what is available, even when two people book at once.',
  'Báo giá và đặt thiết bị':
    'Quote and book equipment',
  'Chọn thời gian, thiết bị còn trống, khách hàng, giao tận công trình, tiền cọc; lưu báo giá hoặc đặt.':
    'Choose time, available equipment, customer, site delivery, deposit; save a quote or book.',
  'Chọn giờ giao và giờ trả thiết bị. Có thể lọc theo nhóm thiết bị và chi nhánh.':
    'Choose handover and return time. You can filter by equipment group and branch.',
  '2. Chọn thiết bị còn trống':
    '2. Choose available equipment',
  'Chỉ thiết bị còn trống trong khoảng đó mới chọn được, hàng số lượng hiện số còn. Một đơn có thể nhiều máy; mỗi dòng hiện giá đã tính sẵn và tiền cọc.':
    'Only equipment free in that period can be chosen; quantity stock shows how many are left. One rental can hold many machines; each line shows its calculated price and deposit.',
  '4. Giao nhận, tiền cọc, giảm giá':
    '4. Delivery, deposit, discount',
  'Khách tự lấy hoặc giao tận công trình (phí vận chuyển tự tính theo km và số chuyến). Sửa tiền cọc, giảm giá (ghi lý do; vượt hạn mức cần PIN quản lý).':
    'Customer pickup or delivery to site (transport fee calculated from km and number of trips). Adjust deposit and discount (with a reason; above the limit needs a manager PIN).',
  'Lưu báo giá hoặc đặt thiết bị':
    'Save a quote or book equipment',
  '"Lưu báo giá" không giữ lịch. "Đặt thiết bị (giữ lịch)" giữ lịch ngay và mở đơn để in hợp đồng, thu cọc, bàn giao.':
    '"Save quote" does not hold the schedule. "Book equipment (hold schedule)" holds it right away and opens the rental to print the contract, take the deposit and hand over.',
  'Bàn giao, nhận lại, thu tiền':
    'Handover, return, payments',
  'Bàn giao / nhận lại':
    'Handover / return',
  'Mở đơn thuê để in hợp đồng, thu cọc, bàn giao, nhận lại thiết bị và quyết toán.':
    'Open a rental to print the contract, take the deposit, hand over, receive equipment back and settle.',
  'Tìm theo số hợp đồng, tên khách, SĐT, serial; lọc theo trạng thái (có cả Quá hạn trả), chi nhánh, ngày.':
    'Search by contract number, customer, phone, serial; filter by status (including Overdue), branch, date.',
  'Bấm vào một đơn để mở. Mọi việc với khách (in hợp đồng, thu tiền, bàn giao, nhận lại thiết bị) làm trong đơn. Hướng dẫn sẽ tự đi tiếp khi đơn mở ra.':
    'Click a rental to open it. Everything with the customer (print contract, payments, handover, return) is done in the rental. The guide continues once the rental opens.',
  'Bàn giao, nhận lại thiết bị':
    'Handing over and receiving equipment',
  'Nút đổi theo trạng thái đơn: Bàn giao (ghi giờ máy, nhiên liệu, phụ kiện, ảnh, giấy tờ giữ) → Nhận lại (trả từng phần, ghi số hỏng / mất; tự tính phí trễ, vượt giờ máy, nhiên liệu) → Quyết toán & đóng đơn. Có cả Gia hạn, Đổi máy, Sự cố tại chỗ và In hợp đồng.':
    'Buttons follow the rental status: Hand over (engine hours, fuel, accessories, photos, documents held) → Receive back (partial returns, damaged / lost counts; late fee, extra engine hours and fuel calculated) → Settle & close. Also Extend, Swap machine, On-site incident and Print contract.',
  'Tiền thuê, vận chuyển, phụ phí, đã thu, còn phải thu. Thu cọc, thu tiền bằng tiền mặt, chuyển khoản VietQR hoặc thẻ. Khi quyết toán, phụ phí được cấn trừ vào cọc, phần dư hoàn lại hoặc ghi công nợ.':
    'Rent, transport, charges, paid and balance due. Take deposits and payments in cash, VietQR bank transfer or card. On settlement, charges are deducted from the deposit; the rest is refunded or recorded as debt.',
  'Bảo dưỡng và sửa chữa':
    'Maintenance and repairs',
  'Bảo dưỡng':
    'Maintenance',
  'Phiếu bảo dưỡng định kỳ, sửa chữa, kiểm định; máy đang bảo dưỡng bị khóa lịch.':
    'Periodic service, repair and inspection orders; machines under maintenance are locked on the calendar.',
  'Phiếu chưa xong và đã xong':
    'Open and finished orders',
  'Lọc theo trạng thái (chưa xong, hoàn tất, đã hủy) và loại phiếu: bảo dưỡng định kỳ, sửa chữa, kiểm định.':
    'Filter by status (open, done, cancelled) and order type: periodic service, repair, inspection.',
  'Tự lập phiếu khi đến hạn':
    'Orders created automatically when due',
  'Máy ở kho đủ giờ máy hoặc đủ ngày theo chu kỳ được tự lập phiếu và khóa lịch. Thiết bị trả về bị hỏng cũng tự có phiếu sửa. Bấm Bắt đầu / Hoàn tất, ghi tiền công và phụ tùng.':
    'Machines in the yard that reach their engine-hour or day interval get a service order and are locked automatically. Equipment returned damaged also gets a repair order. Click Start / Complete and record labour and parts.',
  'Lập phiếu':
    'New order',
  'Lập phiếu bảo dưỡng / sửa chữa bằng tay: chọn thiết bị, thời gian (giữ lịch) và nội dung.':
    'Create a service / repair order by hand: choose the equipment, time (holds the schedule) and description.',
  'Doanh thu, lợi nhuận, công suất, khấu hao từng thiết bị, công nợ; xuất Excel.':
    'Revenue, profit, utilization, depreciation per item, customer debt; Excel export.',
  'Doanh thu ghi nhận khi nhận lại đủ thiết bị (tiền thuê + vận chuyển + phụ phí − giảm giá), chi phí bảo dưỡng và lợi nhuận.':
    'Revenue is recognized when all equipment is back (rent + transport + charges − discount), with maintenance cost and profit.',
  'Hiệu quả từng tài sản (số lượt, đơn vị·giờ thuê, công suất, chi phí bảo dưỡng, khấu hao, lợi nhuận), doanh thu theo ngày, công nợ khách hàng.':
    'Asset performance (rentals, unit-hours rented, utilization, maintenance cost, depreciation, profit), revenue by day, customer debt.',
  'Mở một đơn rồi bấm "In hợp đồng" (hoặc "In báo giá"). Biên bản bàn giao, biên bản nhận lại in từ cùng nút đó sau khi bàn giao / nhận lại.':
    'Open a rental and click "Print contract" (or "Print quote"). Handover and return records print from the same button after handover / return.',
  'Đi lần lượt qua các màn chính, từ chuẩn bị cửa hàng, kho thiết bị tới cho thuê, bàn giao, nhận lại, bảo dưỡng và xem báo cáo.':
    'Go through the main screens in order, from setting up the store and equipment yard to renting, handover, return, maintenance and reports.',
  'Thêm thiết bị đầu tiên':
    'Add your first equipment',
  'Bàn giao thiết bị cho khách':
    'Hand equipment over to a customer',
  // Tour: Chào mừng
  'Làm quen menu, nút tạo đơn thuê và danh sách việc cần làm.': 'Get to know the menu, the new-rental button and the to-do list.',
  'Menu chính': 'Main menu',
  'Tạo đơn thuê (F1)': 'New rental (F1)',
  'Hôm nay có gì': 'Today at a glance',
  'Số xe đang cho thuê, xe sẵn sàng, đơn quá hạn trả và doanh thu hôm nay. Bên dưới là xe cần giao, xe sắp về, giấy tờ sắp hết hạn.':
    "Vehicles on rent, vehicles ready, overdue returns and today's revenue. Below are vehicles to hand over, vehicles due back and expiring documents.",
  'Danh sách 6 việc tự đánh dấu khi bạn làm xong (tính từ dữ liệu cửa hàng). Bấm một việc để được hướng dẫn từng bước.':
    'Six tasks that tick themselves off as you complete them (based on your store data). Click a task for a step-by-step walkthrough.',
  'Cần trợ giúp?': 'Need help?',
  'Nút ❓ ở góc màn hình mở hướng dẫn từ màn đang xem đến hết, hoặc chỉ màn đó. Trang Hướng dẫn trong menu cho xem lại toàn bộ hoặc tiếp tục từ chỗ dừng.':
    'The ❓ button in the corner runs the guide from the current screen to the end, or just this screen. The Guide page in the menu replays everything or continues where you left off.',
  // Tour: Cài đặt cửa hàng
  'Thông tin cửa hàng và hợp đồng': 'Store details and contract',
  'Tên, số điện thoại, địa chỉ, điều khoản in trên hợp đồng.': 'Name, phone, address and the terms printed on contracts.',
  'Thông tin cửa hàng': 'Store details',
  'Điều khoản hợp đồng': 'Contract terms',
  'Nhận chuyển khoản VietQR': 'Receive VietQR transfers',
  'Nhập ngân hàng và số tài khoản để hiện mã VietQR khi thu tiền và trên hợp đồng.': 'Enter the bank and account number to show a VietQR code when collecting payments and on contracts.',
  'Lưu cài đặt': 'Save settings',
  'Bấm "Lưu cài đặt" sau khi sửa. Việc này trong danh sách tự đánh dấu xong khi đã có số điện thoại hoặc địa chỉ.':
    'Click "Save settings" after editing. This task ticks itself off once a phone number or address is saved.',
  // Tour: Loại xe & giá thuê
  'Giá thuê và phụ phí': 'Rates and extra fees',
  // Tour: Xe & giấy tờ
  // Tour: Khách hàng
  'Khách hàng và công nợ': 'Customers and debts',
  'Thêm khách': 'Add customer',
  'Bấm "Thêm khách" để mở form. Có thể thêm khách ngay khi tạo đơn thuê. Hướng dẫn sẽ tự đi tiếp khi form hiện ra.':
    'Click "Add customer" to open the form. You can also add customers while creating a rental. The guide continues once the form appears.',
  'Giấy tờ của khách': "Customer's documents",
  'Tìm khách và công nợ': 'Find customers and debts',
  // Tour: Lịch xe
  'Chọn khoảng ngày': 'Choose the date range',
  'Màu theo trạng thái': 'Colours by status',
  // Tour: Tạo đơn thuê
  '1. Thời gian thuê': '1. Rental period',
  '3. Khách hàng': '3. Customer',
  'Tìm khách theo tên, SĐT, CCCD hoặc thêm khách mới ngay tại đây.': 'Find the customer by name, phone or ID, or add a new one right here.',
  // Tour: Giao / nhận xe
  'Tìm đơn thuê': 'Find a rental',
  'Mở một đơn': 'Open a rental',
  'Thu tiền và cọc': 'Payments and deposit',
  // Tour: Ca & tiền mặt
  'Ca làm việc và tiền mặt': 'Shifts and cash',
  'Mở ca, kết ca, đối soát tiền mặt thu trong ca.': 'Open and close shifts and reconcile the cash taken in each shift.',
  'Ca hiện tại': 'Current shift',
  'Mở ca với số tiền mặt đầu ca. Mọi khoản thu, chi tiền mặt của đơn thuê được tính vào ca đang mở.': 'Open a shift with the starting cash. Every cash payment or refund on rentals counts towards the open shift.',
  'Lịch sử ca': 'Shift history',
  'Cuối ca đếm tiền và bấm Kết ca: lệch so với dự kiến thì phải ghi chú. Bấm một ca để xem, in phiếu ca.': 'At the end, count the cash and click Close shift; any difference needs a note. Click a shift to view or print it.',
  // Tour: Báo cáo
  'Báo cáo': 'Reports',
  'Khoảng ngày và chi nhánh': 'Date range and branch',
  'Chọn hôm nay, 7 ngày, tháng này hoặc khoảng tùy ý; lọc theo chi nhánh.': 'Pick today, 7 days, this month or a custom range; filter by branch.',
  'Số liệu tổng': 'Totals',
  'Các loại báo cáo': 'Report types',
  'Xuất Excel / CSV': 'Export Excel / CSV',
  'Tải báo cáo về máy để gửi kế toán hoặc lưu trữ.': 'Download the report to send to your accountant or keep.',
  // Tour: In hợp đồng
  'Khổ giấy, điều khoản, in hợp đồng và biên bản từ đơn thuê.': 'Paper size, terms, printing contracts and records from a rental.',
  'Điều khoản và khổ giấy': 'Terms and paper size',
  'Sửa điều khoản in trong hợp đồng, chọn khổ giấy A4. Bật "In im lặng" để in thẳng ra máy in mặc định.': 'Edit the contract terms and choose A4 paper. Turn on silent printing to print straight to the default printer.',
  'In từ đơn thuê': 'Print from a rental',
  'Có gì mới': "What's new",
  // Hành trình
  'Hướng dẫn đầy đủ': 'Complete walkthrough',
  'Tổng quan': 'Overview',
  'Cài đặt cửa hàng': 'Store settings',
  'Khách hàng': 'Customers',
  'Tạo đơn thuê': 'New rental',
  'Ca & tiền mặt': 'Shifts & cash',
  'Tiếp: {screen} →': 'Next: {screen} →',
  'Màn {screen}/{screens} · Bước {current}/{total}': 'Screen {screen}/{screens} · Step {current}/{total}',
  'Bỏ qua': 'Skip',
  'Dừng hướng dẫn': 'Stop the guide',
  'Xem toàn bộ từ đầu': 'Start from the beginning',
  'Tiếp tục từ chỗ dừng': 'Continue where you left off',
  'Đang dừng ở: {screen}': 'Stopped at: {screen}',
  'Từ màn này đến hết': 'From this screen to the end',
  'Chỉ màn này': 'This screen only',
  'Hướng dẫn theo từng màn': 'Guides by screen',
  'Xem lại một màn riêng lẻ.': 'Replay a single screen.',
  'Chạy liền mạch qua {n} màn; màn tài khoản của bạn không dùng sẽ tự bỏ qua.': 'Runs through {n} screens in one go; screens your account cannot use are skipped.',
};

export default en;
