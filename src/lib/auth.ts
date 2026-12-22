import crypto from "crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

const SESSION_COOKIE = "edu_session";
const SECRET =
  process.env.AUTH_SECRET || "student-system-super-secret-dev-key-2026";

export type UserRole = "STUDENT" | "LECTURER" | "ADMIN";

export interface SessionPayload {
  userId: string;
  code: string;
  role: UserRole;
  exp: number;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function signSessionToken(payload: Omit<SessionPayload, "exp">): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  };
  const data = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", SECRET)
    .update(data)
    .digest("base64url");
  return `${data}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const [data, sig] = token.split(".");
    if (!data || !sig) return null;
    const expectedSig = crypto
      .createHmac("sha256", SECRET)
      .update(data)
      .digest("base64url");
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
      return null;
    }
    const payload = JSON.parse(
      Buffer.from(data, "base64url").toString("utf8")
    ) as SessionPayload;
    if (payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const payload = verifySessionToken(token);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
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
      status: true,
      majorId: true,
      major: {
        select: { id: true, code: true, name: true, faculty: true, creditPrice: true },
      },
    },
  });

  if (!user || user.status === "SUSPENDED") return null;
  return user;
}

export async function requireAuth(allowedRoles?: UserRole[]) {
  const user = await getSessionUser();
  if (!user) {
    return { error: "Chưa đăng nhập", status: 401 as const, user: null };
  }
  if (allowedRoles && !allowedRoles.includes(user.role as UserRole)) {
    return { error: "Không có quyền truy cập", status: 403 as const, user: null };
  }
  return { error: null, status: 200 as const, user };
}

export function getSessionCookieName() {
  return SESSION_COOKIE;
}
