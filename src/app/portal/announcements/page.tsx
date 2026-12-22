"use client";

import { useEffect, useState } from "react";
import { Bell, Pin, Plus, Trash2 } from "lucide-react";

export default function AnnouncementsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [role, setRole] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    content: "",
    category: "GENERAL",
    targetRole: "ALL",
    isPinned: false,
  });

  async function load() {
    const [meRes, annRes] = await Promise.all([
      fetch("/api/auth/me"),
      fetch("/api/announcements"),
    ]);
    const me = await meRes.json();
    const ann = await annRes.json();
    setRole(me.user?.role || "");
    setItems(ann.announcements || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/announcements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShowForm(false);
      setForm({ title: "", content: "", category: "GENERAL", targetRole: "ALL", isPinned: false });
      await load();
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/announcements?id=${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Bell className="w-5 h-5 text-blue-600" />
            Thông báo học vụ
          </h1>
          <p className="text-sm text-slate-500">Tin tức từ Phòng Đào tạo và Giảng viên</p>
        </div>
        {(role === "ADMIN" || role === "LECTURER") && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg"
          >
            <Plus className="w-4 h-4" /> Đăng thông báo
          </button>
        )}
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white p-5 rounded-xl border border-slate-200 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">Tiêu đề</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Phân loại</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              >
                <option value="GENERAL">Chung</option>
                <option value="ACADEMIC">Học vụ</option>
                <option value="EXAM">Lịch thi</option>
                <option value="TUITION">Học phí</option>
                <option value="CLASS">Lớp học</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Nội dung</label>
            <textarea
              required
              rows={3}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <select
                value={form.targetRole}
                onChange={(e) => setForm({ ...form, targetRole: e.target.value })}
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs"
              >
                <option value="ALL">Tất cả người dùng</option>
                <option value="STUDENT">Chỉ Sinh viên</option>
                <option value="LECTURER">Chỉ Giảng viên</option>
              </select>
              {role === "ADMIN" && (
                <label className="flex items-center gap-1.5 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.isPinned}
                    onChange={(e) => setForm({ ...form, isPinned: e.target.checked })}
                  />
                  Ghim lên đầu
                </label>
              )}
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
            >
              Phát hành
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {items.map((a) => (
          <div key={a.id} className="bg-white p-5 rounded-xl border border-slate-200">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-700">
                    {a.category}
                  </span>
                  {a.isPinned && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-700">
                      <Pin className="w-3 h-3" /> Ghim
                    </span>
                  )}
                  <span className="text-xs text-slate-400">
                    {new Date(a.createdAt).toLocaleDateString("vi-VN")}
                  </span>
                </div>
                <h3 className="font-semibold text-base text-slate-900">{a.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{a.content}</p>
                <div className="text-xs text-slate-400 pt-1">
                  Đăng bởi: {a.author.fullName}
                </div>
              </div>
              {role === "ADMIN" && (
                <button
                  onClick={() => handleDelete(a.id)}
                  className="p-1.5 text-red-500 hover:bg-red-50 rounded"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
