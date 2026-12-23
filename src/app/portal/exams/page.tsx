"use client";

import { useEffect, useState } from "react";
import { Calendar, Plus, Trash2 } from "lucide-react";

export default function ExamsPage() {
  const [exams, setExams] = useState<any[]>([]);
  const [sections, setSections] = useState<any[]>([]);
  const [role, setRole] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    sectionId: "",
    examDate: "2026-01-12",
    startTime: "07:30",
    durationMinutes: 90,
    room: "A101",
    examType: "Tự luận",
    note: "",
  });

  async function load() {
    setLoading(true);
    const [meRes, exRes] = await Promise.all([
      fetch("/api/auth/me"),
      fetch("/api/exams"),
    ]);
    const me = await meRes.json();
    const ex = await exRes.json();
    setRole(me.user?.role || "");
    setExams(ex.exams || []);

    if (me.user?.role === "ADMIN") {
      const secRes = await fetch("/api/sections");
      const secData = await secRes.json();
      setSections(secData.sections || []);
      if (secData.sections?.[0]) {
        setForm((f) => ({ ...f, sectionId: secData.sections[0].id }));
      }
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/exams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, durationMinutes: Number(form.durationMinutes) }),
    });
    if (res.ok) {
      setShowForm(false);
      await load();
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/exams?id=${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-amber-600" />
            Lịch thi kết thúc học phần
          </h1>
          <p className="text-sm text-slate-500">Thông tin ngày thi, giờ thi, phòng thi và hình thức thi</p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/api/exams/ics"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg"
          >
            <Calendar className="w-4 h-4 text-blue-600" /> Đồng bộ Lịch (.ics)
          </a>
          {role === "ADMIN" && (
            <button
              onClick={() => setShowForm(!showForm)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg"
            >
              <Plus className="w-4 h-4" /> Thêm lịch thi
            </button>
          )}
        </div>
      </div>

      {showForm && role === "ADMIN" && (
        <form
          onSubmit={handleCreate}
          className="bg-white p-5 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">Lớp học phần</label>
            <select
              value={form.sectionId}
              onChange={(e) => setForm({ ...form, sectionId: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            >
              {sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.sectionCode} - {s.course.name} ({s.semester.code})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Hình thức</label>
            <select
              value={form.examType}
              onChange={(e) => setForm({ ...form, examType: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            >
              <option>Tự luận</option>
              <option>Trắc nghiệm</option>
              <option>Thực hành</option>
              <option>Vấn đáp</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Ngày thi</label>
            <input
              type="date"
              value={form.examDate}
              onChange={(e) => setForm({ ...form, examDate: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Giờ thi</label>
            <input
              type="time"
              value={form.startTime}
              onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Phòng thi</label>
            <input
              type="text"
              value={form.room}
              onChange={(e) => setForm({ ...form, room: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">Ghi chú</label>
            <input
              type="text"
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
              placeholder="VD: Không sử dụng tài liệu"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
            >
              Lưu lịch thi
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Ngày thi</th>
              <th className="px-4 py-3">Giờ thi</th>
              <th className="px-4 py-3">Mã lớp</th>
              <th className="px-4 py-3">Môn thi</th>
              <th className="px-4 py-3">Phòng</th>
              <th className="px-4 py-3">Hình thức</th>
              <th className="px-4 py-3">Ghi chú</th>
              {role === "ADMIN" && <th className="px-4 py-3 text-right">Xóa</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                  Đang tải lịch thi...
                </td>
              </tr>
            ) : exams.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                  Chưa có lịch thi nào.
                </td>
              </tr>
            ) : (
              exams.map((ex) => (
                <tr key={ex.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-amber-700">{ex.examDate}</td>
                  <td className="px-4 py-3">{ex.startTime} ({ex.durationMinutes}&apos;)</td>
                  <td className="px-4 py-3 font-mono text-xs">{ex.section.sectionCode}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{ex.section.course.name}</td>
                  <td className="px-4 py-3 font-medium">{ex.room}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {ex.examType}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">{ex.note || "-"}</td>
                  {role === "ADMIN" && (
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDelete(ex.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
