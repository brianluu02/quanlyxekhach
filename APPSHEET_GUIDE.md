# HƯỚNG DẪN CẤU HÌNH APPSHEET CHO HỆ THỐNG ĐẶT VÉ & ĐIỀU ĐỘ XE (SÀI GÒN - BÌNH ĐỊNH)

Tài liệu hướng dẫn khai báo Bảng, Cột, Kiểu dữ liệu, Công thức AppSheet (AppSheet Expressions) và Actions cho 6 Bảng dữ liệu chuẩn Google Sheets.

---

## 1. BẢNG `Tuyen_Xe`
- **Key**: `Mã tuyến` (Text)
- **Label**: `Tên tuyến` (Text)

| Tên cột | Kiểu AppSheet | Formula / Initial Value / Settings |
| :--- | :--- | :--- |
| `Mã tuyến` | **Text** | Key = TRUE, Required = TRUE |
| `Tên tuyến` | **Text** | Label = TRUE, Required = TRUE |
| `Điểm xuất phát` | **Text** | Required = TRUE |
| `Điểm kết thúc` | **Text** | Required = TRUE |
| `Giá vé chuẩn` | **Price** | Currency Symbol: `₫`, Decimal digits: 0 |

---

## 2. BẢNG `Xe`
- **Key**: `Biển số xe` (Text)
- **Label**: `Biển số xe` (Text)

| Tên cột | Kiểu AppSheet | Formula / Initial Value / Settings |
| :--- | :--- | :--- |
| `Biển số xe` | **Text** | Key = TRUE, Label = TRUE |
| `Loại xe` | **Enum** | Values: `Limousine 34 phòng`, `Limousine VIP 24 phòng`, `Giường nằm 36 chỗ` |
| `Tổng số ghế` | **Number** | Initial Value: `IFS([Loại xe] = "Limousine 34 phòng", 34, [Loại xe] = "Limousine VIP 24 phòng", 24, [Loại xe] = "Giường nằm 36 chỗ", 36)` |
| `Trạng thái xe` | **Enum** | Values: `Sẵn sàng`, `Đang chạy`, `Bảo trì` |

---

## 3. BẢNG `Nhan_Vien`
- **Key**: `Email` (Email)
- **Label**: `Họ tên` (Text)

| Tên cột | Kiểu AppSheet | Formula / Initial Value / Settings |
| :--- | :--- | :--- |
| `Email` | **Email** | Key = TRUE, Required = TRUE |
| `Họ tên` | **Text** | Label = TRUE, Required = TRUE |
| `Số điện thoại` | **Phone** | Required = TRUE |
| `Chức vụ` | **Enum** | Values: `Admin`, `Nhân viên bán vé`, `Tài xế`, `Phụ xe` |

---

## 4. BẢNG `Lich_Chay`
- **Key**: `Mã chuyến` (Text)
- **Label**: `Mã chuyến` (Text)

| Tên cột | Kiểu AppSheet | Formula / Initial Value / Settings |
| :--- | :--- | :--- |
| `Mã chuyến` | **Text** | **Initial Value**: `CONCATENATE([Mã tuyến], "-", TEXT([Ngày chạy], "YYYYMMDD"), "-", TEXT([Giờ xuất bến], "HHMM"))` |
| `Mã tuyến` | **Ref** | Referenced Table: `Tuyen_Xe` |
| `Biển số xe` | **Ref** | Referenced Table: `Xe`, **Valid If**: `[Trạng thái xe] = "Sẵn sàng"` |
| `Ngày chạy` | **Date** | Initial Value: `TODAY()` |
| `Giờ xuất bến` | **Time** | Initial Value: `TIMENOW()` |
| `Tài xế` | **Ref** | Referenced Table: `Nhan_Vien`, **Valid If**: `[Chức vụ] = "Tài xế"` |
| `Phụ xe` | **Ref** | Referenced Table: `Nhan_Vien`, **Valid If**: `[Chức vụ] = "Phụ xe"` |
| `Trạng thái chuyến`| **Enum** | Values: `Lên lịch`, `Đang đón khách`, `Đang chạy`, `Hoàn thành`, `Hủy` |
| `Số ghế đã bán` *(Virtual)* | **Number** | **AppSheet App Formula**: `SUM(SELECT(Dat_Ve[Số lượng ghế], AND([Mã chuyến] = [_THISROW].[Mã chuyến], [Trạng thái vé] <> "Đã hủy")))` |
| `Số ghế trống` *(Virtual)* | **Number** | **AppSheet App Formula**: `[Biển số xe].[Tổng số ghế] - [Số ghế đã bán]` |

---

## 5. BẢNG `Khach_Hang`
- **Key**: `Số điện thoại` (Phone)
- **Label**: `Tên khách hàng` (Text)

| Tên cột | Kiểu AppSheet | Formula / Initial Value / Settings |
| :--- | :--- | :--- |
| `Số điện thoại` | **Phone** | Key = TRUE, Required = TRUE |
| `Tên khách hàng` | **Text** | Label = TRUE, Required = TRUE |
| `Email` | **Email** | Optional |

---

## 6. BẢNG `Dat_Ve`
- **Key**: `Mã vé` (Text)
- **Label**: `Mã vé` (Text)

| Tên cột | Kiểu AppSheet | Formula / Initial Value / Settings |
| :--- | :--- | :--- |
| `Mã vé` | **Text** | **Initial Value**: `UNIQUEID()` |
| `Mã chuyến` | **Ref** | Referenced Table: `Lich_Chay` |
| `Khách hàng` | **Ref** | Referenced Table: `Khach_Hang`, IsPartOf = FALSE |
| `Số ghế đặt` | **Text / EnumList** | Ví dụ chọn: `P01, P02` hoặc `A01` |
| `Số lượng ghế` | **Number** | **AppSheet Formula**: `COUNT(SPLIT([Số ghế đặt], ","))` |
| `Điểm đón` | **Text** | Required = TRUE |
| `Điểm trả` | **Text** | Required = TRUE |
| `Tổng tiền` | **Price** | **AppSheet Formula**: `[Số lượng ghế] * [Mã chuyến].[Mã tuyến].[Giá vé chuẩn]` |
| `Thanh toán` | **Enum** | Values: `Chưa thanh toán`, `Đã thanh toán` |
| `Trạng thái vé` | **Enum** | Values: `Giữ chỗ`, `Đã xác nhận`, `Đã lên xe`, `Đã hủy` |
| `Mã QR` | **Image** | **AppSheet Formula**: `"https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=" & [Mã vé]` |
| `Người tạo` | **Text** | **Initial Value**: `USEREMAIL()` |

---

## 7. CẤU HÌNH ACTION & SOÁT VÉ (SCAN QR CODE)

1. **Action "Soát vé qua QR Code"**:
   - Target Table: `Dat_Ve`
   - Action Name: `CheckInTicket`
   - Do this: `Data: set the values of some columns in this row`
   - Set column: `Trạng thái vé` = `"Đã lên xe"`
   - Prompts / Confirmation: `Xác nhận hành khách đã lên xe?`

2. **Scanner View**:
   - Tạo Form hoặc Detail View với thuộc tính Scannable = TRUE trên trường `Mã vé`.
   - Phụ xe hoặc Tài xế chỉ cần mở nút Quét Mã QR trên ứng dụng AppSheet di động, camera sẽ tự động đọc Mã QR vé điện tử và cập nhật trạng thái "Đã lên xe".
