import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  const auth = await requireAuth();
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const where =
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
        : undefined;

  const materials = await prisma.courseMaterial.findMany({
    where,
    include: {
      section: { include: { course: true, semester: true } },
      author: { select: { fullName: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ materials });
}

const createSchema = z.object({
  sectionId: z.string().min(1),
  title: z.string().min(2),
  url: z.string().url("Đường dẫn tài liệu phải là URL hợp lệ"),
  type: z.enum(["DRIVE", "DOCS", "SLIDE", "LINK"]).default("DRIVE"),
  description: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireAuth(["LECTURER", "ADMIN"]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0]?.message || "Dữ liệu không hợp lệ" },
      { status: 400 }
    );
  }

  const section = await prisma.classSection.findUnique({
    where: { id: parsed.data.sectionId },
  });
  if (!section) {
    return NextResponse.json({ error: "Không tìm thấy lớp học phần" }, { status: 404 });
  }
  if (auth.user.role === "LECTURER" && section.lecturerId !== auth.user.id) {
    return NextResponse.json({ error: "Bạn không phụ trách lớp này" }, { status: 403 });
  }

  const material = await prisma.courseMaterial.create({
    data: {
      ...parsed.data,
      authorId: auth.user.id,
    },
    include: {
      section: { include: { course: true } },
      author: { select: { fullName: true } },
    },
  });

  return NextResponse.json({ material }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuth(["LECTURER", "ADMIN"]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Thiếu ID tài liệu" }, { status: 400 });

  await prisma.courseMaterial.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
