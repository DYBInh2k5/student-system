import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  const auth = await requireAuth();
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const announcements = await prisma.announcement.findMany({
    where:
      auth.user.role === "ADMIN"
        ? undefined
        : {
            OR: [{ targetRole: "ALL" }, { targetRole: auth.user.role }],
          },
    include: {
      author: { select: { fullName: true, role: true } },
      section: { select: { sectionCode: true, course: { select: { name: true } } } },
    },
    orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ announcements });
}

const createSchema = z.object({
  title: z.string().min(3),
  content: z.string().min(5),
  category: z.enum(["GENERAL", "ACADEMIC", "EXAM", "TUITION", "CLASS"]).default("GENERAL"),
  targetRole: z.enum(["ALL", "STUDENT", "LECTURER"]).default("ALL"),
  sectionId: z.string().optional(),
  isPinned: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireAuth(["ADMIN", "LECTURER"]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Nội dung thông báo không hợp lệ" }, { status: 400 });
  }

  const announcement = await prisma.announcement.create({
    data: {
      ...parsed.data,
      sectionId: parsed.data.sectionId || null,
      authorId: auth.user.id,
      isPinned: auth.user.role === "ADMIN" ? Boolean(parsed.data.isPinned) : false,
    },
    include: { author: { select: { fullName: true, role: true } } },
  });

  return NextResponse.json({ announcement }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuth(["ADMIN"]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Thiếu ID thông báo" }, { status: 400 });
  await prisma.announcement.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
