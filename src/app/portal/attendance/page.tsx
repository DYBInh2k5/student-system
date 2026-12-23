"use client";

import { useEffect, useState } from "react";
import { ClipboardCheck, QrCode, CheckCircle2, AlertCircle } from "lucide-react";

const STATUS_BADGES: Record<string, { label: string; cls: string }> = {
  PRESENT: { label: "Có mặt", cls: "bg-emerald-100 text-emerald-700" },
  LATE: { label: "Đi muộn", cls: "bg-amber-100 text-amber-700" },
  ABSENT_EXCUSED: { label: "Vắng có phép", cls: "bg-blue-100 text-blue-700" },
  ABSENT_UNEXCUSED: { label: "Vắng không phép", cls: "bg-red-100 text-red-700" },
};

export default function StudentAttendancePage() {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    setLoading(true);
    fetch("/api/attendance")
      .then((r) => r.json())
      .then((d) => setRecords(d.records || []))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCheckIn(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setSubmitting(true);
    const res = await fetch("/api/attendance/qr", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg({
        type: "ok",
        text: `Điểm danh thành công lớp ${data.courseName} (${data.sectionCode})!`,
      });
      setCode("");
      await load();
    } else {
      setMsg({ type: "err", text: data.error || "Điểm danh thất bại" });
    }
    setSubmitting(false);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <ClipboardCheck className="w-5 h-5 text-blue-600" />
          Điểm danh &amp; Chuyên cần
        </h1>
        <p className="text-sm text-slate-500">
          Nhập mã điểm danh từ giảng viên hoặc theo dõi lịch sử tham dự các buổi học
        </p>
      </div>

      {/* QR / Code Check-in Card */}
      <form
        onSubmit={handleCheckIn}
        className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-start gap-3">
          <div className="p-2.5 bg-blue-600 text-white rounded-xl">
            <QrCode className="w-5 h-5" />
          </div>
          <div>
            <div className="font-semibold text-sm text-slate-900">
              Điểm danh nhanh bằng mã lớp / QR
            </div>
            <div className="text-xs text-slate-600 mt-0.5">
              Nhập mã 6 ký tự giảng viên trình chiếu trên lớp (hiệu lực 30 phút)
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="VD: A9X2K7"
            maxLength={8}
            required
            className="w-36 px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-mono font-bold tracking-wider uppercase text-center"
          />
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg disabled:opacity-50"
          >
            {submitting ? "Đang gửi..." : "Check-in"}
          </button>
        </div>
      </form>

      {msg && (
        <div
          className={`p-3.5 rounded-xl border text-sm flex items-center gap-2 ${
            msg.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          {msg.type === "ok" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          {msg.text}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto shadow-sm">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Ngày học</th>
              <th className="px-4 py-3">Lớp học phần</th>
              <th className="px-4 py-3">Môn học</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3">Ghi chú</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  Đang tải dữ liệu...
                </td>
              </tr>
            ) : records.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  Chưa có dữ liệu điểm danh nào.
                </td>
              </tr>
            ) : (
              records.map((r) => {
                const badge = STATUS_BADGES[r.status] || STATUS_BADGES.PRESENT;
                return (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium">{r.sessionDate}</td>
                    <td className="px-4 py-3 font-mono text-xs">{r.section.sectionCode}</td>
                    <td className="px-4 py-3">{r.section.course.name}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500">{r.note || "-"}</td>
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
