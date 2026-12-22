import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const sectionId = req.nextUrl.searchParams.get("sectionId");
  const sessionDate = req.nextUrl.searchParams.get("sessionDate");

  if (auth.user.role === "STUDENT") {
    const records = await prisma.attendance.findMany({
      where: {
        studentId: auth.user.id,
        ...(sectionId ? { sectionId } : {}),
      },
      include: {
        section: { include: { course: true, semester: true } },
      },
      orderBy: { sessionDate: "desc" },
    });
    return NextResponse.json({ records });
  }

  if (!sectionId) {
    return NextResponse.json({ error: "Vui lòng chọn lớp học phần" }, { status: 400 });
  }

  const section = await prisma.classSection.findUnique({
    where: { id: sectionId },
    include: { course: true },
  });
  if (!section) {
    return NextResponse.json({ error: "Không tìm thấy lớp" }, { status: 404 });
  }
  if (auth.user.role === "LECTURER" && section.lecturerId !== auth.user.id) {
    return NextResponse.json({ error: "Bạn không phụ trách lớp này" }, { status: 403 });
  }

  const [enrollments, records] = await Promise.all([
    prisma.enrollment.findMany({
      where: { sectionId, status: { not: "DROPPED" } },
      include: { student: { select: { id: true, code: true, fullName: true } } },
      orderBy: { student: { code: "asc" } },
    }),
    prisma.attendance.findMany({
      where: { sectionId, ...(sessionDate ? { sessionDate } : {}) },
      orderBy: { sessionDate: "desc" },
    }),
  ]);

  return NextResponse.json({ section, enrollments, records });
}

const bulkAttendanceSchema = z.object({
  sectionId: z.string().min(1),
  sessionDate: z.string().min(8),
  items: z.array(
    z.object({
      studentId: z.string().min(1),
      status: z.enum(["PRESENT", "ABSENT_EXCUSED", "ABSENT_UNEXCUSED", "LATE"]),
      note: z.string().optional(),
    })
  ),
});

export async function POST(req: NextRequest) {
  const auth = await requireAuth(["LECTURER", "ADMIN"]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const parsed = bulkAttendanceSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Dữ liệu điểm danh không hợp lệ" }, { status: 400 });
  }

  const { sectionId, sessionDate, items } = parsed.data;
  const section = await prisma.classSection.findUnique({ where: { id: sectionId } });
  if (!section) {
    return NextResponse.json({ error: "Không tìm thấy lớp học phần" }, { status: 404 });
  }
  if (auth.user.role === "LECTURER" && section.lecturerId !== auth.user.id) {
    return NextResponse.json({ error: "Không có quyền điểm danh lớp này" }, { status: 403 });
  }

  await prisma.$transaction(
    items.map((item) =>
      prisma.attendance.upsert({
        where: {
          sectionId_studentId_sessionDate: {
            sectionId,
            studentId: item.studentId,
            sessionDate,
          },
        },
        update: { status: item.status, note: item.note ?? null },
        create: {
          sectionId,
          studentId: item.studentId,
          sessionDate,
          status: item.status,
          note: item.note ?? null,
        },
      })
    )
  );

  return NextResponse.json({ ok: true, count: items.length });
}
