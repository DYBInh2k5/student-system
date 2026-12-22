# EduCore - Hệ thống Quản lý Đào tạo & Cổng Sinh viên

Nâng cấp toàn diện từ bản demo PHP/MySQL ban đầu (được lưu trữ tại thư mục `legacy/`) thành hệ thống quản lý đào tạo thực tế với **Next.js 15 (App Router) + TypeScript + Tailwind CSS + Prisma ORM (SQLite)**.

## Nghiệp vụ & Phân quyền (3 vai trò)

1. **Sinh viên (`STUDENT`)**:
   - **Tổng quan**: GPA tích lũy (hệ 4 & hệ 10), xếp loại học lực, tín chỉ tích lũy, công nợ học phí, thông báo.
   - **Đăng ký học phần**: Tìm kiếm lớp học phần mở trong kỳ, tự động kiểm tra trùng lịch học, giới hạn sĩ số, đăng ký/hủy lớp và tự động đồng bộ hóa đơn học phí.
   - **Thời khóa biểu & Lịch thi**: Xem lịch học theo thứ/tiết và lịch thi (ngày, giờ, phòng, hình thức).
   - **Bảng điểm & GPA**: Chi tiết điểm QT (30%), GK (20%), CK (50%), điểm chữ, hệ 4 và hỗ trợ in bảng điểm.
   - **Điểm danh & Học phí**: Theo dõi chuyên cần từng buổi học và thanh toán học phí trực tuyến.

2. **Giảng viên (`LECTURER`)**:
   - **Quản lý lớp & Nhập điểm**: Xem danh sách sinh viên lớp phụ trách, nhập điểm thành phần (tự động tính hệ 10, chữ, hệ 4) và chốt/khóa bảng điểm.
   - **Điểm danh lớp**: Điểm danh hàng loạt theo ngày học (`Có mặt`, `Đi muộn`, `Vắng có phép`, `Vắng không phép`).
   - **Thông báo & Lịch coi thi**: Đăng thông báo và xem lịch thi các lớp phụ trách.

3. **Phòng Đào tạo / Quản trị (`ADMIN`)**:
   - **Quản lý tài khoản**: Tạo tài khoản Sinh viên/Giảng viên/Admin, tìm kiếm, khóa/mở khóa, reset mật khẩu.
   - **Quản lý đào tạo**: Mở/đóng cổng đăng ký học phần theo học kỳ, thêm môn học, mở lớp học phần, quản lý lịch thi.
   - **Quản lý học phí & Audit Log**: Theo dõi công nợ toàn trường, xác nhận thanh toán và xem nhật ký hoạt động hệ thống.

## Tài khoản dùng thử (Mật khẩu mặc định: `123456`)

| Vai trò | Mã đăng nhập | Email |
| :--- | :--- | :--- |
| Sinh viên | `SV001` | `a.nguyen@student.edu.vn` |
| Giảng viên | `GV001` | `huong.tran@edu.vn` |
| Phòng Đào tạo | `ADMIN01` | `admin@edu.vn` |

## Cài đặt & Chạy local

```bash
npm install
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```

Mở trình duyệt tại `http://localhost:3000`.
