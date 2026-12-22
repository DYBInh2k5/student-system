import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  getSessionCookieName,
  signSessionToken,
  UserRole,
  verifyPassword,
} from "@/lib/auth";

const loginSchema = z.object({
  username: z.string().min(1, "Vui lòng nhập mã số hoặc email"),
  password: z.string().min(1, "Vui lòng nhập mật khẩu"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Dữ liệu không hợp lệ" },
        { status: 400 }
      );
    }

    const { username, password } = parsed.data;
    const trimmed = username.trim();

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ code: trimmed }, { email: trimmed.toLowerCase() }],
      },
      include: { major: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Tài khoản hoặc mật khẩu không chính xác" },
        { status: 401 }
      );
    }

    if (user.status === "SUSPENDED") {
      return NextResponse.json(
        { error: "Tài khoản đã bị tạm khóa. Vui lòng liên hệ Phòng Đào tạo." },
        { status: 403 }
      );
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Tài khoản hoặc mật khẩu không chính xác" },
        { status: 401 }
      );
    }

    const token = signSessionToken({
      userId: user.id,
      code: user.code,
      role: user.role as UserRole,
    });

    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "LOGIN",
        target: user.code,
        details: `Đăng nhập thành công (${user.role})`,
      },
    });

    const res = NextResponse.json({
      user: {
        id: user.id,
        code: user.code,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        major: user.major,
      },
    });

    res.cookies.set(getSessionCookieName(), token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Lỗi hệ thống" }, { status: 500 });
  }
}
