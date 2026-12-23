"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Calendar,
  FileSpreadsheet,
  ClipboardCheck,
  CreditCard,
  Bell,
  UserCircle,
  Users,
  Settings,
  LogOut,
  GraduationCap,
  Menu,
  X,
  Clock,
  FolderOpen,
  BarChart3,
} from "lucide-react";

export interface PortalUser {
  id: string;
  code: string;
  email: string;
  fullName: string;
  role: "STUDENT" | "LECTURER" | "ADMIN";
  major?: { code: string; name: string; faculty: string } | null;
}

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ROLE_LABELS: Record<string, { text: string; badge: string }> = {
  STUDENT: { text: "Sinh viên", badge: "bg-blue-100 text-blue-700" },
  LECTURER: { text: "Giảng viên", badge: "bg-emerald-100 text-emerald-700" },
  ADMIN: { text: "Phòng Đào tạo", badge: "bg-purple-100 text-purple-700" },
};

export default function PortalShell({
  user,
  children,
}: {
  user: PortalUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems: NavItem[] = [
    { href: "/portal", label: "Tổng quan", icon: LayoutDashboard },
  ];

  if (user.role === "STUDENT") {
    navItems.push(
      { href: "/portal/registration", label: "Đăng ký học phần", icon: BookOpen },
      { href: "/portal/schedule", label: "Thời khóa biểu", icon: Clock },
      { href: "/portal/exams", label: "Lịch thi", icon: Calendar },
      { href: "/portal/grades", label: "Bảng điểm & GPA", icon: FileSpreadsheet },
      { href: "/portal/attendance", label: "Điểm danh", icon: ClipboardCheck },
      { href: "/portal/materials", label: "Tài liệu học tập", icon: FolderOpen },
      { href: "/portal/tuition", label: "Học phí", icon: CreditCard }
    );
  } else if (user.role === "LECTURER") {
    navItems.push(
      { href: "/portal/lecturer/grades", label: "Lớp & Nhập điểm", icon: FileSpreadsheet },
      { href: "/portal/lecturer/attendance", label: "Điểm danh lớp", icon: ClipboardCheck },
      { href: "/portal/materials", label: "Tài liệu giảng dạy", icon: FolderOpen },
      { href: "/portal/analytics", label: "Thống kê phổ điểm", icon: BarChart3 },
      { href: "/portal/exams", label: "Lịch coi thi", icon: Calendar }
    );
  } else if (user.role === "ADMIN") {
    navItems.push(
      { href: "/portal/admin/users", label: "Quản lý tài khoản", icon: Users },
      { href: "/portal/admin/academics", label: "Môn học & Lớp HP", icon: Settings },
      { href: "/portal/materials", label: "Kho tài liệu", icon: FolderOpen },
      { href: "/portal/analytics", label: "Thống kê đào tạo", icon: BarChart3 },
      { href: "/portal/exams", label: "Quản lý lịch thi", icon: Calendar },
      { href: "/portal/tuition", label: "Quản lý học phí", icon: CreditCard }
    );
  }

  navItems.push(
    { href: "/portal/announcements", label: "Thông báo", icon: Bell },
    { href: "/portal/profile", label: "Hồ sơ cá nhân", icon: UserCircle }
  );

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const roleBadge = ROLE_LABELS[user.role] ?? ROLE_LABELS.STUDENT;

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-30 lg:hidden no-print"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 no-print ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100">
          <Link href="/portal" className="flex items-center gap-2.5">
            <img
              src="/images/educore-logo.jpg"
              alt="EduCore"
              className="w-9 h-9 rounded-lg object-cover border border-slate-200"
            />
            <div>
              <div className="font-bold text-sm text-slate-900 leading-tight">EduCore</div>
              <div className="text-[11px] text-slate-500">Academic Portal</div>
            </div>
          </Link>
          <button
            className="lg:hidden p-1 text-slate-500"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/portal"
                ? pathname === "/portal"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  active
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? "text-blue-600" : "text-slate-400"}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-100">
          <div className="px-3 py-2 rounded-lg bg-slate-50 mb-2">
            <div className="text-xs font-semibold text-slate-800 truncate">
              {user.fullName}
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-[11px] text-slate-500">{user.code}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${roleBadge.badge}`}>
                {roleBadge.text}
              </span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition"
          >
            <LogOut className="w-4 h-4" />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between no-print">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="hidden lg:block text-sm text-slate-500">
            {user.major ? `${user.major.faculty} • Ngành ${user.major.name}` : "Hệ thống Quản lý Đào tạo EduCore"}
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/portal/announcements"
              className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg relative"
              title="Thông báo"
            >
              <Bell className="w-5 h-5" />
            </Link>
            <Link
              href="/portal/profile"
              className="flex items-center gap-2 text-sm font-medium text-slate-700 hover:text-blue-600"
            >
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
                {user.fullName.charAt(0)}
              </div>
              <span className="hidden sm:inline">{user.fullName}</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
