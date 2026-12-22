"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Lock,
  User,
  ArrowRight,
  ShieldCheck,
  BookOpen,
  Calendar,
  CreditCard,
  Sparkles,
} from "lucide-react";

const DEMO_ACCOUNTS = [
  {
    label: "Sinh viên (SV001)",
    username: "SV001",
    role: "Nguyễn Văn An • CNTT",
    color: "bg-blue-50/80 text-blue-700 border-blue-200 hover:bg-blue-100",
  },
  {
    label: "Giảng viên (GV001)",
    username: "GV001",
    role: "TS. Trần Thị Lan Hương",
    color: "bg-emerald-50/80 text-emerald-700 border-emerald-200 hover:bg-emerald-100",
  },
  {
    label: "Phòng Đào tạo (ADMIN01)",
    username: "ADMIN01",
    role: "Quản trị hệ thống",
    color: "bg-purple-50/80 text-purple-700 border-purple-200 hover:bg-purple-100",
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
    <div className="min-h-screen grid lg:grid-cols-12 bg-slate-50">
      {/* Left Hero Panel with Campus Photography */}
      <div className="hidden lg:flex lg:col-span-7 relative flex-col justify-between text-white p-12 overflow-hidden">
        <img
          src="/images/campus-hero.jpg"
          alt="EduCore Campus"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950/90 via-blue-950/85 to-indigo-900/80" />

        <div className="relative z-10 flex items-center gap-3.5">
          <img
            src="/images/educore-logo.jpg"
            alt="EduCore Logo"
            className="w-11 h-11 rounded-xl object-cover shadow-lg ring-2 ring-white/20"
          />
          <div>
            <h1 className="text-xl font-bold tracking-tight">EduCore Portal</h1>
            <p className="text-xs text-blue-200">Hệ thống Quản lý Đào tạo Trực tuyến</p>
          </div>
        </div>

        <div className="relative z-10 space-y-8 max-w-xl my-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-xs font-medium text-blue-100">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Nền tảng Học vụ Số Thế hệ Mới • Học kỳ 2025 - 2026
          </div>

          <h2 className="text-4xl xl:text-5xl font-bold leading-tight tracking-tight">
            Cổng thông tin học vụ thống nhất &amp; thông minh
          </h2>
          <p className="text-blue-100/90 text-base leading-relaxed">
            Kết nối liền mạch giữa Sinh viên, Giảng viên và Phòng Đào tạo — từ đăng ký tín chỉ kiểm tra trùng lịch, thời khóa biểu, điểm danh, GPA hệ 4/10 đến học phí trực tuyến.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 hover:bg-white/15 transition">
              <BookOpen className="w-5 h-5 text-blue-300 mb-2" />
              <div className="font-semibold text-sm">Đăng ký tín chỉ</div>
              <div className="text-xs text-blue-200 mt-0.5">Kiểm tra sĩ số &amp; trùng lịch tự động</div>
            </div>
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 hover:bg-white/15 transition">
              <Calendar className="w-5 h-5 text-emerald-300 mb-2" />
              <div className="font-semibold text-sm">Thời khóa biểu &amp; Thi</div>
              <div className="text-xs text-blue-200 mt-0.5">Hiển thị dạng lưới trực quan</div>
            </div>
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 hover:bg-white/15 transition">
              <ShieldCheck className="w-5 h-5 text-amber-300 mb-2" />
              <div className="font-semibold text-sm">Bảng điểm &amp; GPA</div>
              <div className="text-xs text-blue-200 mt-0.5">Xuất CSV &amp; in bảng điểm chuẩn</div>
            </div>
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 hover:bg-white/15 transition">
              <CreditCard className="w-5 h-5 text-rose-300 mb-2" />
              <div className="font-semibold text-sm">Học phí trực tuyến</div>
              <div className="text-xs text-blue-200 mt-0.5">Đồng bộ công nợ theo tín chỉ</div>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-blue-200/80">
          © 2026 EduCore Academic System • Powered by Next.js, Prisma &amp; Neon PostgreSQL
        </p>
      </div>

      {/* Right Login Form */}
      <div className="lg:col-span-5 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-lg shadow-slate-200/60 border border-slate-200/80 p-8">
          <div className="lg:hidden flex items-center gap-3 mb-6">
            <img
              src="/images/educore-logo.jpg"
              alt="EduCore Logo"
              className="w-10 h-10 rounded-xl object-cover border border-slate-200"
            />
            <div>
              <span className="font-bold text-lg text-slate-900 block leading-none">EduCore Portal</span>
              <span className="text-xs text-slate-500">Cổng thông tin đào tạo</span>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Đăng nhập hệ thống</h2>
          <p className="text-sm text-slate-500 mt-1">
            Sử dụng Mã sinh viên, Mã giảng viên hoặc Email trường cấp
          </p>

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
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
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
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
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60 text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-2 shadow-sm transition"
            >
              {loading ? "Đang xác thực..." : "Đăng nhập"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Accounts */}
          <div className="mt-7 pt-6 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              Tài khoản dùng thử nhanh (MK: 123456)
            </p>
            <div className="space-y-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.username}
                  type="button"
                  onClick={() => fillDemo(acc.username)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs transition flex items-center justify-between ${acc.color}`}
                >
                  <span className="font-semibold">{acc.label}</span>
                  <span className="opacity-85">{acc.role}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
