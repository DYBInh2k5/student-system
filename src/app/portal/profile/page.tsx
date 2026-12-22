"use client";

import { useEffect, useState } from "react";
import { UserCircle, KeyRound, Save, CheckCircle2 } from "lucide-react";

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) {
          setUser(d.user);
          setPhone(d.user.phone || "");
          setAddress(d.user.address || "");
          setDateOfBirth(d.user.dateOfBirth || "");
        }
      });
  }, []);

  async function saveInfo(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, address, dateOfBirth }),
    });
    if (res.ok) {
      setMsg({ type: "ok", text: "Cập nhật thông tin cá nhân thành công!" });
    } else {
      const d = await res.json();
      setMsg({ type: "err", text: d.error });
    }
  }

  async function changePass(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const d = await res.json();
    if (res.ok) {
      setMsg({ type: "ok", text: "Đổi mật khẩu thành công!" });
      setCurrentPassword("");
      setNewPassword("");
    } else {
      setMsg({ type: "err", text: d.error });
    }
  }

  if (!user) return <div className="p-8 text-center text-slate-500">Đang tải hồ sơ...</div>;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <UserCircle className="w-5 h-5 text-blue-600" />
          Hồ sơ cá nhân &amp; Bảo mật
        </h1>
        <p className="text-sm text-slate-500">Quản lý thông tin liên hệ và mật khẩu tài khoản</p>
      </div>

      {msg && (
        <div
          className={`p-3.5 rounded-lg border text-sm flex items-center gap-2 ${
            msg.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          <CheckCircle2 className="w-4 h-4" /> {msg.text}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <form
          onSubmit={saveInfo}
          className="bg-white p-6 rounded-xl border border-slate-200 space-y-4"
        >
          <h2 className="font-semibold text-slate-900">Thông tin cơ bản</h2>
          <div className="text-xs text-slate-500 space-y-1 bg-slate-50 p-3 rounded-lg">
            <div><strong className="text-slate-700">Họ tên:</strong> {user.fullName}</div>
            <div><strong className="text-slate-700">Mã số:</strong> {user.code}</div>
            <div><strong className="text-slate-700">Email:</strong> {user.email}</div>
            {user.major && <div><strong className="text-slate-700">Ngành:</strong> {user.major.name}</div>}
            {user.cohort && <div><strong className="text-slate-700">Khóa:</strong> {user.cohort}</div>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Số điện thoại</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Ngày sinh</label>
            <input
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Địa chỉ</label>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg"
          >
            <Save className="w-4 h-4" /> Lưu thông tin
          </button>
        </form>

        <form
          onSubmit={changePass}
          className="bg-white p-6 rounded-xl border border-slate-200 space-y-4 h-fit"
        >
          <h2 className="font-semibold text-slate-900 flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-amber-600" />
            Đổi mật khẩu
          </h2>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Mật khẩu hiện tại</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Mật khẩu mới (tối thiểu 6 ký tự)</label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-lg"
          >
            Cập nhật mật khẩu
          </button>
        </form>
      </div>
    </div>
  );
}
