/**
 * Mô-đun Điều độ Chuyến xe (Lich_Chay)
 * Tự động tạo lịch hằng ngày, Sao chép tuần, Xuất Lệnh Xuất Bến PDF
 */

function getLichChayList() {
  const lichChayRows = getTableRows(SHEETS.LICH_CHAY.name);
  const xeRows = getTableRows(SHEETS.XE.name);
  const tuyenRows = getTableRows(SHEETS.TUYEN_XE.name);
  const datVeRows = getTableRows(SHEETS.DAT_VE.name);
  const nhanVienRows = getTableRows(SHEETS.NHAN_VIEN.name);
  
  return lichChayRows.map(lc => {
    const maChuyen = lc['Mã chuyến'];
    const bienSo = lc['Biển số xe'];
    const maTuyen = lc['Mã tuyến'];
    
    const xe = xeRows.find(x => String(x['Biển số xe']) === String(bienSo)) || {};
    const tongSoGhe = Number(xe['Tổng số ghế']) || 34;
    const loaiXe = xe['Loại xe'] || 'Chưa xác định';
    
    const tuyen = tuyenRows.find(t => String(t['Mã tuyến']) === String(maTuyen)) || {};
    const tenTuyen = tuyen['Tên tuyến'] || maTuyen;
    const giaVeChuan = Number(tuyen['Giá vé chuẩn']) || 0;
    
    const taixe = nhanVienRows.find(n => String(n['Email']) === String(lc['Tài xế'])) || {};
    const phuxe = nhanVienRows.find(n => String(n['Email']) === String(lc['Phụ xe'])) || {};
    
    let tongGheDaBan = 0;
    let gheDaDatSet = new Set();
    
    datVeRows.forEach(dv => {
      if (String(dv['Mã chuyến']) === String(maChuyen) && dv['Trạng thái vé'] !== 'Đã hủy') {
        const numGhe = Number(dv['Số lượng ghế']) || 1;
        tongGheDaBan += numGhe;
        
        if (dv['Số ghế đặt']) {
          String(dv['Số ghế đặt']).split(',').forEach(g => gheDaDatSet.add(g.trim()));
        }
      }
    });
    
    const soGheTrong = Math.max(0, tongSoGhe - tongGheDaBan);
    
    return {
      ...lc,
      'Tên tuyến': tenTuyen,
      'Loại xe': loaiXe,
      'Tổng số ghế': tongSoGhe,
      'Giá vé chuẩn': giaVeChuan,
      'Tên tài xế': taixe['Họ tên'] || lc['Tài xế'],
      'SĐT tài xế': taixe['Số điện thoại'] || '',
      'Tên phụ xe': phuxe['Họ tên'] || lc['Phụ xe'],
      'SĐT phụ xe': phuxe['Số điện thoại'] || '',
      'Số ghế đã bán': tongGheDaBan,
      'Số ghế trống': soGheTrong,
      'Danh sách ghế đã đặt': Array.from(gheDaDatSet)
    };
  });
}

function generateMaChuyen(maTuyen, ngayChay, gioXuatBen) {
  let dateStr = String(ngayChay).replace(/-/g, '');
  if (dateStr.length > 8) dateStr = dateStr.substring(0, 8);
  
  let timeStr = String(gioXuatBen).replace(/:/g, '');
  if (timeStr.length > 4) timeStr = timeStr.substring(0, 4);
  
  return `${maTuyen}-${dateStr}-${timeStr}`;
}

function saveLichChay(lcData) {
  if (!lcData['Mã tuyến'] || !lcData['Ngày chạy'] || !lcData['Giờ xuất bến']) {
    throw new Error('Vui lòng nhập đầy đủ Mã tuyến, Ngày chạy và Giờ xuất bến');
  }
  
  // Tự động sinh Mã chuyến nếu chưa có
  if (!lcData['Mã chuyến']) {
    lcData['Mã chuyến'] = generateMaChuyen(lcData['Mã tuyến'], lcData['Ngày chạy'], lcData['Giờ xuất bến']);
  }
  
  if (!lcData['Trạng thái chuyến']) {
    lcData['Trạng thái chuyến'] = 'Lên lịch';
  }
  
  const list = getTableRows(SHEETS.LICH_CHAY.name);
  const exists = list.some(r => String(r['Mã chuyến']).trim() === String(lcData['Mã chuyến']).trim());
  
  if (exists) {
    return updateTableRow(SHEETS.LICH_CHAY.name, SHEETS.LICH_CHAY.key, lcData['Mã chuyến'], lcData);
  } else {
    return addTableRow(SHEETS.LICH_CHAY.name, lcData);
  }
}

function deleteLichChay(maChuyen) {
  return deleteTableRow(SHEETS.LICH_CHAY.name, SHEETS.LICH_CHAY.key, maChuyen);
}

/**
 * SAO CHÉP LỊCH CHẠY TUẦN NÀY SANG TUẦN SAU (BULK COPY SCHEDULE)
 */
function copyCurrentWeekToNextWeek() {
  const allTrips = getLichChayList();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Tính 7 ngày gần đây
  const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
  const filterStartStr = Utilities.formatDate(sevenDaysAgo, Session.getScriptTimeZone() || "GMT+7", "yyyy-MM-dd");

  const recentTrips = allTrips.filter(t => String(t['Ngày chạy']) >= filterStartStr);
  let createdCount = 0;

  recentTrips.forEach(trip => {
    const curDate = new Date(trip['Ngày chạy']);
    const nextWeekDate = new Date(curDate.getTime() + 7 * 24 * 60 * 60 * 1000);
    const nextWeekStr = Utilities.formatDate(nextWeekDate, Session.getScriptTimeZone() || "GMT+7", "yyyy-MM-dd");
    const newMaChuyen = generateMaChuyen(trip['Mã tuyến'], nextWeekStr, trip['Giờ xuất bến']);

    const exists = allTrips.some(t => String(t['Mã chuyến']) === newMaChuyen);
    if (!exists) {
      saveLichChay({
        'Mã chuyến': newMaChuyen,
        'Mã tuyến': trip['Mã tuyến'],
        'Biển số xe': trip['Biển số xe'],
        'Ngày chạy': nextWeekStr,
        'Giờ xuất bến': trip['Giờ xuất bến'],
        'Tài xế': trip['Tài xế'],
        'Phụ xe': trip['Phụ xe'],
        'Trạng thái chuyến': 'Lên lịch'
      });
      createdCount++;
    }
  });

  return { success: true, count: createdCount, message: `Đã tự động sao chép ${createdCount} chuyến sang tuần sau!` };
}

/**
 * XUẤT LỆNH XUẤT BẾN & DANH SÁCH ĐÓN KHÁCH (PDF / PRINTABLE)
 */
function getTripPassengerManifest(maChuyen) {
  const lichChayList = getLichChayList();
  const datVeList = getDatVeList();

  const trip = lichChayList.find(c => String(c['Mã chuyến']) === String(maChuyen));
  if (!trip) throw new Error('Không tìm thấy chuyến xe ' + maChuyen);

  const passengers = datVeList.filter(dv => String(dv['Mã chuyến']) === String(maChuyen) && dv['Trạng thái vé'] !== 'Đã hủy');

  return {
    chuyen: trip,
    passengers: passengers,
    tongGhe: trip['Tổng số ghế'],
    daBan: trip['Số ghế đã bán'],
    conTrong: trip['Số ghế trống']
  };
}
