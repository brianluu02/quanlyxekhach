/**
 * Mô-đun Quản lý Nhân viên & Phân quyền (Nhan_Vien)
 */

function getNhanVienList(chucVuFilter) {
  const rows = getTableRows(SHEETS.NHAN_VIEN.name);
  if (chucVuFilter) {
    return rows.filter(r => String(r['Chức vụ']).toLowerCase() === String(chucVuFilter).toLowerCase());
  }
  return rows;
}

function saveNhanVien(nvData) {
  if (!nvData['Email'] || !nvData['Họ tên']) {
    throw new Error('Email và Họ tên không được để trống');
  }
  
  const list = getTableRows(SHEETS.NHAN_VIEN.name);
  const exists = list.some(r => String(r['Email']).trim().toLowerCase() === String(nvData['Email']).trim().toLowerCase());
  
  if (exists) {
    return updateTableRow(SHEETS.NHAN_VIEN.name, SHEETS.NHAN_VIEN.key, nvData['Email'], nvData);
  } else {
    return addTableRow(SHEETS.NHAN_VIEN.name, nvData);
  }
}

function deleteNhanVien(email) {
  return deleteTableRow(SHEETS.NHAN_VIEN.name, SHEETS.NHAN_VIEN.key, email);
}
