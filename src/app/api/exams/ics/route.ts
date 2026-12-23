import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

function toIcsDateTime(dateStr: string, timeStr: string, addMinutes = 0): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = timeStr.split(":").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, hh - 7, mm + addMinutes, 0)); // VN UTC+7 -> UTC
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${dt.getUTCFullYear()}${pad(dt.getUTCMonth() + 1)}${pad(dt.getUTCDate())}T${pad(
    dt.getUTCHours()
  )}${pad(dt.getUTCMinutes())}00Z`;
}

export async function GET() {
  const auth = await requireAuth();
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const exams = await prisma.examSchedule.findMany({
    where:
      auth.user.role === "STUDENT"
        ? {
            section: {
              enrollments: {
                some: { studentId: auth.user.id, status: { not: "DROPPED" } },
              },
            },
          }
        : auth.user.role === "LECTURER"
          ? { section: { lecturerId: auth.user.id } }
          : undefined,
    include: { section: { include: { course: true } } },
  });

  const events = exams
    .map((ex) => {
      const dtStart = toIcsDateTime(ex.examDate, ex.startTime, 0);
      const dtEnd = toIcsDateTime(ex.examDate, ex.startTime, ex.durationMinutes);
      return [
        "BEGIN:VEVENT",
        `UID:${ex.id}@educore.edu.vn`,
        `DTSTAMP:${dtStart}`,
        `DTSTART:${dtStart}`,
        `DTEND:${dtEnd}`,
        `SUMMARY:Thi KTHP - ${ex.section.course.name} (${ex.section.sectionCode})`,
        `LOCATION:Phong ${ex.room}`,
        `DESCRIPTION:Hinh thuc: ${ex.examType}. ${ex.note || ""}`,
        "END:VEVENT",
      ].join("\r\n");
    })
    .join("\r\n");

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//EduCore//Academic Portal//VI",
    events,
    "END:VCALENDAR",
  ].join("\r\n");

  return new NextResponse(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="educore-exams.ics"',
    },
  });
}
