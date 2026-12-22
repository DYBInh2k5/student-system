"use client";

import { useEffect, useState } from "react";
import { Users, Plus, Search, RotateCcw, Lock, Unlock } from "lucide-react";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [majors, setMajors] = useState<any[]>([]);
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [q, setQ] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    code: "",
    fullName: "",
    email: "",
    role: "STUDENT",
    majorId: "",
    cohort: "K2025",
  });

  async function load() {
    const [uRes, mRes] = await Promise.all([
      fetch(`/api/users?role=${roleFilter}&q=${encodeURIComponent(q)}`),
      fetch("/api/majors"),
    ]);
    const uData = await uRes.json();
    const mData = await mRes.json();
    setUsers(uData.users || []);
    setMajors(mData.majors || []);
    if (mData.majors?.[0] && !form.majorId) {
      setForm((f) => ({ ...f, majorId: mData.majors[0].id }));
    }
  }

  useEffect(() => {
    load();
  }, [roleFilter]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShowForm(false);
      setForm({ code: "", fullName: "", email: "", role: "STUDENT", majorId: majors[0]?.id || "", cohort: "K2025" });
      await load();
    }
  }

  async function toggleStatus(u: any) {
    await fetch("/api/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: u.id,
        status: u.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE",
      }),
    });
    await load();
  }

  async function resetPassword(id: string) {
    await fetch("/api/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, resetPassword: true }),
    });
    alert("Đã đặt lại mật khẩu về mặc định: 123456");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-600" />
            Quản lý Tài khoản (Sinh viên &amp; Giảng viên)
          </h1>
          <p className="text-sm text-slate-500">Tạo tài khoản, phân quyền, khóa/mở khóa và cấp lại mật khẩu</p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/api/export?type=users"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg"
          >
            Xuất CSV
          </a>
          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium rounded-lg"
          >
            <Plus className="w-4 h-4" /> Thêm người dùng
          </button>
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white p-5 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          <input
            required
            placeholder="Mã số (VD: SV005, GV004)"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            required
            placeholder="Họ và tên"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            required
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          >
            <option value="STUDENT">Sinh viên</option>
            <option value="LECTURER">Giảng viên</option>
            <option value="ADMIN">Phòng Đào tạo</option>
          </select>
          <select
            value={form.majorId}
            onChange={(e) => setForm({ ...form, majorId: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          >
            {majors.map((m) => (
              <option key={m.id} value={m.id}>
                {m.code} - {m.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700"
          >
            Tạo tài khoản (MK: 123456)
          </button>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && load()}
            placeholder="Tìm theo mã số, tên, email (Enter)..."
            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-sm"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm"
        >
          <option value="ALL">Tất cả vai trò</option>
          <option value="STUDENT">Sinh viên</option>
          <option value="LECTURER">Giảng viên</option>
          <option value="ADMIN">Phòng Đào tạo</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Mã số</th>
              <th className="px-4 py-3">Họ tên</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Vai trò</th>
              <th className="px-4 py-3">Ngành</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono text-xs font-semibold">{u.code}</td>
                <td className="px-4 py-3 font-medium">{u.fullName}</td>
                <td className="px-4 py-3 text-slate-500">{u.email}</td>
                <td className="px-4 py-3 text-xs font-medium">{u.role}</td>
                <td className="px-4 py-3 text-xs">{u.major?.code || "-"}</td>
                <td className="px-4 py-3">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      u.status === "ACTIVE"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {u.status === "ACTIVE" ? "Hoạt động" : "Tạm khóa"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    onClick={() => resetPassword(u.id)}
                    title="Reset mật khẩu về 123456"
                    className="p-1.5 text-slate-600 hover:bg-slate-100 rounded"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => toggleStatus(u)}
                    title={u.status === "ACTIVE" ? "Khóa tài khoản" : "Mở khóa"}
                    className="p-1.5 text-amber-600 hover:bg-amber-50 rounded"
                  >
                    {u.status === "ACTIVE" ? (
                      <Lock className="w-4 h-4" />
                    ) : (
                      <Unlock className="w-4 h-4" />
                    )}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
