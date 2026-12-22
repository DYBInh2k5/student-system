import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, requireAuth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const auth = await requireAuth(["ADMIN"]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const role = req.nextUrl.searchParams.get("role");
  const q = req.nextUrl.searchParams.get("q")?.trim();

  const users = await prisma.user.findMany({
    where: {
      ...(role && role !== "ALL" ? { role } : {}),
      ...(q
        ? {
            OR: [
              { code: { contains: q } },
              { fullName: { contains: q } },
              { email: { contains: q } },
            ],
          }
        : {}),
    },
    select: {
      id: true,
      code: true,
      email: true,
      fullName: true,
      role: true,
      phone: true,
      cohort: true,
      status: true,
      major: { select: { id: true, code: true, name: true } },
      createdAt: true,
    },
    orderBy: [{ role: "asc" }, { code: "asc" }],
  });

  return NextResponse.json({ users });
}

const createUserSchema = z.object({
  code: z.string().min(2),
  email: z.string().email(),
  fullName: z.string().min(2),
  role: z.enum(["STUDENT", "LECTURER", "ADMIN"]),
  password: z.string().min(6).default("123456"),
  majorId: z.string().optional(),
  cohort: z.string().optional(),
  phone: z.string().optional(),
  gender: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireAuth(["ADMIN"]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const parsed = createUserSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0]?.message || "Dữ liệu người dùng không hợp lệ" },
      { status: 400 }
    );
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const user = await prisma.user.create({
    data: {
      code: parsed.data.code.toUpperCase(),
      email: parsed.data.email.toLowerCase(),
      fullName: parsed.data.fullName,
      role: parsed.data.role,
      passwordHash,
      majorId: parsed.data.majorId || null,
      cohort: parsed.data.cohort || null,
      phone: parsed.data.phone || null,
      gender: parsed.data.gender || "Nam",
    },
    select: {
      id: true,
      code: true,
      email: true,
      fullName: true,
      role: true,
      status: true,
      major: true,
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: auth.user.id,
      action: "CREATE_USER",
      target: user.code,
      details: `Tạo tài khoản ${user.role}: ${user.fullName}`,
    },
  });

  return NextResponse.json({ user }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAuth(["ADMIN"]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id, status, resetPassword } = await req.json();
  if (!id) return NextResponse.json({ error: "Thiếu ID người dùng" }, { status: 400 });

  const data: Record<string, string> = {};
  if (status) data.status = status;
  if (resetPassword) data.passwordHash = await hashPassword("123456");

  const updated = await prisma.user.update({
    where: { id },
    data,
    select: { id: true, code: true, fullName: true, status: true },
  });

  return NextResponse.json({ user: updated });
}
