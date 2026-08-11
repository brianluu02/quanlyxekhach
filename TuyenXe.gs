/**
 * Mô-đun Quản lý Tuyến xe (Tuyen_Xe)
 */

function getTuyenXeList() {
  return getTableRows(SHEETS.TUYEN_XE.name);
}

function saveTuyenXe(tuyenData) {
  if (!tuyenData['Mã tuyến'] || !tuyenData['Tên tuyến']) {
    throw new Error('Mã tuyến và Tên tuyến không được để trống');
  }
  
  const list = getTuyenXeList();
  const exists = list.some(r => String(r['Mã tuyến']).trim() === String(tuyenData['Mã tuyến']).trim());
  
  if (exists) {
    return updateTableRow(SHEETS.TUYEN_XE.name, SHEETS.TUYEN_XE.key, tuyenData['Mã tuyến'], tuyenData);
  } else {
    return addTableRow(SHEETS.TUYEN_XE.name, tuyenData);
  }
}

function deleteTuyenXe(maTuyen) {
  return deleteTableRow(SHEETS.TUYEN_XE.name, SHEETS.TUYEN_XE.key, maTuyen);
}
