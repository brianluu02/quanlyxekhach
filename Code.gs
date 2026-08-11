/**
 * ============================================================================
 * HỆ THỐNG QUẢN LÝ ĐẶT VÉ & ĐIỀU ĐỘ XE (SÀI GÒN - BÌNH ĐỊNH)
 * Backend Google Apps Script Router & Tối Ưu Hóa Tốc Độ (CacheService & Batching)
 * ============================================================================
 */

const APP_NAME = 'Vé Xe Sài Gòn - Bình Định';

const SHEETS = {
  TUYEN_XE: { name: 'Tuyen_Xe', key: 'Mã tuyến' },
  XE: { name: 'Xe', key: 'Biển số xe' },
  NHAN_VIEN: { name: 'Nhan_Vien', key: 'Email' },
  LICH_CHAY: { name: 'Lich_Chay', key: 'Mã chuyến' },
  KHACH_HANG: { name: 'Khach_Hang', key: 'Số điện thoại' },
  DAT_VE: { name: 'Dat_Ve', key: 'Mã vé' }
};

function getHtmlContent(filename) {
  if (!filename) filename = 'index';
  const cleanName = String(filename).replace(/\.html$/i, '');
  try {
    return HtmlService.createHtmlOutputFromFile(cleanName);
  } catch (e1) {
    try {
      return HtmlService.createHtmlOutputFromFile(cleanName + '.html');
    } catch (e2) {
      try {
        return HtmlService.createHtmlOutputFromFile(filename);
      } catch (e3) {
        return HtmlService.createHtmlOutput('<div>Lỗi tải giao diện: ' + filename + '</div>');
      }
    }
  }
}

function getHtmlTemplate(filename) {
  if (!filename) filename = 'template';
  const cleanName = String(filename).replace(/\.html$/i, '');
  try {
    return HtmlService.createTemplateFromFile(cleanName);
  } catch (e1) {
    try {
      return HtmlService.createTemplateFromFile(cleanName + '.html');
    } catch (e2) {
      return HtmlService.createTemplateFromFile(filename);
    }
  }
}

function doGet(e) {
  const page = (e && e.parameter && e.parameter.page) ? String(e.parameter.page).toLowerCase().trim() : 'dashboard';
  
  const pageTemplates = {
    'dashboard': 'index',
    'tuyen_xe': 'tuyen_xe',
    'xe': 'xe',
    'nhan_vien': 'nhan_vien',
    'lich_chay': 'lich_chay',
    'khach_hang': 'khach_hang',
    'dat_ve': 'dat_ve',
    'soat_ve': 'soat_ve'
  };
  
  const contentTemplate = pageTemplates[page] || 'index';
  const template = getHtmlTemplate('template');
  
  template.contentTemplate = contentTemplate;
  template.currentPage = page;
  template.appName = APP_NAME;
  
  return template.evaluate()
    .setTitle(APP_NAME)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function include(filename) {
  if (!filename) filename = 'index';
  return getHtmlContent(filename).getContent();
}

function getScriptUrl() {
  return ScriptApp.getService().getUrl();
}

// ===================================================
// HÀM TIỆN ÍCH TỐI ƯU TỐC ĐỘ (CACHESERVICE & BATCHING)
// ===================================================

function clearSheetCache(sheetName) {
  const cache = CacheService.getScriptCache();
  if (sheetName) {
    cache.remove('CACHE_SHEET_' + sheetName);
  } else {
    Object.values(SHEETS).forEach(s => cache.remove('CACHE_SHEET_' + s.name));
  }
}

function getTableRows(sheetName) {
  if (!sheetName) return [];
  const cacheKey = 'CACHE_SHEET_' + sheetName;
  const cache = CacheService.getScriptCache();
  const cached = cache.get(cacheKey);
  if (cached) {
    try { return JSON.parse(cached); } catch(e) {}
  }
  
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    Logger.log('Cảnh báo: ActiveSpreadsheet là null');
    return [];
  }

  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    try {
      setupDatabase();
      sheet = ss.getSheetByName(sheetName);
    } catch(err) {
      Logger.log('Lỗi setupDatabase: ' + err.message);
    }
  }

  if (!sheet) {
    Logger.log('Không tìm thấy sheet: ' + sheetName);
    return [];
  }
  
  const dataRange = sheet.getDataRange();
  if (!dataRange) return [];
  const data = dataRange.getValues();
  if (!data || data.length <= 1) return [];
  
  const headers = data[0];
  const rows = [];
  
  for (let i = 1; i < data.length; i++) {
    let row = data[i];
    let obj = {};
    let isEmpty = true;
    
    headers.forEach((h, colIndex) => {
      let val = row[colIndex];
      if (val instanceof Date) {
        const yr = val.getFullYear();
        if (yr === 1899 || yr === 1900) {
          // Chỉ là Giờ (Time-only) -> HH:mm
          val = Utilities.formatDate(val, Session.getScriptTimeZone() || "GMT+7", "HH:mm");
        } else if (val.getHours() === 0 && val.getMinutes() === 0) {
          // Chỉ là Ngày (Date-only) -> yyyy-MM-dd
          val = Utilities.formatDate(val, Session.getScriptTimeZone() || "GMT+7", "yyyy-MM-dd");
        } else {
          // Ngày + Giờ (DateTime) -> yyyy-MM-dd HH:mm
          val = Utilities.formatDate(val, Session.getScriptTimeZone() || "GMT+7", "yyyy-MM-dd HH:mm");
        }
      } else if (typeof val === 'string' && val.includes('1899-12-30')) {
        // Clean string containing 1899-12-30
        const matchTime = val.match(/\d{2}:\d{2}/);
        val = matchTime ? matchTime[0] : val;
      }
      obj[h] = val;
      if (val !== '' && val !== null && val !== undefined) isEmpty = false;
    });
    
    if (!isEmpty) {
      obj['_rowIndex'] = i + 1;
      rows.push(obj);
    }
  }
  
  try {
    cache.put(cacheKey, JSON.stringify(rows), 180); // Cache dữ liệu 3 phút
  } catch (e) {}
  
  return rows;
}

function addTableRow(sheetName, rowObj) {
  if (!sheetName) throw new Error('Vui lòng cung cấp tên trang tính');
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('ActiveSpreadsheet là null');
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    setupDatabase();
    sheet = ss.getSheetByName(sheetName);
  }
  if (!sheet) throw new Error('Không tìm thấy trang tính: ' + sheetName);

  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const rowToAppend = headers.map(h => rowObj[h] !== undefined ? rowObj[h] : '');
  sheet.appendRow(rowToAppend);
  clearSheetCache(sheetName);
  
  return { success: true, message: 'Thêm dữ liệu thành công' };
}

function updateTableRow(sheetName, keyColumn, keyValue, rowObj) {
  if (!sheetName) throw new Error('Vui lòng cung cấp tên trang tính');
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('ActiveSpreadsheet là null');
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    setupDatabase();
    sheet = ss.getSheetByName(sheetName);
  }
  if (!sheet) throw new Error('Không tìm thấy trang tính: ' + sheetName);

  const dataRange = sheet.getDataRange();
  if (!dataRange) throw new Error('Trang tính rỗng: ' + sheetName);
  const data = dataRange.getValues();
  if (!data || data.length === 0) throw new Error('Trang tính chưa có dữ liệu tiêu đề');

  const headers = data[0];
  const keyIndex = headers.indexOf(keyColumn);
  
  if (keyIndex === -1) throw new Error('Không tìm thấy cột khóa ' + keyColumn);
  
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][keyIndex]).trim() === String(keyValue).trim()) {
      const targetRowIndex = i + 1;
      const updatedRow = headers.map((h, colIdx) => {
        return rowObj[h] !== undefined ? rowObj[h] : data[i][colIdx];
      });
      sheet.getRange(targetRowIndex, 1, 1, updatedRow.length).setValues([updatedRow]);
      clearSheetCache(sheetName);
      return { success: true, message: 'Cập nhật dữ liệu thành công' };
    }
  }
  
  throw new Error('Không tìm thấy bản ghi có khóa: ' + keyValue);
}

function deleteTableRow(sheetName, keyColumn, keyValue) {
  if (!sheetName) throw new Error('Vui lòng cung cấp tên trang tính');
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('ActiveSpreadsheet là null');
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    setupDatabase();
    sheet = ss.getSheetByName(sheetName);
  }
  if (!sheet) throw new Error('Không tìm thấy trang tính: ' + sheetName);

  const dataRange = sheet.getDataRange();
  if (!dataRange) throw new Error('Trang tính rỗng: ' + sheetName);
  const data = dataRange.getValues();
  if (!data || data.length === 0) throw new Error('Trang tính chưa có dữ liệu tiêu đề');

  const headers = data[0];
  const keyIndex = headers.indexOf(keyColumn);
  
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][keyIndex]).trim() === String(keyValue).trim()) {
      sheet.deleteRow(i + 1);
      clearSheetCache(sheetName);
      return { success: true, message: 'Xóa bản ghi thành công' };
    }
  }
  
  throw new Error('Không tìm thấy bản ghi cần xóa');
}

/**
 * BUNDLED BATCH API: Lấy toàn bộ dữ liệu 6 Bảng chỉ trong 1 lệnh gọi RPC duy nhất!
 */
function getAllMasterData() {
  return {
    tuyenXe: getTuyenXeList(),
    xe: getXeList(),
    nhanVien: getNhanVienList(),
    taiXe: getNhanVienList('Tài xế'),
    phuXe: getNhanVienList('Phụ xe'),
    lichChay: getLichChayList(),
    khachHang: getKhachHangList(),
    datVe: getDatVeList()
  };
}
