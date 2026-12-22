import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, requireAuth, verifyPassword } from "@/lib/auth";

const updateProfileSchema = z.object({
  phone: z.string().optional(),
  address: z.string().optional(),
  dateOfBirth: z.string().optional(),
  gender: z.string().optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(6, "Mật khẩu mới tối thiểu 6 ký tự").optional(),
});

export async function PATCH(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json();
  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0]?.message || "Dữ liệu không hợp lệ" },
      { status: 400 }
    );
  }

  const { phone, address, dateOfBirth, gender, currentPassword, newPassword } =
    parsed.data;

  const updateData: Record<string, string> = {};
  if (phone !== undefined) updateData.phone = phone;
  if (address !== undefined) updateData.address = address;
  if (dateOfBirth !== undefined) updateData.dateOfBirth = dateOfBirth;
  if (gender !== undefined) updateData.gender = gender;

  if (newPassword) {
    if (!currentPassword) {
      return NextResponse.json(
        { error: "Vui lòng nhập mật khẩu hiện tại" },
        { status: 400 }
      );
    }
    const dbUser = await prisma.user.findUnique({
      where: { id: auth.user.id },
      select: { passwordHash: true },
    });
    if (!dbUser || !(await verifyPassword(currentPassword, dbUser.passwordHash))) {
      return NextResponse.json(
        { error: "Mật khẩu hiện tại không đúng" },
        { status: 400 }
      );
    }
    updateData.passwordHash = await hashPassword(newPassword);
  }

  const updated = await prisma.user.update({
    where: { id: auth.user.id },
    data: updateData,
    select: {
      id: true,
      code: true,
      email: true,
      fullName: true,
      role: true,
      phone: true,
      address: true,
      dateOfBirth: true,
      gender: true,
      cohort: true,
      major: true,
    },
  });

  return NextResponse.json({ user: updated });
}
