/**
 * Mô-đun Executive Dashboard & Analytics (Dashboard)
 */

function getDashboardMetrics() {
  const datVeList = getDatVeList();
  const lichChayList = getLichChayList();
  const xeList = getXeList();
  const tuyenList = getTuyenXeList();
  
  // 1. KPI Doanh thu tổng
  let tongDoanhThu = 0;
  let tongVeBan = 0;
  let tongGheDaCheckIn = 0;
  
  datVeList.forEach(dv => {
    if (dv['Trạng thái vé'] !== 'Đã hủy') {
      tongDoanhThu += Number(dv['Tổng tiền']) || 0;
      tongVeBan += Number(dv['Số lượng ghế']) || 1;
      if (dv['Trạng thái vé'] === 'Đã lên xe') {
        tongGheDaCheckIn += Number(dv['Số lượng ghế']) || 1;
      }
    }
  });
  
  // 2. Số chuyến & Tỷ lệ lấp đầy
  const tongSoChuyen = lichChayList.length;
  let tongSucChua = 0;
  let tongGheDaDatChuyen = 0;
  
  lichChayList.forEach(lc => {
    tongSucChua += Number(lc['Tổng số ghế']) || 34;
    tongGheDaDatChuyen += Number(lc['Số ghế đã bán']) || 0;
  });
  
  const tyLeLapDay = tongSucChua > 0 ? Math.round((tongGheDaDatChuyen / tongSucChua) * 100) : 0;
  
  // 3. Doanh thu theo Tuyến xe
  const revenueByRoute = {};
  tuyenList.forEach(t => { revenueByRoute[t['Tên tuyến']] = 0; });
  
  datVeList.forEach(dv => {
    if (dv['Trạng thái vé'] !== 'Đã hủy') {
      const tenTuyen = dv['Tên tuyến'] || 'Khác';
      revenueByRoute[tenTuyen] = (revenueByRoute[tenTuyen] || 0) + (Number(dv['Tổng tiền']) || 0);
    }
  });
  
  // 4. Phân bổ Xe theo Trạng thái
  const vehicleStatusMap = { 'Sẵn sàng': 0, 'Đang chạy': 0, 'Bảo trì': 0 };
  xeList.forEach(x => {
    const st = x['Trạng thái xe'] || 'Sẵn sàng';
    vehicleStatusMap[st] = (vehicleStatusMap[st] || 0) + 1;
  });
  
  // 5. Phân bổ Chuyến theo Trạng thái
  const tripStatusMap = { 'Lên lịch': 0, 'Đang đón khách': 0, 'Đang chạy': 0, 'Hoàn thành': 0, 'Hủy': 0 };
  lichChayList.forEach(lc => {
    const st = lc['Trạng thái chuyến'] || 'Lên lịch';
    tripStatusMap[st] = (tripStatusMap[st] || 0) + 1;
  });
  
  return {
    tongDoanhThu: tongDoanhThu,
    tongVeBan: tongVeBan,
    tongGheDaCheckIn: tongGheDaCheckIn,
    tongSoChuyen: tongSoChuyen,
    tyLeLapDay: tyLeLapDay,
    revenueByRoute: {
      labels: Object.keys(revenueByRoute),
      values: Object.values(revenueByRoute)
    },
    vehicleStatus: {
      labels: Object.keys(vehicleStatusMap),
      values: Object.values(vehicleStatusMap)
    },
    tripStatus: {
      labels: Object.keys(tripStatusMap),
      values: Object.values(tripStatusMap)
    }
  };
}
