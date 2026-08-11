/**
 * Mô-đun Quản lý Đặt vé & Vé Điện tử (Dat_Ve)
 * Tối ưu hóa Quy trình Đặt vé, Sơ đồ phơi vé 2 Tầng động & Mã vé VE-YYYYMMDD-XXXX
 */

function getDatVeList() {
  const datVeRows = getTableRows(SHEETS.DAT_VE.name);
  const khachHangRows = getTableRows(SHEETS.KHACH_HANG.name);
  const lichChayRows = getTableRows(SHEETS.LICH_CHAY.name);
  const tuyenRows = getTableRows(SHEETS.TUYEN_XE.name);
  
  return datVeRows.map(dv => {
    const sdt = dv['Khách hàng'];
    const maChuyen = dv['Mã chuyến'];
    
    const khach = khachHangRows.find(k => String(k['Số điện thoại']) === String(sdt)) || {};
    const chuyen = lichChayRows.find(c => String(c['Mã chuyến']) === String(maChuyen)) || {};
    const tuyen = tuyenRows.find(t => String(t['Mã tuyến']) === String(chuyen['Mã tuyến'])) || {};
    let gioDi = cleanTimeString(chuyen['Giờ xuất bến']);
    let gioDen = calculateArrivalTime(gioDi, 11);

    return {
      ...dv,
      'Tên khách hàng': khach['Tên khách hàng'] || dv['Tên khách hàng'] || sdt,
      'Email khách hàng': khach['Email'] || dv['Email'] || '',
      'Tên tuyến': tuyen['Tên tuyến'] || chuyen['Mã tuyến'] || 'Sài Gòn - Bình Định',
      'Ngày chạy': cleanDateString(chuyen['Ngày chạy']),
      'Giờ xuất bến': gioDi,
      'Giờ đến dự kiến': gioDen,
      'Biển số xe': chuyen['Biển số xe'] || '',
      'Loại phòng': dv['Loại phòng'] || (String(dv['Ghi chú'] || '').includes('2 khách') ? '2 khách' : '1 khách')
    };
  });
}

function cleanDateString(dateVal) {
  if (!dateVal) return '';
  let str = String(dateVal).trim();
  if (str.includes('1899-12-30')) return '';
  if (str.includes('T')) str = str.split('T')[0];
  if (str.includes(' ')) str = str.split(' ')[0];
  return str;
}

function cleanTimeString(timeVal) {
  if (!timeVal) return '19:00';
  let str = String(timeVal).trim();
  const match = str.match(/\d{2}:\d{2}/);
  return match ? match[0] : str;
}

/**
 * Tra cứu chi tiết 1 vé theo Mã vé
 */
function getTicketDetails(maVe) {
  if (!maVe) throw new Error('Vui lòng cung cấp Mã vé');
  const allTickets = getDatVeList();
  const ticket = allTickets.find(t => String(t['Mã vé']).trim().toUpperCase() === String(maVe).trim().toUpperCase());
  if (!ticket) throw new Error(`Không tìm thấy vé có mã [${maVe}]`);
  return ticket;
}

/**
 * Tìm kiếm & Lọc Chuyến xe khả dụng cho Đặt vé
 */
function searchChuyenXe(searchParams) {
  const allLichChay = getLichChayList();
  const todayStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || "GMT+7", "yyyy-MM-dd");
  
  const ngayLoc = (searchParams && searchParams.ngayChay) ? searchParams.ngayChay : todayStr;
  const maTuyenLoc = searchParams ? searchParams.maTuyen : '';

  return allLichChay.filter(lc => {
    const isNotCancelled = lc['Trạng thái chuyến'] !== 'Hủy';
    const isFutureOrToday = String(lc['Ngày chạy']) >= ngayLoc;
    const isMatchingTuyen = !maTuyenLoc || String(lc['Mã tuyến']) === String(maTuyenLoc);
    
    return isNotCancelled && isFutureOrToday && isMatchingTuyen;
  }).map(lc => {
    const gioDi = cleanTimeString(lc['Giờ xuất bến']);
    const gioDenDuKien = calculateArrivalTime(gioDi, 11);
    
    return {
      ...lc,
      'Giờ xuất bến': gioDi,
      'Giờ đến dự kiến': gioDenDuKien,
      'Thời gian di chuyển': '11h'
    };
  });
}

/**
 * Tính giờ đến dự kiến dựa trên giờ đi và số giờ di chuyển
 */
function calculateArrivalTime(gioDiStr, hoursToAdd) {
  if (!gioDiStr) return '06:00 (Hôm sau)';
  let cleanTime = cleanTimeString(gioDiStr);
  let [h, m] = cleanTime.split(':').map(Number);
  if (isNaN(h)) h = 19;
  if (isNaN(m)) m = 0;
  
  let totalH = h + hoursToAdd;
  let nextDayFlag = totalH >= 24;
  let newH = totalH % 24;
  let hStr = String(newH).padStart(2, '0');
  let mStr = String(m).padStart(2, '0');
  return `${hStr}:${mStr}` + (nextDayFlag ? ' (Hôm sau)' : '');
}

/**
 * Sinh Mã vé chuẩn định dạng: VE-YYYYMMDD-XXXX
 */
function generateTicketCode() {
  const dateStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || "GMT+7", "yyyyMMdd");
  const randHex = Math.floor(1000 + Math.random() * 9000);
  return `VE-${dateStr}-${randHex}`;
}

/**
 * Lưu / Đặt vé điện tử mới hoặc Cập nhật vé
 */
function saveDatVe(ticketData) {
  if (!ticketData['Mã chuyến'] || !ticketData['Khách hàng'] || !ticketData['Số ghế đặt']) {
    throw new Error('Vui lòng chọn Chuyến xe, Nhập số điện thoại khách hàng và Chọn ít nhất 1 vị trí ghế');
  }
  
  // Tự động sinh Mã vé nếu chưa có
  if (!ticketData['Mã vé']) {
    ticketData['Mã vé'] = generateTicketCode();
  }
  
  // Tách và đếm số lượng ghế
  const seatsArr = String(ticketData['Số ghế đặt']).split(',').map(s => s.trim()).filter(s => s !== '');
  if (seatsArr.length === 0) {
    throw new Error('Vui lòng chọn ít nhất 1 vị trí ghế hợp lệ');
  }
  ticketData['Số lượng ghế'] = seatsArr.length;

  // Kiểm tra trùng ghế trên chuyến trước khi lưu (trừ chính vé này nếu cập nhật)
  const existingTickets = getDatVeList().filter(dv => 
    String(dv['Mã chuyến']) === String(ticketData['Mã chuyến']) && 
    dv['Trạng thái vé'] !== 'Đã hủy' && 
    String(dv['Mã vé']).trim() !== String(ticketData['Mã vé']).trim()
  );
  
  const occupiedSeats = new Set();
  existingTickets.forEach(dv => {
    if (dv['Số ghế đặt']) {
      String(dv['Số ghế đặt']).split(',').forEach(s => occupiedSeats.add(s.trim()));
    }
  });

  const conflicts = seatsArr.filter(s => occupiedSeats.has(s));
  if (conflicts.length > 0) {
    throw new Error(`Rất tiếc! Vị trí ghế [${conflicts.join(', ')}] đã có người chọn trên chuyến này. Vui lòng chọn vị trí khác!`);
  }

  // Tự động gán giá vé nếu chưa có (Hỗ trợ Phòng Đôi 2 khách: 900k, 1 khách: 500k)
  if (!ticketData['Tổng tiền'] || Number(ticketData['Tổng tiền']) === 0) {
    const giaVeDon = 500000;
    const giaVeDoi = 900000;
    const count = Number(ticketData['Số lượng ghế']) || 1;
    
    if (ticketData['Loại phòng'] === '2 khách') {
      ticketData['Tổng tiền'] = count * giaVeDoi; // Giá phòng đôi 2 khách = 900k
    } else {
      ticketData['Tổng tiền'] = count * giaVeDon; // Giá 1 khách = 500k
    }
  }
  
  // Sinh QR Code tự động
  ticketData['Mã QR'] = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(ticketData['Mã vé'])}`;
  
  // Mặc định Trạng thái vé, Thanh toán & Thời gian đặt nếu chưa chọn
  if (!ticketData['Thanh toán']) ticketData['Thanh toán'] = 'Đã thanh toán';
  if (!ticketData['Trạng thái vé']) ticketData['Trạng thái vé'] = 'Đã xác nhận';
  if (!ticketData['Thời gian đặt']) ticketData['Thời gian đặt'] = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || "GMT+7", "yyyy-MM-dd HH:mm:ss");
  if (!ticketData['Người tạo']) ticketData['Người tạo'] = Session.getActiveUser().getEmail() || 'admin@nhaxe.com';
  
  // Tự động đồng bộ / lưu Khách hàng vào danh bạ CRM
  if (ticketData['Tên khách hàng']) {
    saveKhachHang({
      'Số điện thoại': ticketData['Khách hàng'],
      'Tên khách hàng': ticketData['Tên khách hàng'],
      'Email': ticketData['Email khách hàng'] || ''
    });
  }
  
  const list = getTableRows(SHEETS.DAT_VE.name);
  const exists = list.some(r => String(r['Mã vé']).trim() === String(ticketData['Mã vé']).trim());
  
  if (exists) {
    return updateTableRow(SHEETS.DAT_VE.name, SHEETS.DAT_VE.key, ticketData['Mã vé'], ticketData);
  } else {
    return addTableRow(SHEETS.DAT_VE.name, ticketData);
  }
}

function updateTicketStatus(maVe, status) {
  return updateTableRow(SHEETS.DAT_VE.name, SHEETS.DAT_VE.key, maVe, { 'Trạng thái vé': status });
}

function cancelDatVe(maVe) {
  return updateTicketStatus(maVe, 'Đã hủy');
}

function deleteDatVe(maVe) {
  return deleteTableRow(SHEETS.DAT_VE.name, SHEETS.DAT_VE.key, maVe);
}
