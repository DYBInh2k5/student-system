"use client";

import { useEffect, useState } from "react";
import { FileSpreadsheet, Lock, Save, CheckCircle2 } from "lucide-react";

export default function LecturerGradesPage() {
  const [sections, setSections] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/sections?mine=true")
      .then((r) => r.json())
      .then((d) => {
        const list = d.sections || [];
        setSections(list);
        if (list[0]) setSelectedId(list[0].id);
      });
  }, []);

  async function loadRoster(secId: string) {
    if (!secId) return;
    const res = await fetch(`/api/grades?sectionId=${secId}`);
    const data = await res.json();
    setEnrollments(data.enrollments || []);
  }

  useEffect(() => {
    if (selectedId) loadRoster(selectedId);
  }, [selectedId]);

  function updateLocalScore(id: string, field: string, value: string) {
    const num = value === "" ? null : Math.min(10, Math.max(0, Number(value)));
    setEnrollments((prev) =>
      prev.map((e) => (e.id === id ? { ...e, [field]: num } : e))
    );
  }

  async function saveRow(e: any, lock = false) {
    setMsg("");
    const res = await fetch("/api/grades", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        enrollmentId: e.id,
        scoreProcess: e.scoreProcess,
        scoreMidterm: e.scoreMidterm,
        scoreFinal: e.scoreFinal,
        isLocked: lock ? true : undefined,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg(`Đã lưu điểm cho ${e.student.fullName}${lock ? " (Đã chốt)" : ""}`);
      await loadRoster(selectedId);
    } else {
      setMsg(data.error || "Lỗi lưu điểm");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
            Quản lý Lớp &amp; Nhập điểm Sinh viên
          </h1>
          <p className="text-sm text-slate-500">
            Hệ thống tự động tính điểm tổng kết hệ 10, điểm chữ và hệ 4 khi đủ 3 cột điểm
          </p>
        </div>

        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium"
        >
          {sections.map((s) => (
            <option key={s.id} value={s.id}>
              {s.sectionCode} - {s.course.name} ({s.semester.code})
            </option>
          ))}
        </select>
      </div>

      {msg && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {msg}
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">MSSV</th>
              <th className="px-4 py-3">Họ tên</th>
              <th className="px-4 py-3 text-center">QT (30%)</th>
              <th className="px-4 py-3 text-center">GK (20%)</th>
              <th className="px-4 py-3 text-center">CK (50%)</th>
              <th className="px-4 py-3 text-center">Tổng</th>
              <th className="px-4 py-3 text-center">Chữ</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {enrollments.map((e) => (
              <tr key={e.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono text-xs font-semibold">{e.student.code}</td>
                <td className="px-4 py-3 font-medium text-slate-900">{e.student.fullName}</td>
                <td className="px-4 py-3 text-center">
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    disabled={e.isLocked}
                    value={e.scoreProcess ?? ""}
                    onChange={(ev) => updateLocalScore(e.id, "scoreProcess", ev.target.value)}
                    className="w-16 px-2 py-1 border border-slate-300 rounded text-center text-sm disabled:bg-slate-100"
                  />
                </td>
                <td className="px-4 py-3 text-center">
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    disabled={e.isLocked}
                    value={e.scoreMidterm ?? ""}
                    onChange={(ev) => updateLocalScore(e.id, "scoreMidterm", ev.target.value)}
                    className="w-16 px-2 py-1 border border-slate-300 rounded text-center text-sm disabled:bg-slate-100"
                  />
                </td>
                <td className="px-4 py-3 text-center">
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    disabled={e.isLocked}
                    value={e.scoreFinal ?? ""}
                    onChange={(ev) => updateLocalScore(e.id, "scoreFinal", ev.target.value)}
                    className="w-16 px-2 py-1 border border-slate-300 rounded text-center text-sm disabled:bg-slate-100"
                  />
                </td>
                <td className="px-4 py-3 text-center font-bold">{e.scoreTotal ?? "-"}</td>
                <td className="px-4 py-3 text-center font-bold text-blue-700">
                  {e.gradeLetter ?? "-"}
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  {e.isLocked ? (
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500 bg-slate-100 px-2.5 py-1 rounded">
                      <Lock className="w-3 h-3" /> Đã chốt
                    </span>
                  ) : (
                    <>
                      <button
                        onClick={() => saveRow(e, false)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-medium"
                      >
                        <Save className="w-3 h-3" /> Lưu
                      </button>
                      <button
                        onClick={() => saveRow(e, true)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-900 text-white rounded text-xs font-medium"
                      >
                        <Lock className="w-3 h-3" /> Chốt
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
