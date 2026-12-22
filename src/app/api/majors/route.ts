import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  const auth = await requireAuth();
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const majors = await prisma.major.findMany({ orderBy: { code: "asc" } });
  return NextResponse.json({ majors });
}

const majorSchema = z.object({
  code: z.string().min(2),
  name: z.string().min(2),
  faculty: z.string().min(2),
  creditPrice: z.number().int().positive(),
});

export async function POST(req: NextRequest) {
  const auth = await requireAuth(["ADMIN"]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const parsed = majorSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Dữ liệu ngành học không hợp lệ" }, { status: 400 });
  }
  const major = await prisma.major.create({ data: parsed.data });
  return NextResponse.json({ major }, { status: 201 });
}
