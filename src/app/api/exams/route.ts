import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  const auth = await requireAuth();
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (auth.user.role === "STUDENT") {
    const exams = await prisma.examSchedule.findMany({
      where: {
        section: {
          enrollments: {
            some: { studentId: auth.user.id, status: { not: "DROPPED" } },
          },
        },
      },
      include: {
        section: {
          include: {
            course: true,
            semester: true,
            lecturer: { select: { fullName: true } },
          },
        },
      },
      orderBy: [{ examDate: "asc" }, { startTime: "asc" }],
    });
    return NextResponse.json({ exams });
  }

  if (auth.user.role === "LECTURER") {
    const exams = await prisma.examSchedule.findMany({
      where: { section: { lecturerId: auth.user.id } },
      include: {
        section: { include: { course: true, semester: true } },
      },
      orderBy: [{ examDate: "asc" }, { startTime: "asc" }],
    });
    return NextResponse.json({ exams });
  }

  const exams = await prisma.examSchedule.findMany({
    include: {
      section: {
        include: {
          course: true,
          semester: true,
          lecturer: { select: { fullName: true } },
        },
      },
    },
    orderBy: [{ examDate: "asc" }, { startTime: "asc" }],
  });
  return NextResponse.json({ exams });
}

const examSchema = z.object({
  sectionId: z.string().min(1),
  examDate: z.string().min(8),
  startTime: z.string().min(4),
  durationMinutes: z.number().int().min(15).max(300),
  room: z.string().min(1),
  examType: z.string().min(2),
  note: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireAuth(["ADMIN"]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const parsed = examSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Dữ liệu lịch thi không hợp lệ" }, { status: 400 });
  }

  const exam = await prisma.examSchedule.create({
    data: parsed.data,
    include: { section: { include: { course: true } } },
  });

  await prisma.auditLog.create({
    data: {
      actorId: auth.user.id,
      action: "CREATE_EXAM",
      target: exam.section.sectionCode,
      details: `Tạo lịch thi ${exam.section.course.name} ngày ${exam.examDate} phòng ${exam.room}`,
    },
  });

  return NextResponse.json({ exam }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuth(["ADMIN"]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Thiếu ID lịch thi" }, { status: 400 });
  await prisma.examSchedule.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
