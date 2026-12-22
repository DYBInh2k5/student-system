import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  const auth = await requireAuth();
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const semesters = await prisma.semester.findMany({
    orderBy: { startDate: "desc" },
  });
  return NextResponse.json({ semesters });
}

const createSchema = z.object({
  code: z.string().min(2),
  name: z.string().min(2),
  startDate: z.string().min(4),
  endDate: z.string().min(4),
  isCurrent: z.boolean().optional(),
  registrationOpen: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireAuth(["ADMIN"]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Dữ liệu học kỳ không hợp lệ" }, { status: 400 });
  }

  if (parsed.data.isCurrent) {
    await prisma.semester.updateMany({ data: { isCurrent: false } });
  }

  const semester = await prisma.semester.create({ data: parsed.data });
  return NextResponse.json({ semester }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAuth(["ADMIN"]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { id, isCurrent, registrationOpen } = await req.json();
  if (!id) {
    return NextResponse.json({ error: "Thiếu ID học kỳ" }, { status: 400 });
  }

  if (isCurrent) {
    await prisma.semester.updateMany({ data: { isCurrent: false } });
  }

  const semester = await prisma.semester.update({
    where: { id },
    data: {
      ...(isCurrent !== undefined ? { isCurrent } : {}),
      ...(registrationOpen !== undefined ? { registrationOpen } : {}),
    },
  });
  return NextResponse.json({ semester });
}
