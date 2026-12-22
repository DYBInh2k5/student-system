import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  const auth = await requireAuth(["STUDENT", "ADMIN"]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (auth.user.role === "STUDENT") {
    const invoices = await prisma.tuitionInvoice.findMany({
      where: { studentId: auth.user.id },
      include: { semester: true },
      orderBy: { semester: { startDate: "desc" } },
    });
    return NextResponse.json({ invoices });
  }

  const invoices = await prisma.tuitionInvoice.findMany({
    include: {
      student: { select: { id: true, code: true, fullName: true, major: true } },
      semester: true,
    },
    orderBy: [{ semester: { startDate: "desc" } }, { student: { code: "asc" } }],
  });
  return NextResponse.json({ invoices });
}

const paySchema = z.object({
  invoiceId: z.string().min(1),
  amount: z.number().int().positive(),
  paymentMethod: z.string().min(2).default("VNPay QR"),
});

export async function POST(req: NextRequest) {
  const auth = await requireAuth(["STUDENT", "ADMIN"]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const parsed = paySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Số tiền thanh toán không hợp lệ" }, { status: 400 });
  }

  const { invoiceId, amount, paymentMethod } = parsed.data;
  const invoice = await prisma.tuitionInvoice.findUnique({
    where: { id: invoiceId },
    include: { student: true, semester: true },
  });

  if (!invoice) {
    return NextResponse.json({ error: "Không tìm thấy hóa đơn" }, { status: 404 });
  }
  if (auth.user.role === "STUDENT" && invoice.studentId !== auth.user.id) {
    return NextResponse.json({ error: "Không có quyền thanh toán hóa đơn này" }, { status: 403 });
  }

  const remaining = invoice.amountDue - invoice.amountPaid;
  if (remaining <= 0) {
    return NextResponse.json({ error: "Hóa đơn đã được thanh toán đủ" }, { status: 400 });
  }

  const actualPay = Math.min(amount, remaining);
  const newPaid = invoice.amountPaid + actualPay;
  const status = newPaid >= invoice.amountDue ? "PAID" : "PARTIAL";
  const txCode = `PAY-${Date.now().toString().slice(-6)}`;

  const updated = await prisma.tuitionInvoice.update({
    where: { id: invoiceId },
    data: {
      amountPaid: newPaid,
      status,
      paidAt: new Date(),
      paymentMethod,
      transactionCode: txCode,
    },
    include: { semester: true },
  });

  await prisma.auditLog.create({
    data: {
      actorId: auth.user.id,
      action: "TUITION_PAYMENT",
      target: invoice.student.code,
      details: `Thanh toán ${actualPay.toLocaleString("vi-VN")}đ học kỳ ${invoice.semester.code} (${txCode})`,
    },
  });

  return NextResponse.json({ invoice: updated });
}
