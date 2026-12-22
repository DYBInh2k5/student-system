import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { calculateGrade } from "../src/lib/grades";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding EduCore Student Management System...");

  // Clear existing data in dependency order
  await prisma.auditLog.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.tuitionInvoice.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.examSchedule.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.classSection.deleteMany();
  await prisma.course.deleteMany();
  await prisma.semester.deleteMany();
  await prisma.user.deleteMany();
  await prisma.major.deleteMany();

  const passwordHash = await bcrypt.hash("123456", 10);

  // 1. Majors
  const cntt = await prisma.major.create({
    data: {
      code: "CNTT",
      name: "Công nghệ thông tin",
      faculty: "Khoa Công nghệ Thông tin",
      creditPrice: 650000,
    },
  });
  const ktpm = await prisma.major.create({
    data: {
      code: "KTPM",
      name: "Kỹ thuật phần mềm",
      faculty: "Khoa Công nghệ Thông tin",
      creditPrice: 680000,
    },
  });
  const qtkd = await prisma.major.create({
    data: {
      code: "QTKD",
      name: "Quản trị kinh doanh",
      faculty: "Khoa Kinh tế",
      creditPrice: 580000,
    },
  });

  // 2. Users (Admin, Lecturers, Students)
  const admin = await prisma.user.create({
    data: {
      code: "ADMIN01",
      email: "admin@edu.vn",
      passwordHash,
      fullName: "Phòng Đào tạo",
      role: "ADMIN",
      phone: "028-3800-1000",
      address: "Phòng A101, Khu Hiệu bộ",
    },
  });

  const gv1 = await prisma.user.create({
    data: {
      code: "GV001",
      email: "huong.tran@edu.vn",
      passwordHash,
      fullName: "TS. Trần Thị Lan Hương",
      role: "LECTURER",
      phone: "0901234001",
      majorId: cntt.id,
      gender: "Nữ",
    },
  });

  const gv2 = await prisma.user.create({
    data: {
      code: "GV002",
      email: "nam.le@edu.vn",
      passwordHash,
      fullName: "ThS. Lê Hoàng Nam",
      role: "LECTURER",
      phone: "0901234002",
      majorId: ktpm.id,
      gender: "Nam",
    },
  });

  const gv3 = await prisma.user.create({
    data: {
      code: "GV003",
      email: "tuan.pham@edu.vn",
      passwordHash,
      fullName: "TS. Phạm Minh Tuấn",
      role: "LECTURER",
      phone: "0901234003",
      majorId: qtkd.id,
      gender: "Nam",
    },
  });

  const sv1 = await prisma.user.create({
    data: {
      code: "SV001",
      email: "a.nguyen@student.edu.vn",
      passwordHash,
      fullName: "Nguyễn Văn An",
      role: "STUDENT",
      phone: "0912345678",
      address: "Quận Thủ Đức, TP.HCM",
      dateOfBirth: "2005-03-15",
      gender: "Nam",
      cohort: "K2023",
      majorId: cntt.id,
    },
  });

  const sv2 = await prisma.user.create({
    data: {
      code: "SV002",
      email: "b.tran@student.edu.vn",
      passwordHash,
      fullName: "Trần Thị Bình",
      role: "STUDENT",
      phone: "0912345679",
      address: "Quận Bình Thạnh, TP.HCM",
      dateOfBirth: "2005-07-22",
      gender: "Nữ",
      cohort: "K2023",
      majorId: ktpm.id,
    },
  });

  const sv3 = await prisma.user.create({
    data: {
      code: "SV003",
      email: "c.le@student.edu.vn",
      passwordHash,
      fullName: "Lê Minh Châu",
      role: "STUDENT",
      phone: "0912345680",
      address: "Quận 3, TP.HCM",
      dateOfBirth: "2005-11-04",
      gender: "Nữ",
      cohort: "K2023",
      majorId: cntt.id,
    },
  });

  const sv4 = await prisma.user.create({
    data: {
      code: "SV004",
      email: "d.pham@student.edu.vn",
      passwordHash,
      fullName: "Phạm Quốc Dũng",
      role: "STUDENT",
      phone: "0912345681",
      address: "Quận 7, TP.HCM",
      dateOfBirth: "2004-09-12",
      gender: "Nam",
      cohort: "K2022",
      majorId: qtkd.id,
    },
  });

  // 3. Semesters
  const semPast = await prisma.semester.create({
    data: {
      code: "2024-2",
      name: "Học kỳ 2 (2024 - 2025)",
      startDate: "2025-02-10",
      endDate: "2025-06-20",
      isCurrent: false,
      registrationOpen: false,
    },
  });

  const semCurrent = await prisma.semester.create({
    data: {
      code: "2025-1",
      name: "Học kỳ 1 (2025 - 2026)",
      startDate: "2025-09-02",
      endDate: "2026-01-15",
      isCurrent: true,
      registrationOpen: true,
    },
  });

  // 4. Courses
  const it101 = await prisma.course.create({
    data: {
      code: "IT101",
      name: "Cơ sở dữ liệu",
      credits: 3,
      description: "Mô hình quan hệ, SQL, chuẩn hóa dữ liệu và giao dịch.",
      majorId: cntt.id,
    },
  });
  const it102 = await prisma.course.create({
    data: {
      code: "IT102",
      name: "Lập trình C/C++",
      credits: 4,
      description: "Tư duy lập trình cấu trúc, con trỏ, cấp phát bộ nhớ động.",
      majorId: cntt.id,
    },
  });
  const it201 = await prisma.course.create({
    data: {
      code: "IT201",
      name: "Cấu trúc dữ liệu & Giải thuật",
      credits: 4,
      prerequisiteCode: "IT102",
      description: "Danh sách liên kết, cây, đồ thị, thuật toán sắp xếp và tìm kiếm.",
      majorId: cntt.id,
    },
  });
  const it202 = await prisma.course.create({
    data: {
      code: "IT202",
      name: "Mạng máy tính",
      credits: 3,
      description: "Kiến trúc OSI/TCP-IP, định tuyến và giao thức tầng ứng dụng.",
      majorId: cntt.id,
    },
  });
  const it301 = await prisma.course.create({
    data: {
      code: "IT301",
      name: "Công nghệ phần mềm",
      credits: 3,
      prerequisiteCode: "IT101",
      description: "Quy trình Agile/Scrum, phân tích thiết kế hướng đối tượng, kiểm thử.",
      majorId: ktpm.id,
    },
  });
  const it302 = await prisma.course.create({
    data: {
      code: "IT302",
      name: "Trí tuệ nhân tạo",
      credits: 3,
      description: "Tìm kiếm heuristic, logic mờ, học máy cơ bản.",
      majorId: cntt.id,
    },
  });
  const ba101 = await prisma.course.create({
    data: {
      code: "BA101",
      name: "Quản trị học đại cương",
      credits: 3,
      description: "Nguyên lý hoạch định, tổ chức, lãnh đạo và kiểm soát.",
      majorId: qtkd.id,
    },
  });

  // 5. Class Sections
  // Past semester sections
  const secPast1 = await prisma.classSection.create({
    data: {
      sectionCode: "IT101-242-01",
      courseId: it101.id,
      semesterId: semPast.id,
      lecturerId: gv1.id,
      dayOfWeek: 2,
      startPeriod: 1,
      endPeriod: 3,
      room: "A102",
      maxCapacity: 50,
      status: "COMPLETED",
    },
  });
  const secPast2 = await prisma.classSection.create({
    data: {
      sectionCode: "IT102-242-01",
      courseId: it102.id,
      semesterId: semPast.id,
      lecturerId: gv2.id,
      dayOfWeek: 4,
      startPeriod: 4,
      endPeriod: 6,
      room: "B201",
      maxCapacity: 50,
      status: "COMPLETED",
    },
  });

  // Current semester sections (Open for registration)
  const secCur1 = await prisma.classSection.create({
    data: {
      sectionCode: "IT201-251-01",
      courseId: it201.id,
      semesterId: semCurrent.id,
      lecturerId: gv1.id,
      dayOfWeek: 2,
      startPeriod: 1,
      endPeriod: 4,
      room: "A203",
      maxCapacity: 45,
      status: "OPEN",
    },
  });
  const secCur2 = await prisma.classSection.create({
    data: {
      sectionCode: "IT202-251-01",
      courseId: it202.id,
      semesterId: semCurrent.id,
      lecturerId: gv2.id,
      dayOfWeek: 3,
      startPeriod: 6,
      endPeriod: 8,
      room: "C105",
      maxCapacity: 50,
      status: "OPEN",
    },
  });
  const secCur3 = await prisma.classSection.create({
    data: {
      sectionCode: "IT301-251-01",
      courseId: it301.id,
      semesterId: semCurrent.id,
      lecturerId: gv2.id,
      dayOfWeek: 5,
      startPeriod: 1,
      endPeriod: 3,
      room: "B302",
      maxCapacity: 40,
      status: "OPEN",
    },
  });
  const secCur4 = await prisma.classSection.create({
    data: {
      sectionCode: "IT302-251-01",
      courseId: it302.id,
      semesterId: semCurrent.id,
      lecturerId: gv1.id,
      dayOfWeek: 6,
      startPeriod: 2,
      endPeriod: 4,
      room: "A401",
      maxCapacity: 40,
      status: "OPEN",
    },
  });
  const secCur5 = await prisma.classSection.create({
    data: {
      sectionCode: "BA101-251-01",
      courseId: ba101.id,
      semesterId: semCurrent.id,
      lecturerId: gv3.id,
      dayOfWeek: 4,
      startPeriod: 7,
      endPeriod: 9,
      room: "D201",
      maxCapacity: 60,
      status: "OPEN",
    },
  });

  // 6. Enrollments & Grades
  const g1 = calculateGrade(8.0, 8.5, 8.5);
  const g2 = calculateGrade(7.0, 7.5, 7.5);
  const g3 = calculateGrade(9.0, 9.0, 8.5);

  await prisma.enrollment.createMany({
    data: [
      // Past semester completed grades
      {
        studentId: sv1.id,
        sectionId: secPast1.id,
        status: "COMPLETED",
        scoreProcess: 8.0,
        scoreMidterm: 8.5,
        scoreFinal: 8.5,
        scoreTotal: g1.scoreTotal,
        gradeLetter: g1.gradeLetter,
        gradePoint: g1.gradePoint,
        isLocked: true,
      },
      {
        studentId: sv1.id,
        sectionId: secPast2.id,
        status: "COMPLETED",
        scoreProcess: 7.0,
        scoreMidterm: 7.5,
        scoreFinal: 7.5,
        scoreTotal: g2.scoreTotal,
        gradeLetter: g2.gradeLetter,
        gradePoint: g2.gradePoint,
        isLocked: true,
      },
      {
        studentId: sv2.id,
        sectionId: secPast1.id,
        status: "COMPLETED",
        scoreProcess: 9.0,
        scoreMidterm: 9.0,
        scoreFinal: 8.5,
        scoreTotal: g3.scoreTotal,
        gradeLetter: g3.gradeLetter,
        gradePoint: g3.gradePoint,
        isLocked: true,
      },
      // Current semester enrollments
      { studentId: sv1.id, sectionId: secCur1.id, status: "ENROLLED", scoreProcess: 8.5, scoreMidterm: 8.0 },
      { studentId: sv1.id, sectionId: secCur2.id, status: "ENROLLED", scoreProcess: 7.5 },
      { studentId: sv2.id, sectionId: secCur1.id, status: "ENROLLED", scoreProcess: 9.0, scoreMidterm: 8.5 },
      { studentId: sv2.id, sectionId: secCur3.id, status: "ENROLLED", scoreProcess: 8.0 },
      { studentId: sv3.id, sectionId: secCur1.id, status: "ENROLLED" },
      { studentId: sv3.id, sectionId: secCur2.id, status: "ENROLLED" },
      { studentId: sv4.id, sectionId: secCur5.id, status: "ENROLLED", scoreProcess: 8.5 },
    ],
  });

  // 7. Exam Schedules
  await prisma.examSchedule.createMany({
    data: [
      {
        sectionId: secCur1.id,
        examDate: "2026-01-05",
        startTime: "07:30",
        durationMinutes: 90,
        room: "A102",
        examType: "Tự luận",
        note: "Được mang 1 tờ A4 ghi chú viết tay",
      },
      {
        sectionId: secCur2.id,
        examDate: "2026-01-08",
        startTime: "09:30",
        durationMinutes: 60,
        room: "PM-02",
        examType: "Trắc nghiệm",
        note: "Thi trên máy tính phòng PM-02",
      },
      {
        sectionId: secCur3.id,
        examDate: "2026-01-10",
        startTime: "13:30",
        durationMinutes: 90,
        room: "B302",
        examType: "Vấn đáp",
        note: "Bảo vệ đồ án nhóm",
      },
    ],
  });

  // 8. Attendance records
  await prisma.attendance.createMany({
    data: [
      { sectionId: secCur1.id, studentId: sv1.id, sessionDate: "2025-09-08", status: "PRESENT" },
      { sectionId: secCur1.id, studentId: sv1.id, sessionDate: "2025-09-15", status: "PRESENT" },
      { sectionId: secCur1.id, studentId: sv1.id, sessionDate: "2025-09-22", status: "LATE", note: "Trễ 10 phút" },
      { sectionId: secCur1.id, studentId: sv2.id, sessionDate: "2025-09-08", status: "PRESENT" },
      { sectionId: secCur1.id, studentId: sv2.id, sessionDate: "2025-09-15", status: "PRESENT" },
      { sectionId: secCur1.id, studentId: sv3.id, sessionDate: "2025-09-08", status: "ABSENT_EXCUSED", note: "Có đơn xin phép" },
    ],
  });

  // 9. Tuition Invoices
  await prisma.tuitionInvoice.createMany({
    data: [
      {
        studentId: sv1.id,
        semesterId: semPast.id,
        totalCredits: 7,
        amountDue: 7 * 650000,
        amountPaid: 7 * 650000,
        status: "PAID",
        dueDate: "2025-03-15",
        paidAt: new Date("2025-03-10"),
        paymentMethod: "VNPay QR",
        transactionCode: "VNP-20250310-001",
      },
      {
        studentId: sv1.id,
        semesterId: semCurrent.id,
        totalCredits: 7,
        amountDue: 7 * 650000,
        amountPaid: 2000000,
        status: "PARTIAL",
        dueDate: "2025-10-30",
        paymentMethod: "Chuyển khoản",
        transactionCode: "CK-20250920-009",
      },
      {
        studentId: sv2.id,
        semesterId: semCurrent.id,
        totalCredits: 7,
        amountDue: 7 * 680000,
        amountPaid: 0,
        status: "UNPAID",
        dueDate: "2025-10-30",
      },
    ],
  });

  // 10. Announcements
  await prisma.announcement.createMany({
    data: [
      {
        title: "Mở cổng đăng ký học phần Học kỳ 1 (2025 - 2026)",
        content:
          "Sinh viên toàn trường thực hiện đăng ký và điều chỉnh học phần trực tuyến từ ngày 15/08 đến 15/09. Lưu ý kiểm tra điều kiện tiên quyết và trùng lịch học.",
        category: "ACADEMIC",
        targetRole: "ALL",
        authorId: admin.id,
        isPinned: true,
      },
      {
        title: "Thông báo lịch thi kết thúc học phần Học kỳ 1",
        content:
          "Phòng Đào tạo đã công bố lịch thi dự kiến. Sinh viên kiểm tra mục Lịch thi và mang theo Thẻ sinh viên khi vào phòng thi.",
        category: "EXAM",
        targetRole: "STUDENT",
        authorId: admin.id,
        isPinned: true,
      },
      {
        title: "Nhắc nhở hoàn tất học phí Học kỳ 1",
        content:
          "Hạn cuối đóng học phí đợt 1 là ngày 30/10/2025. Sinh viên có thể thanh toán trực tuyến qua cổng Sinh viên.",
        category: "TUITION",
        targetRole: "STUDENT",
        authorId: admin.id,
        isPinned: false,
      },
      {
        title: "Tài liệu ôn tập giữa kỳ Cấu trúc dữ liệu & Giải thuật",
        content:
          "Các em xem trước chương Cây nhị phân tìm kiếm (BST) và chuẩn bị bài tập tuần 5.",
        category: "CLASS",
        targetRole: "STUDENT",
        sectionId: secCur1.id,
        authorId: gv1.id,
        isPinned: false,
      },
    ],
  });

  // 11. Audit Log
  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "SEED_SYSTEM",
      target: "Database",
      details: "Khởi tạo dữ liệu mẫu hệ thống EduCore Student Portal",
    },
  });

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
