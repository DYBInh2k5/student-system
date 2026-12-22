"use client";

import { useEffect, useState } from "react";
import { BookOpen, CheckCircle2, PlusCircle, Trash2, Search, AlertCircle } from "lucide-react";
import { DAY_LABELS, PERIOD_TIMES } from "@/lib/grades";

export default function RegistrationPage() {
  const [sections, setSections] = useState<any[]>([]);
  const [myIds, setMyIds] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/sections");
    const data = await res.json();
    setSections((data.sections || []).filter((s: any) => s.semester.isCurrent));
    setMyIds(data.myEnrolledSectionIds || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleEnroll(sectionId: string) {
    setBusyId(sectionId);
    setMessage(null);
    const res = await fetch("/api/enrollments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sectionId }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage({ type: "err", text: data.error });
    } else {
      setMessage({ type: "ok", text: "Đăng ký học phần thành công! Công nợ học phí đã được cập nhật." });
      await load();
    }
    setBusyId(null);
  }

  async function handleDrop(sectionId: string) {
    setBusyId(sectionId);
    setMessage(null);
    const res = await fetch(`/api/enrollments?sectionId=${sectionId}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage({ type: "err", text: data.error });
    } else {
      setMessage({ type: "ok", text: "Đã hủy đăng ký học phần." });
      await load();
    }
    setBusyId(null);
  }

  const filtered = sections.filter(
    (s) =>
      s.sectionCode.toLowerCase().includes(query.toLowerCase()) ||
      s.course.name.toLowerCase().includes(query.toLowerCase()) ||
      s.course.code.toLowerCase().includes(query.toLowerCase())
  );

  const enrolledSections = sections.filter((s) => myIds.includes(s.id));
  const totalCredits = enrolledSections.reduce((sum, s) => sum + s.course.credits, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Đăng ký học phần</h1>
          <p className="text-sm text-slate-500">
            Hệ thống tự động kiểm tra trùng lịch học, sĩ số tối đa và cập nhật học phí
          </p>
        </div>
        <div className="px-4 py-2 bg-blue-50 border border-blue-200 rounded-lg text-sm font-medium text-blue-800">
          Đã đăng ký: {enrolledSections.length} lớp ({totalCredits} tín chỉ)
        </div>
      </div>

      {message && (
        <div
          className={`p-3.5 rounded-lg border text-sm flex items-center gap-2 ${
            message.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          {message.type === "ok" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          {message.text}
        </div>
      )}

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm theo mã môn, tên môn hoặc mã lớp..."
          className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Mã lớp HP</th>
              <th className="px-4 py-3">Môn học</th>
              <th className="px-4 py-3 text-center">TC</th>
              <th className="px-4 py-3">Giảng viên</th>
              <th className="px-4 py-3">Lịch học</th>
              <th className="px-4 py-3 text-center">Sĩ số</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  Đang tải danh sách lớp học phần...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  Không tìm thấy lớp học phần phù hợp.
                </td>
              </tr>
            ) : (
              filtered.map((sec) => {
                const isEnrolled = myIds.includes(sec.id);
                const full = sec._count.enrollments >= sec.maxCapacity;
                return (
                  <tr key={sec.id} className={isEnrolled ? "bg-blue-50/40" : "hover:bg-slate-50"}>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-800">
                      {sec.sectionCode}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900 flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-blue-500" />
                        {sec.course.name}
                      </div>
                      <div className="text-xs text-slate-500">{sec.course.code}</div>
                    </td>
                    <td className="px-4 py-3 text-center font-medium">{sec.course.credits}</td>
                    <td className="px-4 py-3 text-slate-700">{sec.lecturer.fullName}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <div className="font-medium text-slate-800">
                        {DAY_LABELS[sec.dayOfWeek]} • Tiết {sec.startPeriod}-{sec.endPeriod} (
                        {PERIOD_TIMES[sec.startPeriod]})
                      </div>
                      <div>Phòng {sec.room}</div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          full ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {sec._count.enrollments}/{sec.maxCapacity}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {isEnrolled ? (
                        <button
                          onClick={() => handleDrop(sec.id)}
                          disabled={busyId === sec.id}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-50 text-red-700 hover:bg-red-100 disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Hủy lớp
                        </button>
                      ) : (
                        <button
                          onClick={() => handleEnroll(sec.id)}
                          disabled={busyId === sec.id || full || sec.status !== "OPEN"}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40"
                        >
                          <PlusCircle className="w-3.5 h-3.5" /> Đăng ký
                        </button>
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
