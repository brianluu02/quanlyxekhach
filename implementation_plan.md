# Comprehensive Implementation Plan - Quản lý Đặt vé & Điều độ Xe (Sài Gòn - Bình Định)

Xây dựng hệ thống Quản lý Đặt vé & Điều độ Xe toàn diện cho tuyến Sài Gòn - Bình Định dựa trên kiến trúc chuẩn Google Sheets / AppSheet kết hợp ứng dụng Web Apps Script đa mô-đun (theo mẫu từ dự án `@final codes`).

## User Review Required

> [!IMPORTANT]
> - **Cấu trúc 6 Bảng (Google Sheets)** sẽ được tạo tự động với các cột, kiểu dữ liệu, danh mục chuẩn hóa theo yêu cầu thiết kế.
> - **AppSheet Integration**: Hệ thống tương thích 100% với AppSheet (các cột Key, Ref, Virtual Column, UniqueID, Image QR URL).
> - **Chế độ chạy kép**: Vừa chạy trực tiếp trên AppSheet di động, vừa chạy Web App giao diện quản trị điều độ trên trình duyệt.

## Open Questions

> [!NOTE]
> 1. Bạn có muốn tự động gửi email vé điện tử (chứa mã QR) tới email khách hàng ngay khi đặt vé thành công không?
> 2. Sơ đồ giường/ghế tiêu chuẩn (Ví dụ: Xe 36 chỗ giường nằm gồm 2 tầng A01-A18, B01-B18) có cần tùy biến theo sơ đồ thực tế xe của bạn không?

---

## Proposed Changes

Tạo thư mục dự án mới `d:/DataEngineer/Project DE/saigon port/Final Codes/QuanLyDatVeXe` để chứa toàn bộ mã nguồn mô-đun và hướng dẫn AppSheet.

### Database Setup & AppSheet Integration

#### [NEW] [DatabaseSetup.gs](file:///d:/DataEngineer/Project%20DE/saigon%20port/Final%20Codes/QuanLyDatVeXe/DatabaseSetup.gs)
- Khởi tạo 6 trang tính Google Sheets chuẩn xác (`Tuyen_Xe`, `Xe`, `Nhan_Vien`, `Lich_Chay`, `Khach_Hang`, `Dat_Ve`).
- Thiết lập định dạng cột, tiêu đề, công thức tính toán và thêm sẵn Dữ liệu mẫu (Seed Data) chuẩn cho tuyến Sài Gòn <-> Bình Định.

#### [NEW] [APPSHEET_GUIDE.md](file:///d:/DataEngineer/Project%20DE/saigon%20port/Final%20Codes/QuanLyDatVeXe/APPSHEET_GUIDE.md)
- Hướng dẫn cấu hình từng Bảng, Cột, Kiểu dữ liệu, Virtual Column, Form Validations (Lọc Tài xế/Phụ xe theo Chức vụ) và AppSheet Actions (Quét mã QR soát vé trên AppSheet).

---

### Backend Logic (Apps Script)

#### [NEW] [Code.gs](file:///d:/DataEngineer/Project%20DE/saigon%20port/Final%20Codes/QuanLyDatVeXe/Code.gs)
- Router `doGet(e)` chuyển đổi giao diện động (`template.html`).
- Hàm tiện ích thao tác Google Sheets (CRUD data layer, get/save/update/delete rows).

#### [NEW] [TuyenXe.gs](file:///d:/DataEngineer/Project%20DE/saigon%20port/Final%20Codes/QuanLyDatVeXe/TuyenXe.gs)
- Nghiệp vụ quản lý tuyến xe (TX01, TX02, Điểm xuất phát/kết thúc, giá vé chuẩn).

#### [NEW] [Xe.gs](file:///d:/DataEngineer/Project%20DE/saigon%20port/Final%20Codes/QuanLyDatVeXe/Xe.gs)
### [NEW] Feature Specification: Quản Lý Đội Xe & Cảnh Báo Đăng Kiểm (Vehicle Fleet & Inspection System)

#### 1. Mục Tiêu Module
* Quản lý tập trung toàn bộ đội xe, loại xe, tổng số ghế/phòng và trạng thái vận hành thực tế.
* Tích hợp tính năng **Tìm kiếm & Lọc xe nhanh** hỗ trợ điều độ viên tra cứu tức thì khi lên lịch.
* Theo dõi thời hạn đăng kiểm xe theo mốc ngày cố định ghi trên sổ đăng kiểm so với ngày hiện tại (`TODAY()`).
* Tự động phát cảnh báo đăng kiểm 2 nấc (Lần 1: trước 10 ngày, Lần 2: trước 5 ngày) và tự động khóa xe khi quá hạn.

---

#### 2. Cấu Trúc Bảng Dữ Liệu Quản Lý Xe (`Xe`)

| Tên Trường Dữ Liệu | Loại Dữ Liệu | Mô Tả & Quy Tắc Nghiệp Vụ |
| :--- | :--- | :--- |
| **Biển số xe** | Text (Key) | Biển kiểm soát phương tiện (Ví dụ: `51B-123.45`, `77B-008.99`). |
| **Loại xe** | Enum | Danh mục loại xe (`Giường nằm 36 chỗ`, `Limousine 22 phòng`, `Limousine 34 giường`...). |
| **Tổng số ghế/phòng** | Number | Tổng số lượng chỗ ngồi/phòng thực tế của xe. |
| **Ngày hết hạn đăng kiểm** | Date | Ngày/Tháng/Năm hết hạn ghi trên sổ kiểm định đăng kiểm. |
| **Số ngày còn hạn** | Formula/Virtual | Tính tự động: `[Ngày hết hạn đăng kiểm] - TODAY()`. |
| **Mức độ cảnh báo** | Formula/Virtual | Phân loại: `Bình thường`, `Cảnh báo Lần 1 (10 ngày)`, `Cảnh báo Lần 2 (5 ngày)`, `Quá hạn`. |
| **Trạng thái vận hành** | Enum | `Sẵn sàng`, `Đang chạy`, `Bảo trì / Sửa chữa`, `Quá hạn đăng kiểm`. |
| **Ghi chú bảo dưỡng** | Text | Lưu vết lịch sử sửa chữa, bảo dưỡng hoặc lưu ý xe. |

---

#### 3. Tính Năng Tìm Kiếm & Tra Cứu Xe Nhanh (Quick Search & Filter)

##### A. Ô Tìm Kiếm Nhanh (Global Search Bar)
* Cho phép gõ tìm kiếm tức thì theo bất kỳ từ khóa nào:
  * Biển số xe (VD: `51B`, `123.45`).
  * Loại xe (VD: `Limousine`, `36 chỗ`).
  * Tên tài xế/phụ xe đang phụ trách.

#### 4. Quy Trình & Logic Cảnh Báo Hạn Đăng Kiểm (2 Nấc Cảnh Báo)
##### Chi Tiết Các Mốc Cảnh Báo:
1. **Mốc Mặc Định ($D > 10\text{ ngày}$)**:
   * **Hiển thị**: Huy hiệu xanh lá 🟢 `Sẵn sàng`.
   * **Nghép vụ**: Xe hoạt động bình thường, được chọn phân công chuyến.

2. **Cảnh Báo Lần 1 ($5 < D \le 10\text{ ngày}$)**:
   * **Hiển thị**: Huy hiệu màu Vàng 🟡 `Cảnh báo đăng kiểm (Còn X ngày)`.
   * **Hành động**: Tự động gửi Email / Thông báo Push Lần 1 tới Admin & Ban Quản lý Đội xe nhắc lịch đi kiểm định. Xe vẫn được phép chạy nhưng kèm cảnh báo.

3. **Cảnh Báo Lần 2 ($0 < D \le 5\text{ ngày}$ - Mức Độ Khẩn Cấp)**:
   * **Hiển thị**: Huy hiệu màu Cam/Đỏ 🟠 `Khẩn cấp: Đăng kiểm còn X ngày`.
   * **Hành động**: Tự động gửi Email / Thông báo Push Khẩn Lần 2. Hiển thị Popup cảnh báo nhắc nhở khi điều độ viên cố tình chọn xe này vào lịch chạy mới.

4. **Quá Hạn Đăng Kiểm ($D \le 0\text{ ngày}$)**:
   * **Hiển thị**: Huy hiệu Đỏ thẫm 🔴 `Đã quá hạn đăng kiểm`.
   * **TỰ ĐỘNG KHÓA XE**: Hệ thống tự động chuyển `Trạng thái vận hành = Quá hạn đăng kiểm`.
   * **CHẶN LÊN LỊCH**: Ẩn/Chặn xe này khỏi danh sách chọn phương tiện khi điều độ chuyến xe mới (`Valid_If` loại bỏ xe quá hạn).

---

#### 5. Quy Trình Cập Nhật Gia Hạn Đăng Kiểm Mới

1. Xe hoàn thành đăng kiểm tại trung tâm kiểm định.
2. Admin/Quản lý mở hồ sơ xe $\rightarrow$ Nhập **Ngày hết hạn đăng kiểm mới** trên sổ đăng kiểm mới cấp.
3. Hệ thống tự động tính toán lại `Số ngày còn hạn`, xóa trạng thái khóa và chuyển trạng thái vận hành về lại 🟢 `Sẵn sàng`.

---

#### 6. Lịch Trình Quét Cảnh Báo Tự Động (Daily Auto-Check Scheduler)

* **Thời gian kích hoạt**: Tự động chạy định kỳ vào **07:00 AM mỗi ngày**.
* **Nhiệm vụ**:
  1. Quét toàn bộ bảng `Xe`.
  2. So sánh `Ngày hết hạn đăng kiểm` với ngày hiện tại (`TODAY()`).
  3. Đúng mốc 10 ngày $\rightarrow$ Bắn thông báo Lần 1.
  4. Đúng mốc 5 ngày $\rightarrow$ Bắn thông báo Lần 2 (Khẩn).
  5. Chạm mốc $\le 0$ ngày $\rightarrow$ Cập nhật trạng thái khóa xe ngay lập tức.
  
#### [NEW] [NhanVien.gs](file:///d:/DataEngineer/Project%20DE/saigon%20port/Final%20Codes/QuanLyDatVeXe/NhanVien.gs)
- Quản lý danh sách nhân sự (Admin, Nhân viên bán vé, Tài xế, Phụ xe), lọc danh sách theo vai trò.

#### [NEW] [LichChay.gs](file:///d:/DataEngineer/Project%20DE/saigon%20port/Final%20Codes/QuanLyDatVeXe/LichChay.gs)
- Quản lý điều độ chuyến xe: tự động tạo `Mã chuyến` theo format `[Mã tuyến]-[YYYYMMDD]-[HHMM]`, phân công xe, tài xế, phụ xe, cập nhật trạng thái chuyến và tính toán số ghế trống.

#### [NEW] [KhachHang.gs](file:///d:/DataEngineer/Project%20DE/saigon%20port/Final%20Codes/QuanLyDatVeXe/KhachHang.gs)
- Quản lý thông tin khách hàng, số điện thoại, email nhận vé.

#### [NEW] [DatVe.gs](file:///d:/DataEngineer/Project%20DE/saigon%20port/Final%20Codes/QuanLyDatVeXe/DatVe.gs)
- Xử lý đặt vé, tự động sinh mã vé (`UNIQUEID`), chọn sơ đồ ghế, tính tổng tiền = `[Số lượng ghế] * [Giá vé chuẩn]`, sinh URL ảnh QR Code tự động (`api.qrserver.com`), cập nhật trạng thái vé (Giữ chỗ, Đã xác nhận, Đã lên xe, Đã hủy).

#### [NEW] [SoatVe.gs](file:///d:/DataEngineer/Project%20DE/saigon%20port/Final%20Codes/QuanLyDatVeXe/SoatVe.gs)
- API soát vé: tra cứu nhanh mã vé / quét mã QR vé điện tử, kiểm tra thông tin hành khách và đổi trạng thái thành "Đã lên xe".

#### [NEW] [Dashboard.gs](file:///d:/DataEngineer/Project%20DE/saigon%20port/Final%20Codes/QuanLyDatVeXe/Dashboard.gs)
- Tổng hợp chỉ số KPI doanh thu, số lượng vé bán out, tỷ lệ lấp đầy ghế theo chuyến, biểu đồ lượt xe chạy Sài Gòn - Bình Định.

---

### Web App UI Components (HTML Templates)

#### [NEW] [template.html](file:///d:/DataEngineer/Project%20DE/saigon%20port/Final%20Codes/QuanLyDatVeXe/template.html)
- Khung giao diện chính (Sidebar điều hướng, Navbar top, CSS styling hệ thống màu hiện đại, modal container).

#### [NEW] [index.html](file:///d:/DataEngineer/Project%20DE/saigon%20port/Final%20Codes/QuanLyDatVeXe/index.html)
- Giao diện Dashboard tổng quan (Thống kê KPIs, Biểu đồ doanh thu & chuyến chạy).

#### [NEW] [tuyen_xe.html](file:///d:/DataEngineer/Project%20DE/saigon%20port/Final%20Codes/QuanLyDatVeXe/tuyen_xe.html)
- Giao diện quản lý Tuyến xe.

#### [NEW] [xe.html](file:///d:/DataEngineer/Project%20DE/saigon%20port/Final%20Codes/QuanLyDatVeXe/xe.html)
- Giao diện quản lý Đội xe.

#### [NEW] [nhan_vien.html](file:///d:/DataEngineer/Project%20DE/saigon%20port/Final%20Codes/QuanLyDatVeXe/nhan_vien.html)
- Giao diện quản lý Nhân viên & Phân quyền.

#### [NEW] [lich_chay.html](file:///d:/DataEngineer/Project%20DE/saigon%20port/Final%20Codes/QuanLyDatVeXe/lich_chay.html)
- Giao diện Điều độ chuyến xe (Lên lịch khởi hành, chọn tài xế/phụ xe).

#### [NEW] [khach_hang.html](file:///d:/DataEngineer/Project%20DE/saigon%20port/Final%20Codes/QuanLyDatVeXe/khach_hang.html)
- Giao diện CRM Khách hàng.

#### [NEW] [dat_ve.html](file:///d:/DataEngineer/Project%20DE/saigon%20port/Final%20Codes/QuanLyDatVeXe/dat_ve.html)
- Giao diện Đặt vé điện tử & Chọn ghế (Sơ đồ chọn vị trí ghế trực quan).

#### [NEW] [soat_ve.html](file:///d:/DataEngineer/Project%20DE/saigon%20port/Final%20Codes/QuanLyDatVeXe/soat_ve.html)
- Giao diện Soát vé / Quét QR code vé trực tiếp trên thiết bị di động / máy tính.

---

## Verification Plan

### Automated & Data Setup Tests
- Chạy hàm `setupDatabase()` để tạo cơ sở dữ liệu mẫu trên Google Sheets và kiểm tra tên 6 trang tính, tiêu đề các cột và dữ liệu khởi tạo.

### Manual Verification
- **Thử nghiệm Đặt vé & Tính giá**: Đặt vé cho chuyến Sài Gòn - Bình Định, chọn ghế (VD: A01, A02), kiểm tra Tổng tiền tự động nhân theo Giá vé chuẩn.
- **Thử nghiệm Mã QR Code**: Mở vé vừa tạo, kiểm tra mã QR Code hiển thị chính xác và có thể dùng điện thoại/máy quét đọc được Mã vé.
- **Thử nghiệm Điều độ & Số ghế trống**: Tạo chuyến chạy mới, kiểm tra Virtual Column / Công thức `Số ghế trống` giảm chính xác khi có người đặt vé.
- **Thử nghiệm Soát vé**: Dùng màn hình `SoatVe` nhập/quét mã vé để đổi trạng thái thành `Đã lên xe`.
