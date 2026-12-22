import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  const auth = await requireAuth();
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const courses = await prisma.course.findMany({
    include: { major: true, _count: { select: { sections: true } } },
    orderBy: { code: "asc" },
  });
  return NextResponse.json({ courses });
}

const courseSchema = z.object({
  code: z.string().min(2),
  name: z.string().min(2),
  credits: z.number().int().min(1).max(10),
  description: z.string().optional(),
  prerequisiteCode: z.string().optional(),
  majorId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireAuth(["ADMIN"]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const parsed = courseSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Dữ liệu môn học không hợp lệ" }, { status: 400 });
  }
  const course = await prisma.course.create({
    data: {
      code: parsed.data.code.toUpperCase(),
      name: parsed.data.name,
      credits: parsed.data.credits,
      description: parsed.data.description,
      prerequisiteCode: parsed.data.prerequisiteCode || null,
      majorId: parsed.data.majorId || null,
    },
    include: { major: true },
  });

  await prisma.auditLog.create({
    data: {
      actorId: auth.user.id,
      action: "CREATE_COURSE",
      target: course.code,
      details: `Tạo môn học ${course.name} (${course.credits} TC)`,
    },
  });

  return NextResponse.json({ course }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuth(["ADMIN"]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Thiếu ID môn học" }, { status: 400 });

  await prisma.course.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
