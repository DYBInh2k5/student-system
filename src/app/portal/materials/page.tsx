"use client";

import { useEffect, useState } from "react";
import { FolderOpen, ExternalLink, Plus, Trash2, FileText } from "lucide-react";

const TYPE_BADGES: Record<string, string> = {
  DRIVE: "bg-blue-100 text-blue-700",
  DOCS: "bg-indigo-100 text-indigo-700",
  SLIDE: "bg-amber-100 text-amber-700",
  LINK: "bg-slate-100 text-slate-700",
};

export default function MaterialsPage() {
  const [materials, setMaterials] = useState<any[]>([]);
  const [sections, setSections] = useState<any[]>([]);
  const [role, setRole] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    sectionId: "",
    title: "",
    url: "",
    type: "DRIVE",
    description: "",
  });

  async function load() {
    const [meRes, matRes] = await Promise.all([
      fetch("/api/auth/me"),
      fetch("/api/materials"),
    ]);
    const me = await meRes.json();
    const mat = await matRes.json();
    setRole(me.user?.role || "");
    setMaterials(mat.materials || []);

    if (me.user?.role === "LECTURER" || me.user?.role === "ADMIN") {
      const secRes = await fetch(
        me.user.role === "LECTURER" ? "/api/sections?mine=true" : "/api/sections"
      );
      const secData = await secRes.json();
      setSections(secData.sections || []);
      if (secData.sections?.[0] && !form.sectionId) {
        setForm((f) => ({ ...f, sectionId: secData.sections[0].id }));
      }
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/materials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShowForm(false);
      setForm((f) => ({ ...f, title: "", url: "", description: "" }));
      await load();
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/materials?id=${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <FolderOpen className="w-5 h-5 text-blue-600" />
            Kho Tài liệu &amp; Học liệu (Google Drive / Docs)
          </h1>
          <p className="text-sm text-slate-500">
            Giáo trình, slide bài giảng và tài liệu ôn tập theo từng lớp học phần
          </p>
        </div>
        {(role === "LECTURER" || role === "ADMIN") && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg"
          >
            <Plus className="w-4 h-4" /> Chia sẻ tài liệu
          </button>
        )}
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white p-5 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <select
            value={form.sectionId}
            onChange={(e) => setForm({ ...form, sectionId: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          >
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.sectionCode} - {s.course.name}
              </option>
            ))}
          </select>
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          >
            <option value="DRIVE">Google Drive</option>
            <option value="DOCS">Google Docs</option>
            <option value="SLIDE">Slide bài giảng</option>
            <option value="LINK">Liên kết ngoài</option>
          </select>
          <input
            required
            placeholder="Tên tài liệu (VD: Slide Chương 1 - Cấu trúc dữ liệu)"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            required
            type="url"
            placeholder="URL Google Drive / Docs..."
            value={form.url}
            onChange={(e) => setForm({ ...form, url: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            placeholder="Mô tả ngắn (không bắt buộc)"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="sm:col-span-2 px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
            >
              Lưu tài liệu
            </button>
          </div>
        </form>
      )}

      {materials.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500 text-sm">
          Chưa có tài liệu học tập nào được chia sẻ cho các lớp của bạn.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {materials.map((m) => (
            <div
              key={m.id}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                      TYPE_BADGES[m.type] || TYPE_BADGES.LINK
                    }`}
                  >
                    {m.type}
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    {m.section.sectionCode}
                  </span>
                </div>
                <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                  {m.title}
                </h3>
                {m.description && (
                  <p className="text-xs text-slate-600 mt-1">{m.description}</p>
                )}
                <div className="text-xs text-slate-400 mt-2">
                  {m.section.course.name} • Đăng bởi {m.author.fullName}
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <a
                  href={m.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
                >
                  Mở tài liệu <ExternalLink className="w-3.5 h-3.5" />
                </a>
                {(role === "LECTURER" || role === "ADMIN") && (
                  <button
                    onClick={() => handleDelete(m.id)}
                    className="p-1 text-red-500 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
