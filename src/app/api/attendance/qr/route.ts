import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

function randomCode(len = 6): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

// Lecturer / Admin: generate QR check-in session
export async function POST(req: NextRequest) {
  const auth = await requireAuth(["LECTURER", "ADMIN"]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { sectionId, sessionDate } = await req.json();
  if (!sectionId || !sessionDate) {
    return NextResponse.json({ error: "Thiếu lớp học phần hoặc ngày học" }, { status: 400 });
  }

  const section = await prisma.classSection.findUnique({ where: { id: sectionId } });
  if (!section) {
    return NextResponse.json({ error: "Không tìm thấy lớp học phần" }, { status: 404 });
  }
  if (auth.user.role === "LECTURER" && section.lecturerId !== auth.user.id) {
    return NextResponse.json({ error: "Bạn không phụ trách lớp này" }, { status: 403 });
  }

  const code = randomCode(6);
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

  const session = await prisma.attendanceSession.upsert({
    where: { sectionId_sessionDate: { sectionId, sessionDate } },
    update: { code, expiresAt, createdById: auth.user.id },
    create: {
      sectionId,
      sessionDate,
      code,
      expiresAt,
      createdById: auth.user.id,
    },
  });

  const qrDataUrl = await QRCode.toDataURL(code, {
    width: 240,
    margin: 2,
    color: { dark: "#1e3a8a", light: "#ffffff" },
  });

  return NextResponse.json({ session, qrDataUrl });
}

// Student: check in with 6-character code
export async function PUT(req: NextRequest) {
  const auth = await requireAuth(["STUDENT"]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { code } = await req.json();
  const normalized = String(code || "").trim().toUpperCase();
  if (!normalized) {
    return NextResponse.json({ error: "Vui lòng nhập mã điểm danh" }, { status: 400 });
  }

  const session = await prisma.attendanceSession.findFirst({
    where: { code: normalized },
    include: { section: { include: { course: true } } },
  });

  if (!session) {
    return NextResponse.json({ error: "Mã điểm danh không tồn tại" }, { status: 404 });
  }
  if (session.expiresAt < new Date()) {
    return NextResponse.json({ error: "Mã điểm danh đã hết hạn" }, { status: 400 });
  }

  const enrolled = await prisma.enrollment.findUnique({
    where: {
      studentId_sectionId: {
        studentId: auth.user.id,
        sectionId: session.sectionId,
      },
    },
  });

  if (!enrolled || enrolled.status === "DROPPED") {
    return NextResponse.json(
      { error: "Bạn không thuộc danh sách lớp học phần này" },
      { status: 403 }
    );
  }

  const record = await prisma.attendance.upsert({
    where: {
      sectionId_studentId_sessionDate: {
        sectionId: session.sectionId,
        studentId: auth.user.id,
        sessionDate: session.sessionDate,
      },
    },
    update: { status: "PRESENT", note: "Điểm danh QR/Code" },
    create: {
      sectionId: session.sectionId,
      studentId: auth.user.id,
      sessionDate: session.sessionDate,
      status: "PRESENT",
      note: "Điểm danh QR/Code",
    },
  });

  return NextResponse.json({
    ok: true,
    record,
    courseName: session.section.course.name,
    sectionCode: session.section.sectionCode,
  });
}
