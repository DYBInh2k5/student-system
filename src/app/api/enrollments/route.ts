import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

async function syncTuitionInvoice(studentId: string, semesterId: string) {
  const student = await prisma.user.findUnique({
    where: { id: studentId },
    include: { major: true },
  });
  const creditPrice = student?.major?.creditPrice ?? 650000;

  const enrollments = await prisma.enrollment.findMany({
    where: {
      studentId,
      status: { not: "DROPPED" },
      section: { semesterId },
    },
    include: { section: { include: { course: true } } },
  });

  const totalCredits = enrollments.reduce(
    (sum, e) => sum + e.section.course.credits,
    0
  );
  const amountDue = totalCredits * creditPrice;

  const existing = await prisma.tuitionInvoice.findUnique({
    where: { studentId_semesterId: { studentId, semesterId } },
  });

  if (existing) {
    const status =
      amountDue === 0 || existing.amountPaid >= amountDue
        ? "PAID"
        : existing.amountPaid > 0
          ? "PARTIAL"
          : "UNPAID";
    await prisma.tuitionInvoice.update({
      where: { id: existing.id },
      data: { totalCredits, amountDue, status },
    });
  } else if (totalCredits > 0) {
    await prisma.tuitionInvoice.create({
      data: {
        studentId,
        semesterId,
        totalCredits,
        amountDue,
        amountPaid: 0,
        status: "UNPAID",
        dueDate: "2025-10-30",
      },
    });
  }
}

export async function GET() {
  const auth = await requireAuth(["STUDENT"]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const enrollments = await prisma.enrollment.findMany({
    where: { studentId: auth.user.id, status: { not: "DROPPED" } },
    include: {
      section: {
        include: {
          course: true,
          semester: true,
          lecturer: { select: { fullName: true } },
          exams: true,
        },
      },
    },
    orderBy: { enrolledAt: "desc" },
  });

  return NextResponse.json({ enrollments });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(["STUDENT"]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { sectionId } = await req.json();
  if (!sectionId) {
    return NextResponse.json({ error: "Thiếu mã lớp học phần" }, { status: 400 });
  }

  const section = await prisma.classSection.findUnique({
    where: { id: sectionId },
    include: {
      course: true,
      semester: true,
      _count: { select: { enrollments: { where: { status: { not: "DROPPED" } } } } },
    },
  });

  if (!section) {
    return NextResponse.json({ error: "Không tìm thấy lớp học phần" }, { status: 404 });
  }
  if (!section.semester.registrationOpen) {
    return NextResponse.json(
      { error: "Học kỳ này đã đóng cổng đăng ký học phần" },
      { status: 400 }
    );
  }
  if (section.status !== "OPEN") {
    return NextResponse.json({ error: "Lớp học phần đã đóng" }, { status: 400 });
  }
  if (section._count.enrollments >= section.maxCapacity) {
    return NextResponse.json({ error: "Lớp học phần đã đủ sĩ số" }, { status: 400 });
  }

  // Check existing enrollments in this semester
  const myCurrentEnrollments = await prisma.enrollment.findMany({
    where: {
      studentId: auth.user.id,
      status: { not: "DROPPED" },
      section: { semesterId: section.semesterId },
    },
    include: { section: { include: { course: true } } },
  });

  if (myCurrentEnrollments.some((e) => e.section.courseId === section.courseId)) {
    return NextResponse.json(
      { error: `Bạn đã đăng ký môn ${section.course.name} trong học kỳ này` },
      { status: 400 }
    );
  }

  // Check schedule conflict
  const conflict = myCurrentEnrollments.find(
    (e) =>
      e.section.dayOfWeek === section.dayOfWeek &&
      Math.max(e.section.startPeriod, section.startPeriod) <=
        Math.min(e.section.endPeriod, section.endPeriod)
  );
  if (conflict) {
    return NextResponse.json(
      {
        error: `Trùng lịch học với lớp ${conflict.section.sectionCode} (${conflict.section.course.name})`,
      },
      { status: 400 }
    );
  }

  const enrollment = await prisma.enrollment.upsert({
    where: {
      studentId_sectionId: { studentId: auth.user.id, sectionId },
    },
    update: { status: "ENROLLED" },
    create: {
      studentId: auth.user.id,
      sectionId,
      status: "ENROLLED",
    },
    include: { section: { include: { course: true } } },
  });

  await syncTuitionInvoice(auth.user.id, section.semesterId);

  return NextResponse.json({ enrollment }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuth(["STUDENT"]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const sectionId = req.nextUrl.searchParams.get("sectionId");
  if (!sectionId) {
    return NextResponse.json({ error: "Thiếu sectionId" }, { status: 400 });
  }

  const enrollment = await prisma.enrollment.findUnique({
    where: { studentId_sectionId: { studentId: auth.user.id, sectionId } },
    include: { section: { include: { semester: true } } },
  });

  if (!enrollment) {
    return NextResponse.json({ error: "Không tìm thấy đăng ký" }, { status: 404 });
  }
  if (!enrollment.section.semester.registrationOpen) {
    return NextResponse.json(
      { error: "Đã hết thời hạn hủy đăng ký học phần" },
      { status: 400 }
    );
  }
  if (enrollment.isLocked) {
    return NextResponse.json(
      { error: "Không thể hủy lớp đã chốt điểm" },
      { status: 400 }
    );
  }

  await prisma.enrollment.delete({ where: { id: enrollment.id } });
  await syncTuitionInvoice(auth.user.id, enrollment.section.semesterId);

  return NextResponse.json({ ok: true });
}
