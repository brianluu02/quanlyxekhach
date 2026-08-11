/**
 * ============================================================================
 * CẤU HÌNH MẶC ĐỊNH CHO CÁC LOẠI XE (22p, 24p, 34p, 36g, 44g) TRONG XE.GS
 * Quy tắc đặt tên ghế: Dãy A/B + Tầng Dưới (D) / Trên (T) + Số thứ tự
 * Ví dụ Xe 24p: Dãy A Dưới (AD1-AD6), Dãy A Trên (AT1-AT6), Dãy B Dưới (BD1-BD6), Dãy B Trên (BT1-BT6)
 * ============================================================================
 */
const BUS_LAYOUT_CONFIG = {
  'Limousine VIP 24 phòng': {
    soDay: 2,           // 2 Dãy (Dãy A, Dãy B)
    soTang: 2,          // 2 Tầng (Dưới: D, Trên: T)
    soGhe: 24,          // Tầng Dưới: AD01-AD06, BD01-BD06 | Tầng Trên: AT01-AT06, BT01-BT06
    kieuDanhMa: 'DAY_TANG',
    dayLabels: ['A', 'B'],
    dayCountsPerDeck: [6, 6],
    soLuongGheLuong: 5,
    isPhongDoi: true,   // Hỗ trợ phòng đôi
    moTa: '2 dãy (A,B), 2 tầng (D,T): AD01-AD06, BD01-BD06, AT01-AT06, BT01-BT06 + 5 luồng'
  },
  'Limousine VIP 22 phòng': {
    soDay: 2,           // 2 Dãy (A, B)
    soTang: 2,          // 2 Tầng
    soGhe: 22,
    kieuDanhMa: 'DAY_TANG',
    dayLabels: ['A', 'B'],
    dayCountsPerDeck: [5, 6],
    soLuongGheLuong: 5,
    isPhongDoi: true,
    moTa: '2 dãy (A,B), 2 tầng (D,T): AD01-AD05, BD01-BD06, AT01-AT05, BT01-BT06 + 5 luồng'
  },
  'Limousine VIP 32 phòng': {
    soDay: 3,           // 3 Dãy (A, B, C)
    soTang: 2,          // 2 Tầng
    soGhe: 32,
    kieuDanhMa: 'DAY_TANG',
    dayLabels: ['A', 'B', 'C'],
    dayCountsPerDeck: [5, 6, 5],
    soLuongGheLuong: 5,
    isPhongDoi: false,
    moTa: '3 dãy (A,B,C), 2 tầng (D,T): AD01-AD05, BD01-BD06, CD01-CD05... + 5 luồng'
  },
  'Limousine 34 phòng': {
    soDay: 3,           // 3 Dãy (A, B, C)
    soTang: 2,          // 2 Tầng
    soGhe: 34,
    kieuDanhMa: 'DAY_TANG',
    dayLabels: ['A', 'B', 'C'],
    dayCountsPerDeck: [6, 5, 6],
    soLuongGheLuong: 5,
    isPhongDoi: false,
    moTa: '3 dãy (A,B,C), 2 tầng (D,T): AD01-AD06, BD01-BD05, CD01-CD06... + 5 luồng'
  },
  'Giường nằm 36 chỗ': {
    soDay: 3,           // 3 Dãy (A, B, C)
    soTang: 2,          // 2 Tầng
    soGhe: 36,
    kieuDanhMa: 'DAY_TANG',
    dayLabels: ['A', 'B', 'C'],
    dayCountsPerDeck: [6, 6, 6],
    soLuongGheLuong: 5,
    isPhongDoi: false,
    moTa: '3 dãy (A,B,C), 2 tầng (D,T): AD01-AD06, BD01-BD06, CD01-CD06... + 5 luồng'
  },
  'Giường nằm 44 chỗ': {
    soDay: 3,           // 3 Dãy (A, B, C)
    soTang: 2,          // 2 Tầng
    soGhe: 44,
    kieuDanhMa: 'DAY_TANG',
    dayLabels: ['A', 'B', 'C'],
    dayCountsPerDeck: [7, 8, 7],
    soLuongGheLuong: 5,
    isPhongDoi: false,
    moTa: '3 dãy (A,B,C), 2 tầng (D,T): AD01-AD07, BD01-BD08, CD01-CD07... + 5 luồng'
  }
};

/**
 * Lấy cấu hình layout sơ đồ ghế theo Loại xe
 */
function getSeatLayoutConfig(loaiXe) {
  if (BUS_LAYOUT_CONFIG[loaiXe]) {
    return BUS_LAYOUT_CONFIG[loaiXe];
  }
  
  // Tự động tìm kiếm nếu loại xe chứa các từ khóa tương ứng
  const lxLower = String(loaiXe || '').toLowerCase();
  if (lxLower.includes('22')) return BUS_LAYOUT_CONFIG['Limousine VIP 22 phòng'];
  if (lxLower.includes('24')) return BUS_LAYOUT_CONFIG['Limousine VIP 24 phòng'];
  if (lxLower.includes('32')) return BUS_LAYOUT_CONFIG['Limousine VIP 32 phòng'];
  if (lxLower.includes('34')) return BUS_LAYOUT_CONFIG['Limousine 34 phòng'];
  if (lxLower.includes('36')) return BUS_LAYOUT_CONFIG['Giường nằm 36 chỗ'];
  if (lxLower.includes('44')) return BUS_LAYOUT_CONFIG['Giường nằm 44 chỗ'];

  // Cấu hình mặc định
  return {
    soDay: 3,
    soTang: 2,
    soGhe: 34,
    kieuDanhMa: 'DAY_TANG',
    dayLabels: ['A', 'B', 'C'],
    dayCountsPerDeck: [6, 5, 6],
    soLuongGheLuong: 5,
    isPhongDoi: false,
    moTa: '3 dãy (A,B,C), 2 tầng + 5 ghế luồng'
  };
}

function getXeList() {
  const xeList = getTableRows(SHEETS.XE.name);
  const lichChayList = getTableRows(SHEETS.LICH_CHAY.name);
  const datVeList = getTableRows(SHEETS.DAT_VE.name);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return xeList.map(xe => {
    const bienSo = xe['Biển số xe'];
    const loaiXe = xe['Loại xe'] || 'Limousine 34 phòng';
    const config = getSeatLayoutConfig(loaiXe);
    const tongSoGhe = Number(xe['Tổng số ghế']) || config.soGhe;
    const soDayGhe = Number(xe['Số dãy ghế']) || config.soDay;
    const soGheLuong = Number(xe['Số ghế luồng']) || config.soLuongGheLuong;
    const isPhongDoi = xe['Phòng đôi'] ? (xe['Phòng đôi'] === 'Có') : config.isPhongDoi;
    const ngayDangKiemStr = xe['Ngày hết hạn đăng kiểm'] || '';
    
    // Tạo cấu hình layout riêng cho từng xe dựa trên khai báo
    const customConfig = {
      ...config,
      soDay: soDayGhe,
      soGhe: tongSoGhe,
      soLuongGheLuong: soGheLuong,
      isPhongDoi: isPhongDoi,
      moTa: `${soDayGhe} dãy, 2 tầng (${tongSoGhe} phòng/giường) + ${soGheLuong} ghế luồng`
    };

    // Tính toán số ngày còn hạn đăng kiểm
    let daysRemaining = null;
    let warningLevel = 'Bình thường';
    let warningBadgeClass = 'badge-success';

    if (ngayDangKiemStr) {
      const expDate = new Date(ngayDangKiemStr);
      expDate.setHours(0, 0, 0, 0);
      const diffTime = expDate.getTime() - today.getTime();
      daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (daysRemaining <= 0) {
        warningLevel = 'Đã quá hạn đăng kiểm';
        warningBadgeClass = 'badge-danger';
      } else if (daysRemaining <= 5) {
        warningLevel = `Khẩn cấp: Hạn còn ${daysRemaining} ngày`;
        warningBadgeClass = 'badge-warning';
      } else if (daysRemaining <= 10) {
        warningLevel = `Cảnh báo Lần 1: Hạn còn ${daysRemaining} ngày`;
        warningBadgeClass = 'badge-info';
      }
    }

    // Đếm tổng số ghế đã bán & số ghế trống
    const dsChuyen = lichChayList.filter(lc => String(lc['Biển số xe']) === String(bienSo));
    const dsMaChuyen = dsChuyen.map(c => c['Mã chuyến']);
    
    let tongGheDaBan = 0;
    datVeList.forEach(dv => {
      if (dsMaChuyen.includes(dv['Mã chuyến']) && dv['Trạng thái vé'] !== 'Đã hủy') {
        tongGheDaBan += Number(dv['Số lượng ghế']) || 1;
      }
    });
    
    return {
      ...xe,
      'Số dãy ghế': soDayGhe,
      'Số ghế luồng': soGheLuong,
      'Phòng đôi': isPhongDoi ? 'Có' : 'Không',
      'Số ngày còn hạn': daysRemaining,
      'Mức độ cảnh báo': warningLevel,
      'WarningBadgeClass': warningBadgeClass,
      'Số ghế đã bán': tongGheDaBan,
      'Số ghế còn trống': Math.max(0, tongSoGhe - tongGheDaBan),
      'LayoutConfig': customConfig,
      'Danh sách ghế': generateSeatList(loaiXe, tongSoGhe, soGheLuong)
    };
  });
}

function generateSeatList(loaiXe, tongSoGhe, soGheLuong) {
  const config = getSeatLayoutConfig(loaiXe);
  const seats = [];
  const nGheLuong = (typeof soGheLuong !== 'undefined' && soGheLuong !== null) ? Number(soGheLuong) : config.soLuongGheLuong;
  const dayLabels = config.dayLabels || (config.soDay === 2 ? ['A', 'B'] : ['A', 'B', 'C']);

  if (config.kieuDanhMa === 'DAY_TANG') {
    const nPerDeck = Math.ceil(tongSoGhe / 2);
    const dayCounts = config.dayCountsPerDeck || calculateDayCounts(nPerDeck, dayLabels.length);

    // Tầng Dưới (D)
    dayLabels.forEach((d, idx) => {
      const count = dayCounts[idx] || 6;
      for (let i = 1; i <= count; i++) {
        if (seats.length < nPerDeck) {
          seats.push(`${d}D${String(i).padStart(2, '0')}`);
        }
      }
    });

    // Tầng Trên (T)
    dayLabels.forEach((d, idx) => {
      const count = dayCounts[idx] || 6;
      for (let i = 1; i <= count; i++) {
        if (seats.length < tongSoGhe) {
          seats.push(`${d}T${String(i).padStart(2, '0')}`);
        }
      }
    });
  } else {
    const nHalf = Math.ceil(tongSoGhe / 2);
    for (let i = 1; i <= nHalf; i++) {
      seats.push((config.prefixTang1 || 'A') + String(i).padStart(2, '0'));
    }
    for (let i = nHalf + 1; i <= tongSoGhe; i++) {
      seats.push((config.prefixTang2 || 'B') + String(i - nHalf).padStart(2, '0'));
    }
  }

  // Thêm các ghế luồng ngoại lệ (L01..L05)
  for (let i = 1; i <= nGheLuong; i++) {
    seats.push('L' + String(i).padStart(2, '0'));
  }
  return seats;
}

function calculateDayCounts(totalDeckSeats, numDays) {
  if (numDays === 2) {
    const half = Math.ceil(totalDeckSeats / 2);
    return [half, totalDeckSeats - half];
  }
  if (totalDeckSeats === 16) return [5, 6, 5]; // Xe 32p (5+6+5 = 16)
  if (totalDeckSeats === 17) return [6, 5, 6]; // Xe 34p (6+5+6 = 17)
  if (totalDeckSeats === 18) return [6, 6, 6]; // Xe 36g (6+6+6 = 18)
  if (totalDeckSeats === 22) return [7, 8, 7]; // Xe 44g (7+8+7 = 22)

  const base = Math.floor(totalDeckSeats / 3);
  const rem = totalDeckSeats % 3;
  return [base + (rem >= 1 ? 1 : 0), base + (rem === 2 ? 1 : 0), base];
}

function saveXe(xeData) {
  if (!xeData['Biển số xe']) {
    throw new Error('Biển số xe không được để trống');
  }
  
  const loaiXe = xeData['Loại xe'] || 'Limousine 34 phòng';
  const config = getSeatLayoutConfig(loaiXe);

  if (!xeData['Tổng số ghế']) xeData['Tổng số ghế'] = config.soGhe;
  if (!xeData['Số dãy ghế']) xeData['Số dãy ghế'] = config.soDay;
  if (!xeData['Số ghế luồng']) xeData['Số ghế luồng'] = config.soLuongGheLuong;
  if (!xeData['Phòng đôi']) xeData['Phòng đôi'] = config.isPhongDoi ? 'Có' : 'Không';
  
  // Tự động kiểm tra nếu hạn đăng kiểm <= 0 ngày thì đổi trạng thái vận hành = Quá hạn đăng kiểm
  if (xeData['Ngày hết hạn đăng kiểm']) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expDate = new Date(xeData['Ngày hết hạn đăng kiểm']);
    expDate.setHours(0, 0, 0, 0);
    
    if (expDate <= today) {
      xeData['Trạng thái xe'] = 'Quá hạn đăng kiểm';
    }
  }

  const list = getTableRows(SHEETS.XE.name);
  const exists = list.some(r => String(r['Biển số xe']).trim() === String(xeData['Biển số xe']).trim());
  
  if (exists) {
    return updateTableRow(SHEETS.XE.name, SHEETS.XE.key, xeData['Biển số xe'], xeData);
  } else {
    return addTableRow(SHEETS.XE.name, xeData);
  }
}

function deleteXe(bienSo) {
  return deleteTableRow(SHEETS.XE.name, SHEETS.XE.key, bienSo);
}

/**
 * Lịch kiểm tra Cảnh báo Đăng kiểm Tự động hằng ngày (Trigger vào 07:00 AM)
 */
function dailyInspectionCheck() {
  const xeList = getTableRows(SHEETS.XE.name);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let alertCount = 0;

  xeList.forEach(xe => {
    if (xe['Ngày hết hạn đăng kiểm']) {
      const expDate = new Date(xe['Ngày hết hạn đăng kiểm']);
      expDate.setHours(0, 0, 0, 0);
      const diffTime = expDate.getTime() - today.getTime();
      const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (daysRemaining <= 0 && xe['Trạng thái xe'] !== 'Quá hạn đăng kiểm') {
        // Tự động Khóa xe Quá hạn
        updateTableRow(SHEETS.XE.name, SHEETS.XE.key, xe['Biển số xe'], {
          'Trạng thái xe': 'Quá hạn đăng kiểm'
        });
        alertCount++;
      }
    }
  });

  Logger.log(`Đã tự động kiểm tra đăng kiểm: Khóa ${alertCount} xe quá hạn.`);
  return alertCount;
}
