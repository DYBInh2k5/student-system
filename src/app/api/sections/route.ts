import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const semesterId = req.nextUrl.searchParams.get("semesterId");
  const lecturerOnly = req.nextUrl.searchParams.get("mine") === "true";

  const sections = await prisma.classSection.findMany({
    where: {
      ...(semesterId ? { semesterId } : {}),
      ...(lecturerOnly && auth.user.role === "LECTURER"
        ? { lecturerId: auth.user.id }
        : {}),
    },
    include: {
      course: { include: { major: true } },
      semester: true,
      lecturer: { select: { id: true, code: true, fullName: true, email: true } },
      exams: true,
      _count: { select: { enrollments: { where: { status: { not: "DROPPED" } } } } },
    },
    orderBy: [{ semester: { startDate: "desc" } }, { sectionCode: "asc" }],
  });

  // If student, also return which sections they are enrolled in
  let myEnrolledSectionIds: string[] = [];
  if (auth.user.role === "STUDENT") {
    const mine = await prisma.enrollment.findMany({
      where: { studentId: auth.user.id, status: { not: "DROPPED" } },
      select: { sectionId: true },
    });
    myEnrolledSectionIds = mine.map((m) => m.sectionId);
  }

  return NextResponse.json({ sections, myEnrolledSectionIds });
}

const sectionSchema = z.object({
  sectionCode: z.string().min(2),
  courseId: z.string().min(1),
  semesterId: z.string().min(1),
  lecturerId: z.string().min(1),
  dayOfWeek: z.number().int().min(2).max(7),
  startPeriod: z.number().int().min(1).max(12),
  endPeriod: z.number().int().min(1).max(12),
  room: z.string().min(1),
  maxCapacity: z.number().int().min(5).max(300).default(50),
});

export async function POST(req: NextRequest) {
  const auth = await requireAuth(["ADMIN"]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const parsed = sectionSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Dữ liệu lớp học phần không hợp lệ" }, { status: 400 });
  }
  if (parsed.data.endPeriod < parsed.data.startPeriod) {
    return NextResponse.json({ error: "Tiết kết thúc phải >= tiết bắt đầu" }, { status: 400 });
  }

  const section = await prisma.classSection.create({
    data: parsed.data,
    include: { course: true, semester: true, lecturer: { select: { fullName: true } } },
  });

  await prisma.auditLog.create({
    data: {
      actorId: auth.user.id,
      action: "CREATE_SECTION",
      target: section.sectionCode,
      details: `Mở lớp ${section.sectionCode} - ${section.course.name}`,
    },
  });

  return NextResponse.json({ section }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAuth(["ADMIN"]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { id, status } = await req.json();
  if (!id || !status) {
    return NextResponse.json({ error: "Thiếu thông tin cập nhật" }, { status: 400 });
  }
  const section = await prisma.classSection.update({
    where: { id },
    data: { status },
  });
  return NextResponse.json({ section });
}
