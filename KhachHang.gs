/**
 * Mô-đun Quản lý Thông tin Khách hàng (Khach_Hang)
 */

function getKhachHangList() {
  return getTableRows(SHEETS.KHACH_HANG.name);
}

function saveKhachHang(khData) {
  if (!khData['Số điện thoại'] || !khData['Tên khách hàng']) {
    throw new Error('Số điện thoại và Tên khách hàng không được để trống');
  }
  
  const list = getKhachHangList();
  const exists = list.some(r => String(r['Số điện thoại']).trim() === String(khData['Số điện thoại']).trim());
  
  if (exists) {
    return updateTableRow(SHEETS.KHACH_HANG.name, SHEETS.KHACH_HANG.key, khData['Số điện thoại'], khData);
  } else {
    return addTableRow(SHEETS.KHACH_HANG.name, khData);
  }
}

function deleteKhachHang(sdt) {
  return deleteTableRow(SHEETS.KHACH_HANG.name, SHEETS.KHACH_HANG.key, sdt);
}
