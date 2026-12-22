import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { getAcademicStanding } from "@/lib/grades";

export async function GET() {
  const auth = await requireAuth();
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const user = auth.user;
  const currentSemester = await prisma.semester.findFirst({
    where: { isCurrent: true },
  });

  const announcements = await prisma.announcement.findMany({
    where: {
      OR: [{ targetRole: "ALL" }, { targetRole: user.role }],
    },
    include: { author: { select: { fullName: true, role: true } } },
    orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
    take: 5,
  });

  if (user.role === "STUDENT") {
    const enrollments = await prisma.enrollment.findMany({
      where: { studentId: user.id, status: { not: "DROPPED" } },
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
    });

    let totalCreditsEarned = 0;
    let totalWeighted4 = 0;
    let totalWeighted10 = 0;
    let gradedCredits = 0;
    let currentCredits = 0;

    for (const e of enrollments) {
      const credits = e.section.course.credits;
      if (e.section.semester.isCurrent) {
        currentCredits += credits;
      }
      if (e.scoreTotal !== null && e.gradePoint !== null) {
        gradedCredits += credits;
        totalWeighted4 += e.gradePoint * credits;
        totalWeighted10 += e.scoreTotal * credits;
        if (e.scoreTotal >= 4.0) {
          totalCreditsEarned += credits;
        }
      }
    }

    const gpa4 = gradedCredits > 0 ? Math.round((totalWeighted4 / gradedCredits) * 100) / 100 : 0;
    const gpa10 = gradedCredits > 0 ? Math.round((totalWeighted10 / gradedCredits) * 100) / 100 : 0;

    const invoices = await prisma.tuitionInvoice.findMany({
      where: { studentId: user.id },
      include: { semester: true },
    });
    const unpaidAmount = invoices.reduce(
      (sum, inv) => sum + Math.max(0, inv.amountDue - inv.amountPaid),
      0
    );

    const upcomingExams = enrollments
      .flatMap((e) =>
        e.section.exams.map((ex) => ({
          ...ex,
          courseName: e.section.course.name,
          courseCode: e.section.course.code,
          sectionCode: e.section.sectionCode,
        }))
      )
      .sort((a, b) => a.examDate.localeCompare(b.examDate));

    const currentClasses = enrollments
      .filter((e) => e.section.semester.isCurrent)
      .map((e) => e.section);

    return NextResponse.json({
      role: "STUDENT",
      currentSemester,
      stats: {
        gpa4,
        gpa10,
        standing: gradedCredits > 0 ? getAcademicStanding(gpa4) : "Chưa xếp loại",
        totalCreditsEarned,
        currentCredits,
        unpaidAmount,
        upcomingExamCount: upcomingExams.length,
      },
      currentClasses,
      upcomingExams: upcomingExams.slice(0, 5),
      announcements,
    });
  }

  if (user.role === "LECTURER") {
    const sections = await prisma.classSection.findMany({
      where: { lecturerId: user.id },
      include: {
        course: true,
        semester: true,
        _count: { select: { enrollments: true } },
        enrollments: { select: { isLocked: true, scoreTotal: true } },
      },
      orderBy: [{ semester: { startDate: "desc" } }, { dayOfWeek: "asc" }],
    });

    const currentSections = sections.filter((s) => s.semester.isCurrent);
    const totalStudents = currentSections.reduce(
      (sum, s) => sum + s._count.enrollments,
      0
    );
    const pendingGrades = currentSections.reduce(
      (sum, s) =>
        sum + s.enrollments.filter((e) => !e.isLocked || e.scoreTotal === null).length,
      0
    );

    return NextResponse.json({
      role: "LECTURER",
      currentSemester,
      stats: {
        teachingSectionsCount: currentSections.length,
        totalStudents,
        pendingGrades,
        totalAllTimeSections: sections.length,
      },
      currentSections,
      announcements,
    });
  }

  // ADMIN
  const [studentCount, lecturerCount, courseCount, activeSectionCount, invoices, auditLogs] =
    await Promise.all([
      prisma.user.count({ where: { role: "STUDENT" } }),
      prisma.user.count({ where: { role: "LECTURER" } }),
      prisma.course.count(),
      prisma.classSection.count({
        where: { semester: { isCurrent: true } },
      }),
      prisma.tuitionInvoice.findMany(),
      prisma.auditLog.findMany({
        include: { actor: { select: { fullName: true, code: true, role: true } } },
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
    ]);

  const totalDue = invoices.reduce((s, i) => s + i.amountDue, 0);
  const totalPaid = invoices.reduce((s, i) => s + i.amountPaid, 0);

  return NextResponse.json({
    role: "ADMIN",
    currentSemester,
    stats: {
      studentCount,
      lecturerCount,
      courseCount,
      activeSectionCount,
      totalDue,
      totalPaid,
      collectionRate: totalDue > 0 ? Math.round((totalPaid / totalDue) * 100) : 100,
    },
    announcements,
    auditLogs,
  });
}
