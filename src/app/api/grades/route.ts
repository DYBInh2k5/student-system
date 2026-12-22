import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { calculateGrade, getAcademicStanding } from "@/lib/grades";

export async function GET(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const sectionId = req.nextUrl.searchParams.get("sectionId");

  if (auth.user.role === "STUDENT") {
    const enrollments = await prisma.enrollment.findMany({
      where: { studentId: auth.user.id, status: { not: "DROPPED" } },
      include: {
        section: {
          include: {
            course: true,
            semester: true,
            lecturer: { select: { fullName: true } },
          },
        },
      },
      orderBy: [{ section: { semester: { startDate: "desc" } } }],
    });

    let totalWeighted4 = 0;
    let totalWeighted10 = 0;
    let gradedCredits = 0;
    let earnedCredits = 0;

    for (const e of enrollments) {
      const c = e.section.course.credits;
      if (e.scoreTotal !== null && e.gradePoint !== null) {
        gradedCredits += c;
        totalWeighted4 += e.gradePoint * c;
        totalWeighted10 += e.scoreTotal * c;
        if (e.scoreTotal >= 4.0) earnedCredits += c;
      }
    }

    const cpa4 = gradedCredits > 0 ? Math.round((totalWeighted4 / gradedCredits) * 100) / 100 : 0;
    const cpa10 = gradedCredits > 0 ? Math.round((totalWeighted10 / gradedCredits) * 100) / 100 : 0;

    return NextResponse.json({
      enrollments,
      summary: {
        cpa4,
        cpa10,
        earnedCredits,
        gradedCredits,
        standing: gradedCredits > 0 ? getAcademicStanding(cpa4) : "Chưa xếp loại",
      },
    });
  }

  // LECTURER or ADMIN
  if (!sectionId) {
    return NextResponse.json({ error: "Vui lòng chọn lớp học phần" }, { status: 400 });
  }

  const section = await prisma.classSection.findUnique({
    where: { id: sectionId },
    include: { course: true, semester: true },
  });
  if (!section) {
    return NextResponse.json({ error: "Không tìm thấy lớp học phần" }, { status: 404 });
  }
  if (auth.user.role === "LECTURER" && section.lecturerId !== auth.user.id) {
    return NextResponse.json({ error: "Bạn không phụ trách lớp học phần này" }, { status: 403 });
  }

  const enrollments = await prisma.enrollment.findMany({
    where: { sectionId, status: { not: "DROPPED" } },
    include: {
      student: { select: { id: true, code: true, fullName: true, email: true, cohort: true } },
    },
    orderBy: { student: { code: "asc" } },
  });

  return NextResponse.json({ section, enrollments });
}

const gradeUpdateSchema = z.object({
  enrollmentId: z.string().min(1),
  scoreProcess: z.number().min(0).max(10).nullable().optional(),
  scoreMidterm: z.number().min(0).max(10).nullable().optional(),
  scoreFinal: z.number().min(0).max(10).nullable().optional(),
  isLocked: z.boolean().optional(),
});

export async function PATCH(req: NextRequest) {
  const auth = await requireAuth(["LECTURER", "ADMIN"]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const parsed = gradeUpdateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Điểm số phải từ 0 đến 10" }, { status: 400 });
  }

  const { enrollmentId, scoreProcess, scoreMidterm, scoreFinal, isLocked } = parsed.data;

  const enrollment = await prisma.enrollment.findUnique({
    where: { id: enrollmentId },
    include: { section: { include: { course: true } } },
  });

  if (!enrollment) {
    return NextResponse.json({ error: "Không tìm thấy bảng điểm" }, { status: 404 });
  }
  if (
    auth.user.role === "LECTURER" &&
    enrollment.section.lecturerId !== auth.user.id
  ) {
    return NextResponse.json({ error: "Không có quyền nhập điểm lớp này" }, { status: 403 });
  }
  if (enrollment.isLocked && auth.user.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Bảng điểm đã khóa, chỉ Phòng Đào tạo mới có thể mở khóa" },
      { status: 403 }
    );
  }

  const nextP = scoreProcess !== undefined ? scoreProcess : enrollment.scoreProcess;
  const nextM = scoreMidterm !== undefined ? scoreMidterm : enrollment.scoreMidterm;
  const nextF = scoreFinal !== undefined ? scoreFinal : enrollment.scoreFinal;

  let scoreTotal: number | null = null;
  let gradeLetter: string | null = null;
  let gradePoint: number | null = null;

  if (nextP !== null && nextM !== null && nextF !== null) {
    const calc = calculateGrade(nextP, nextM, nextF, {
      process: enrollment.section.course.weightProcess,
      midterm: enrollment.section.course.weightMidterm,
      final: enrollment.section.course.weightFinal,
    });
    scoreTotal = calc.scoreTotal;
    gradeLetter = calc.gradeLetter;
    gradePoint = calc.gradePoint;
  }

  const nextLocked = isLocked !== undefined ? isLocked : enrollment.isLocked;

  const updated = await prisma.enrollment.update({
    where: { id: enrollmentId },
    data: {
      scoreProcess: nextP,
      scoreMidterm: nextM,
      scoreFinal: nextF,
      scoreTotal,
      gradeLetter,
      gradePoint,
      isLocked: nextLocked,
      status: nextLocked && scoreTotal !== null ? "COMPLETED" : "ENROLLED",
    },
    include: {
      student: { select: { id: true, code: true, fullName: true } },
    },
  });

  return NextResponse.json({ enrollment: updated });
}
