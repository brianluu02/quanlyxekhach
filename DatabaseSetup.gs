/**
 * ============================================================================
 * KHỞI TẠO VÀ CẤU HÌNH HỆ THỐNG QUẢN LÝ ĐẶT VÉ & ĐIỀU ĐỘ XE SÀI GÒN - BÌNH ĐỊNH
 * Cấu trúc 6 Bảng Google Sheets chuẩn hóa 100% tương thích AppSheet & Tự động Đăng kiểm
 * ============================================================================
 */

function setupDatabase() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  const today = new Date();
  const nextMonthStr = Utilities.formatDate(new Date(today.getTime() + 45*24*60*60*1000), Session.getScriptTimeZone() || "GMT+7", "yyyy-MM-dd");
  const in8DaysStr = Utilities.formatDate(new Date(today.getTime() + 8*24*60*60*1000), Session.getScriptTimeZone() || "GMT+7", "yyyy-MM-dd");
  const in3DaysStr = Utilities.formatDate(new Date(today.getTime() + 3*24*60*60*1000), Session.getScriptTimeZone() || "GMT+7", "yyyy-MM-dd");
  const pastDaysStr = Utilities.formatDate(new Date(today.getTime() - 5*24*60*60*1000), Session.getScriptTimeZone() || "GMT+7", "yyyy-MM-dd");

  const tables = {
    Tuyen_Xe: {
      headers: ['Mã tuyến', 'Tên tuyến', 'Điểm xuất phát', 'Điểm kết thúc', 'Giá vé chuẩn'],
      sampleData: [
        ['TX01', 'Sài Gòn - Bình Định', 'Bến xe Miền Đông (TP.HCM)', 'Bến xe Quy Nhơn (Bình Định)', 350000],
        ['TX02', 'Bình Định - Sài Gòn', 'Bến xe Quy Nhơn (Bình Định)', 'Bến xe Miền Đông (TP.HCM)', 350000],
        ['TX03', 'Sài Gòn - An Nhơn', 'Bến xe Miền Đông (TP.HCM)', 'Bến xe An Nhơn (Bình Định)', 340000],
        ['TX04', 'An Nhơn - Sài Gòn', 'Bến xe An Nhơn (Bình Định)', 'Bến xe Miền Đông (TP.HCM)', 340000]
      ]
    },
    Xe: {
      headers: ['Biển số xe', 'Loại xe', 'Tổng số ghế', 'Số dãy ghế', 'Số ghế luồng', 'Phòng đôi', 'Ngày hết hạn đăng kiểm', 'Trạng thái xe', 'Ghi chú bảo dưỡng'],
      sampleData: [
        ['51B-123.45', 'Limousine 34 phòng', 34, 3, 5, 'Không', nextMonthStr, 'Sẵn sàng', 'Xe mới bảo dưỡng định kỳ 5.000 km'],
        ['51B-678.90', 'Limousine VIP 24 phòng', 24, 2, 5, 'Có', in8DaysStr, 'Sẵn sàng', 'Nhắc đi kiểm định trước ngày hết hạn'],
        ['77B-012.34', 'Giường nằm 36 chỗ', 36, 3, 5, 'Không', in3DaysStr, 'Sẵn sàng', 'Cảnh báo khẩn cấp đăng kiểm'],
        ['77B-056.78', 'Giường nằm 44 chỗ', 44, 3, 5, 'Không', pastDaysStr, 'Quá hạn đăng kiểm', 'Xe đã quá hạn kiểm định, cần khóa tạm thời']
      ]
    },
    Nhan_Vien: {
      headers: ['Email', 'Họ tên', 'Số điện thoại', 'Chức vụ'],
      sampleData: [
        ['admin@nhaxe.com', 'Nguyễn Văn Quản Lý', '0901234567', 'Admin'],
        ['banve1@nhaxe.com', 'Trần Thị Thu Ngân', '0912345678', 'Nhân viên bán vé'],
        ['taixe.nam@nhaxe.com', 'Lê Văn Nam', '0923456789', 'Tài xế'],
        ['taixe.hung@nhaxe.com', 'Phạm Quốc Hùng', '0934567890', 'Tài xế'],
        ['phuxe.tuan@nhaxe.com', 'Hoàng Minh Tuấn', '0945678901', 'Phụ xe'],
        ['phuxe.hieu@nhaxe.com', 'Vũ Trung Hiếu', '0956789012', 'Phụ xe']
      ]
    },
    Lich_Chay: {
      headers: ['Mã chuyến', 'Mã tuyến', 'Biển số xe', 'Ngày chạy', 'Giờ xuất bến', 'Tài xế', 'Phụ xe', 'Trạng thái chuyến'],
      sampleData: [
        ['TX01-20260809-1900', 'TX01', '51B-123.45', '2026-08-09', '19:00', 'taixe.nam@nhaxe.com', 'phuxe.tuan@nhaxe.com', 'Đang đón khách'],
        ['TX02-20260809-1930', 'TX02', '51B-678.90', '2026-08-09', '19:30', 'taixe.hung@nhaxe.com', 'phuxe.hieu@nhaxe.com', 'Lên lịch'],
        ['TX01-20260810-1900', 'TX01', '51B-123.45', '2026-08-10', '19:00', 'taixe.nam@nhaxe.com', 'phuxe.tuan@nhaxe.com', 'Lên lịch']
      ]
    },
    Khach_Hang: {
      headers: ['Số điện thoại', 'Tên khách hàng', 'Email'],
      sampleData: [
        ['0988111222', 'Nguyễn Thị Hoa', 'hoanguyen@gmail.com'],
        ['0977333444', 'Trần Đình Trọng', 'trongtran@gmail.com'],
        ['0966555666', 'Lê Hoàng Anh', 'hoanganhle@gmail.com']
      ]
    },
    Dat_Ve: {
      headers: ['Mã vé', 'Mã chuyến', 'Khách hàng', 'Số ghế đặt', 'Số lượng ghế', 'Điểm đón', 'Điểm trả', 'Tổng tiền', 'Thanh toán', 'Trạng thái vé', 'Mã QR', 'Thời gian đặt', 'Người tạo'],
      sampleData: [
        [
          'VE-20260809-9821',
          'TX01-20260809-1900',
          '0988111222',
          'P01, P02',
          2,
          'Bến xe Miền Đông',
          'Bến xe Quy Nhơn',
          700000,
          'Đã thanh toán',
          'Đã xác nhận',
          'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=VE-20260809-9821',
          '2026-08-09 19:00:00',
          'banve1@nhaxe.com'
        ]
      ]
    }
  };

  for (let tableName in tables) {
    let sheet = ss.getSheetByName(tableName);
    if (!sheet) {
      sheet = ss.insertSheet(tableName);
    } else {
      sheet.clear();
    }
    
    const tableInfo = tables[tableName];
    sheet.getRange(1, 1, 1, tableInfo.headers.length)
      .setValues([tableInfo.headers])
      .setFontWeight('bold')
      .setBackground('#1e293b')
      .setFontColor('#ffffff');
      
    if (tableInfo.sampleData && tableInfo.sampleData.length > 0) {
      sheet.getRange(2, 1, tableInfo.sampleData.length, tableInfo.headers.length)
        .setValues(tableInfo.sampleData);
    }
    
    sheet.setFrozenRows(1);
    sheet.autoResizeColumns(1, tableInfo.headers.length);
  }

  Logger.log('Tạo và cấu hình 6 Bảng Google Sheets thành công!');
  return 'Cấu hình hệ thống Quản lý Đặt vé & Điều độ Xe thành công!';
}
