import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

function escapeCsv(val: unknown): string {
  const s = val === null || val === undefined ? "" : String(val);
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function toCsv(headers: string[], rows: unknown[][]): string {
  const bom = "\uFEFF"; // UTF-8 BOM for Vietnamese Excel
  const lines = [
    headers.map(escapeCsv).join(","),
    ...rows.map((r) => r.map(escapeCsv).join(",")),
  ];
  return bom + lines.join("\r\n");
}

export async function GET(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const type = req.nextUrl.searchParams.get("type") || "grades";

  if (type === "users") {
    if (auth.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Không có quyền" }, { status: 403 });
    }
    const users = await prisma.user.findMany({
      include: { major: true },
      orderBy: [{ role: "asc" }, { code: "asc" }],
    });
    const csv = toCsv(
      ["Mã số", "Họ và tên", "Email", "Vai trò", "Ngành", "Khóa", "Trạng thái"],
      users.map((u) => [
        u.code,
        u.fullName,
        u.email,
        u.role,
        u.major?.name || "",
        u.cohort || "",
        u.status,
      ])
    );
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="educore-users.csv"',
      },
    });
  }

  if (type === "tuition") {
    const invoices = await prisma.tuitionInvoice.findMany({
      where: auth.user.role === "STUDENT" ? { studentId: auth.user.id } : undefined,
      include: { student: true, semester: true },
      orderBy: { semester: { startDate: "desc" } },
    });
    const csv = toCsv(
      ["MSSV", "Họ tên", "Học kỳ", "Tín chỉ", "Phải đóng", "Đã đóng", "Còn nợ", "Trạng thái", "Mã GD"],
      invoices.map((i) => [
        i.student.code,
        i.student.fullName,
        i.semester.name,
        i.totalCredits,
        i.amountDue,
        i.amountPaid,
        Math.max(0, i.amountDue - i.amountPaid),
        i.status,
        i.transactionCode || "",
      ])
    );
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="educore-tuition.csv"',
      },
    });
  }

  // Default: grades
  const enrollments = await prisma.enrollment.findMany({
    where:
      auth.user.role === "STUDENT"
        ? { studentId: auth.user.id, status: { not: "DROPPED" } }
        : auth.user.role === "LECTURER"
          ? { section: { lecturerId: auth.user.id }, status: { not: "DROPPED" } }
          : { status: { not: "DROPPED" } },
    include: {
      student: true,
      section: { include: { course: true, semester: true } },
    },
    orderBy: [{ student: { code: "asc" } }],
  });

  const csv = toCsv(
    ["MSSV", "Họ tên", "Học kỳ", "Mã lớp", "Môn học", "TC", "QT", "GK", "CK", "Tổng kết", "Điểm chữ", "Hệ 4"],
    enrollments.map((e) => [
      e.student.code,
      e.student.fullName,
      e.section.semester.name,
      e.section.sectionCode,
      e.section.course.name,
      e.section.course.credits,
      e.scoreProcess ?? "",
      e.scoreMidterm ?? "",
      e.scoreFinal ?? "",
      e.scoreTotal ?? "",
      e.gradeLetter ?? "",
      e.gradePoint ?? "",
    ])
  );

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="educore-grades.csv"',
    },
  });
}
