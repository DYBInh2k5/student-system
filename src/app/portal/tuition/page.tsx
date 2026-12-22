"use client";

import { useEffect, useState } from "react";
import { CreditCard, CheckCircle2 } from "lucide-react";
import { formatVND } from "@/lib/grades";

export default function TuitionPage() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/tuition");
    const data = await res.json();
    setInvoices(data.invoices || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handlePay(inv: any) {
    const remaining = inv.amountDue - inv.amountPaid;
    if (remaining <= 0) return;
    setBusyId(inv.id);
    setMsg("");
    const res = await fetch("/api/tuition", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        invoiceId: inv.id,
        amount: remaining,
        paymentMethod: "VNPay QR",
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg(`Thanh toán thành công! Mã giao dịch: ${data.invoice.transactionCode}`);
      await load();
    } else {
      setMsg(data.error || "Thanh toán thất bại");
    }
    setBusyId(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-blue-600" />
            Quản lý Học phí &amp; Công nợ
          </h1>
          <p className="text-sm text-slate-500">
            Học phí được tính tự động theo số tín chỉ đã đăng ký trong từng học kỳ
          </p>
        </div>
        <a
          href="/api/export?type=tuition"
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg w-fit"
        >
          Xuất CSV
        </a>
      </div>

      {msg && (
        <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {msg}
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Học kỳ</th>
              {invoices[0]?.student && <th className="px-4 py-3">Sinh viên</th>}
              <th className="px-4 py-3 text-center">Số TC</th>
              <th className="px-4 py-3 text-right">Phải đóng</th>
              <th className="px-4 py-3 text-right">Đã đóng</th>
              <th className="px-4 py-3 text-right">Còn nợ</th>
              <th className="px-4 py-3 text-center">Trạng thái</th>
              <th className="px-4 py-3">Mã GD</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-slate-500">
                  Đang tải công nợ học phí...
                </td>
              </tr>
            ) : invoices.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-slate-500">
                  Chưa có hóa đơn học phí.
                </td>
              </tr>
            ) : (
              invoices.map((inv) => {
                const remain = Math.max(0, inv.amountDue - inv.amountPaid);
                return (
                  <tr key={inv.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium">{inv.semester.name}</td>
                    {inv.student && (
                      <td className="px-4 py-3">
                        <div className="font-medium">{inv.student.fullName}</div>
                        <div className="text-xs text-slate-500">{inv.student.code}</div>
                      </td>
                    )}
                    <td className="px-4 py-3 text-center">{inv.totalCredits}</td>
                    <td className="px-4 py-3 text-right font-medium">
                      {formatVND(inv.amountDue)}
                    </td>
                    <td className="px-4 py-3 text-right text-emerald-700">
                      {formatVND(inv.amountPaid)}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-rose-600">
                      {formatVND(remain)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                          inv.status === "PAID"
                            ? "bg-emerald-100 text-emerald-700"
                            : inv.status === "PARTIAL"
                              ? "bg-amber-100 text-amber-700"
                              : "bg-red-100 text-red-700"
                        }`}
                      >
                        {inv.status === "PAID"
                          ? "Đã hoàn tất"
                          : inv.status === "PARTIAL"
                            ? "Đóng một phần"
                            : "Chưa đóng"}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">
                      {inv.transactionCode || "-"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {remain > 0 ? (
                        <button
                          onClick={() => handlePay(inv)}
                          disabled={busyId === inv.id}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg disabled:opacity-50"
                        >
                          {inv.student ? "Xác nhận thu đủ" : "Thanh toán ngay"}
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">Hoàn tất</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
