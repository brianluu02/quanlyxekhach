/**
 * Mô-đun Soát vé & Quét mã QR Vé Điện tử (Soat_Ve)
 */

function checkInTicket(maVe) {
  if (!maVe) throw new Error('Vui lòng cung cấp Mã vé');
  
  const datVeList = getDatVeList();
  const ticket = datVeList.find(r => String(r['Mã vé']).trim().toUpperCase() === String(maVe).trim().toUpperCase());
  
  if (!ticket) {
    return {
      success: false,
      message: `Không tìm thấy mã vé [${maVe}] trong hệ thống!`
    };
  }
  
  if (ticket['Trạng thái vé'] === 'Đã hủy') {
    return {
      success: false,
      message: `Vé [${maVe}] đã bị HỦY, không hợp lệ!`,
      ticket: ticket
    };
  }
  
  if (ticket['Trạng thái vé'] === 'Đã lên xe') {
    return {
      success: true,
      alreadyCheckedIn: true,
      message: `Hành khách ${ticket['Tên khách hàng']} (${ticket['Khách hàng']}) đã soát vé thành công trước đó.`,
      ticket: ticket
    };
  }
  
  // Cập nhật trạng thái thành Đã lên xe
  updateTableRow(SHEETS.DAT_VE.name, SHEETS.DAT_VE.key, ticket['Mã vé'], {
    'Trạng thái vé': 'Đã lên xe'
  });
  
  ticket['Trạng thái vé'] = 'Đã lên xe';
  
  return {
    success: true,
    alreadyCheckedIn: false,
    message: `Xác nhận soát vé THÀNH CÔNG! Hành khách ${ticket['Tên khách hàng']} (${ticket['Khách hàng']}) - Ghế: ${ticket['Số ghế đặt']}`,
    ticket: ticket
  };
}
