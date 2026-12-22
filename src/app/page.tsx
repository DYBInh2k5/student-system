"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  Lock,
  User,
  ArrowRight,
  ShieldCheck,
  BookOpen,
  Calendar,
  CreditCard,
} from "lucide-react";

const DEMO_ACCOUNTS = [
  {
    label: "Sinh viên (SV001)",
    username: "SV001",
    role: "Nguyễn Văn An - CNTT",
    color: "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100",
  },
  {
    label: "Giảng viên (GV001)",
    username: "GV001",
    role: "TS. Trần Thị Lan Hương",
    color: "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100",
  },
  {
    label: "Phòng Đào tạo (ADMIN01)",
    username: "ADMIN01",
    role: "Quản trị hệ thống",
    color: "bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Đăng nhập thất bại");
        return;
      }
      router.push("/portal");
      router.refresh();
    } catch {
      setError("Không thể kết nối máy chủ");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(code: string) {
    setUsername(code);
    setPassword("123456");
    setError("");
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-slate-50">
      {/* Left Hero Panel */}
      <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white p-12">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-white/10 rounded-xl backdrop-blur">
            <GraduationCap className="w-8 h-8 text-blue-200" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">EduCore Portal</h1>
            <p className="text-xs text-blue-200">Hệ thống Quản lý Đào tạo Trực tuyến</p>
          </div>
        </div>

        <div className="space-y-8 max-w-lg">
          <h2 className="text-4xl font-bold leading-tight">
            Cổng thông tin học vụ thống nhất cho Sinh viên, Giảng viên &amp; Đào tạo
          </h2>
          <p className="text-blue-100 text-base leading-relaxed">
            Quản lý toàn diện từ đăng ký học phần kiểm tra trùng lịch, thời khóa biểu, điểm danh, nhập điểm GPA hệ 4/10 đến thanh toán học phí trực tuyến.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10">
              <BookOpen className="w-5 h-5 text-blue-200 mb-2" />
              <div className="font-semibold text-sm">Đăng ký tín chỉ</div>
              <div className="text-xs text-blue-200 mt-0.5">Kiểm tra sĩ số &amp; trùng lịch tự động</div>
            </div>
            <div className="p-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10">
              <Calendar className="w-5 h-5 text-blue-200 mb-2" />
              <div className="font-semibold text-sm">Thời khóa biểu &amp; Thi</div>
              <div className="text-xs text-blue-200 mt-0.5">Đồng bộ theo học kỳ &amp; phòng học</div>
            </div>
            <div className="p-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10">
              <ShieldCheck className="w-5 h-5 text-blue-200 mb-2" />
              <div className="font-semibold text-sm">Bảng điểm &amp; GPA</div>
              <div className="text-xs text-blue-200 mt-0.5">Tính hệ 10, hệ 4 &amp; in bảng điểm</div>
            </div>
            <div className="p-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10">
              <CreditCard className="w-5 h-5 text-blue-200 mb-2" />
              <div className="font-semibold text-sm">Học phí trực tuyến</div>
              <div className="text-xs text-blue-200 mt-0.5">Tính công nợ tự động theo tín chỉ</div>
            </div>
          </div>
        </div>

        <p className="text-xs text-blue-300">
          © 2026 EduCore Academic System. Built with Next.js, Prisma &amp; TypeScript.
        </p>
      </div>

      {/* Right Login Form */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
          <div className="lg:hidden flex items-center gap-2.5 mb-6">
            <div className="p-2 bg-blue-600 rounded-lg text-white">
              <GraduationCap className="w-6 h-6" />
            </div>
            <span className="font-bold text-lg text-slate-900">EduCore Portal</span>
          </div>

          <h2 className="text-2xl font-bold text-slate-900">Đăng nhập hệ thống</h2>
          <p className="text-sm text-slate-500 mt-1">
            Sử dụng Mã sinh viên / Mã giảng viên hoặc Email trường cấp
          </p>

          {error && (
            <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Mã số hoặc Email
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="VD: SV001, GV001, ADMIN01"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Mật khẩu
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium rounded-lg text-sm flex items-center justify-center gap-2 transition"
            >
              {loading ? "Đang xác thực..." : "Đăng nhập"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Accounts */}
          <div className="mt-8 pt-6 border-t border-slate-100">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-3">
              Tài khoản dùng thử nhanh (Mật khẩu: 123456)
            </p>
            <div className="space-y-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.username}
                  type="button"
                  onClick={() => fillDemo(acc.username)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs transition flex items-center justify-between ${acc.color}`}
                >
                  <span className="font-semibold">{acc.label}</span>
                  <span className="opacity-80">{acc.role}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
