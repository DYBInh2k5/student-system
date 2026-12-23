import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  const auth = await requireAuth(["LECTURER", "ADMIN"]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const enrollments = await prisma.enrollment.findMany({
    where:
      auth.user.role === "LECTURER"
        ? { section: { lecturerId: auth.user.id }, status: { not: "DROPPED" } }
        : { status: { not: "DROPPED" } },
    include: {
      section: { include: { course: true } },
    },
  });

  const letters = ["A", "B+", "B", "C+", "C", "D+", "D", "F"];
  const distribution: Record<string, number> = Object.fromEntries(
    letters.map((l) => [l, 0])
  );

  let gradedCount = 0;
  let passedCount = 0;
  let sumScore = 0;

  for (const e of enrollments) {
    if (e.gradeLetter && e.scoreTotal !== null) {
      gradedCount++;
      sumScore += e.scoreTotal;
      if (e.scoreTotal >= 4.0) passedCount++;
      if (distribution[e.gradeLetter] !== undefined) {
        distribution[e.gradeLetter]++;
      }
    }
  }

  const majors =
    auth.user.role === "ADMIN"
      ? await prisma.major.findMany({
          include: {
            _count: { select: { users: { where: { role: "STUDENT" } }, courses: true } },
          },
        })
      : [];

  return NextResponse.json({
    totalEnrollments: enrollments.length,
    gradedCount,
    passedCount,
    passRate: gradedCount > 0 ? Math.round((passedCount / gradedCount) * 100) : 0,
    avgScore10: gradedCount > 0 ? Math.round((sumScore / gradedCount) * 100) / 100 : 0,
    distribution: letters.map((letter) => ({
      letter,
      count: distribution[letter],
    })),
    majors: majors.map((m) => ({
      code: m.code,
      name: m.name,
      studentCount: m._count.users,
      courseCount: m._count.courses,
    })),
  });
}
