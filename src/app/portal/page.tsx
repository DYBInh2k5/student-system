"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Calendar,
  CreditCard,
  Users,
  GraduationCap,
  Bell,
  ArrowRight,
  Clock,
  Activity,
  BadgeCheck,
} from "lucide-react";
import { DAY_LABELS, formatVND, PERIOD_TIMES } from "@/lib/grades";

export default function PortalDashboard() {
  const [data, setData] = useState<any>(null);
  const [me, setMe] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/dashboard").then((r) => r.json()),
      fetch("/api/auth/me").then((r) => r.json()),
    ])
      .then(([dash, meRes]) => {
        setData(dash);
        setMe(meRes.user);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Đang tải dữ liệu tổng quan...</div>;
  }

  if (!data) {
    return <div className="p-8 text-center text-red-500">Không tải được dữ liệu.</div>;
  }

  const { role, currentSemester, stats, announcements } = data;
  const gpaPercent = role === "STUDENT" ? Math.min(100, Math.round((stats.gpa4 / 4) * 100)) : 0;
  const creditGoal = 130;
  const creditPercent =
    role === "STUDENT"
      ? Math.min(100, Math.round((stats.totalCreditsEarned / creditGoal) * 100))
      : 0;

  return (
    <div className="space-y-6">
      {/* Visual Hero Banner */}
      <div className="relative rounded-2xl overflow-hidden text-white shadow-sm border border-slate-200">
        <img
          src="/images/campus-hero.jpg"
          alt="Campus"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-blue-950/80 to-indigo-900/70" />
        <div className="relative z-10 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-blue-200 uppercase tracking-wider">
              {currentSemester
                ? `${currentSemester.name} • ${currentSemester.registrationOpen ? "Đang mở đăng ký tín chỉ" : "Đã đóng đăng ký"}`
                : "Cổng thông tin đào tạo EduCore"}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold mt-1">
              Xin chào, {me?.fullName || "Người dùng"}
            </h1>
            <p className="text-sm text-blue-100/90 mt-1">
              {me?.major
                ? `${me.major.faculty} • Ngành ${me.major.name} (${me.code})`
                : `Mã tài khoản: ${me?.code || ""}`}
            </p>
          </div>
          <div className="shrink-0">
            {role === "STUDENT" && (
              <Link
                href="/portal/registration"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-blue-900 hover:bg-blue-50 text-sm font-semibold rounded-xl shadow transition"
              >
                Đăng ký học phần <ArrowRight className="w-4 h-4" />
              </Link>
            )}
            {role === "LECTURER" && (
              <Link
                href="/portal/lecturer/grades"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-emerald-900 hover:bg-emerald-50 text-sm font-semibold rounded-xl shadow transition"
              >
                Nhập điểm lớp học phần <ArrowRight className="w-4 h-4" />
              </Link>
            )}
            {role === "ADMIN" && (
              <Link
                href="/portal/admin/academics"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-purple-900 hover:bg-purple-50 text-sm font-semibold rounded-xl shadow transition"
              >
                Quản lý đào tạo <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Role Stats */}
      {role === "STUDENT" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="GPA Tích lũy (Hệ 4)"
            value={`${stats.gpa4.toFixed(2)} / 4.0`}
            sub={`Hệ 10: ${stats.gpa10.toFixed(2)} • ${stats.standing}`}
            icon={<Award className="w-5 h-5 text-blue-600" />}
            bg="bg-blue-50"
          />
          <StatCard
            title="Tín chỉ tích lũy"
            value={`${stats.totalCreditsEarned} TC`}
            sub={`Đang học kỳ này: ${stats.currentCredits} TC`}
            icon={<BookOpen className="w-5 h-5 text-emerald-600" />}
            bg="bg-emerald-50"
          />
          <StatCard
            title="Kỳ thi sắp tới"
            value={`${stats.upcomingExamCount} môn`}
            sub="Xem chi tiết phòng thi & giờ thi"
            icon={<Calendar className="w-5 h-5 text-amber-600" />}
            bg="bg-amber-50"
          />
          <StatCard
            title="Học phí còn nợ"
            value={formatVND(stats.unpaidAmount)}
            sub={stats.unpaidAmount > 0 ? "Cần thanh toán đúng hạn" : "Đã hoàn thành học phí"}
            icon={<CreditCard className="w-5 h-5 text-rose-600" />}
            bg="bg-rose-50"
          />
        </div>
      )}

      {role === "LECTURER" && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            title="Lớp đang giảng dạy"
            value={`${stats.teachingSectionsCount} lớp`}
            sub={`Tổng cộng ${stats.totalAllTimeSections} lớp các kỳ`}
            icon={<BookOpen className="w-5 h-5 text-emerald-600" />}
            bg="bg-emerald-50"
          />
          <StatCard
            title="Tổng sinh viên phụ trách"
            value={`${stats.totalStudents} SV`}
            sub="Trong học kỳ hiện tại"
            icon={<Users className="w-5 h-5 text-blue-600" />}
            bg="bg-blue-50"
          />
          <StatCard
            title="Điểm chưa chốt"
            value={`${stats.pendingGrades} SV`}
            sub="Cần nhập & khóa bảng điểm"
            icon={<Award className="w-5 h-5 text-amber-600" />}
            bg="bg-amber-50"
          />
        </div>
      )}

      {role === "ADMIN" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Tổng sinh viên"
            value={`${stats.studentCount}`}
            sub="Tài khoản sinh viên"
            icon={<GraduationCap className="w-5 h-5 text-blue-600" />}
            bg="bg-blue-50"
          />
          <StatCard
            title="Giảng viên"
            value={`${stats.lecturerCount}`}
            sub="Đang giảng dạy"
            icon={<Users className="w-5 h-5 text-emerald-600" />}
            bg="bg-emerald-50"
          />
          <StatCard
            title="Môn học / Lớp HP"
            value={`${stats.courseCount} / ${stats.activeSectionCount}`}
            sub="Lớp mở trong học kỳ hiện tại"
            icon={<BookOpen className="w-5 h-5 text-purple-600" />}
            bg="bg-purple-50"
          />
          <StatCard
            title="Tỷ lệ thu học phí"
            value={`${stats.collectionRate}%`}
            sub={`${formatVND(stats.totalPaid)} / ${formatVND(stats.totalDue)}`}
            icon={<CreditCard className="w-5 h-5 text-amber-600" />}
            bg="bg-amber-50"
          />
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 cols */}
        <div className="lg:col-span-2 space-y-6">
          {role === "STUDENT" && (
            <>
              {/* Academic Progress Visual Bars */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                <h2 className="font-semibold text-slate-900 mb-4">Tiến độ học tập &amp; GPA</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <div className="flex justify-between text-xs font-medium mb-1.5">
                      <span className="text-slate-600">Chỉ số GPA (Hệ 4.0)</span>
                      <span className="text-blue-700 font-bold">{stats.gpa4.toFixed(2)} / 4.00</span>
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-500"
                        style={{ width: `${gpaPercent}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-medium mb-1.5">
                      <span className="text-slate-600">Tiến độ tốt nghiệp ({creditGoal} TC)</span>
                      <span className="text-emerald-700 font-bold">
                        {stats.totalCreditsEarned} / {creditGoal} TC
                      </span>
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-500"
                        style={{ width: `${creditPercent}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-slate-900 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-blue-600" />
                    Lớp học phần kỳ hiện tại
                  </h2>
                  <Link href="/portal/schedule" className="text-xs text-blue-600 hover:underline font-medium">
                    Xem thời khóa biểu →
                  </Link>
                </div>
                {data.currentClasses.length === 0 ? (
                  <p className="text-sm text-slate-500">Bạn chưa đăng ký lớp nào trong học kỳ này.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {data.currentClasses.map((sec: any) => (
                      <div key={sec.id} className="py-3 flex items-center justify-between gap-4">
                        <div>
                          <div className="font-medium text-sm text-slate-900">
                            {sec.course.name} ({sec.sectionCode})
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            GV: {sec.lecturer.fullName} • {sec.course.credits} tín chỉ
                          </div>
                        </div>
                        <div className="text-right text-xs">
                          <div className="font-medium text-slate-700">
                            {DAY_LABELS[sec.dayOfWeek]}, Tiết {sec.startPeriod}-{sec.endPeriod} (
                            {PERIOD_TIMES[sec.startPeriod]})
                          </div>
                          <div className="text-slate-500">Phòng {sec.room}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-slate-900 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-amber-600" />
                    Lịch thi sắp tới
                  </h2>
                  <Link href="/portal/exams" className="text-xs text-blue-600 hover:underline font-medium">
                    Xem tất cả →
                  </Link>
                </div>
                {data.upcomingExams.length === 0 ? (
                  <p className="text-sm text-slate-500">Chưa có lịch thi nào được công bố.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {data.upcomingExams.map((ex: any) => (
                      <div key={ex.id} className="py-3 flex items-center justify-between">
                        <div>
                          <div className="font-medium text-sm text-slate-900">
                            {ex.courseName} ({ex.sectionCode})
                          </div>
                          <div className="text-xs text-slate-500">
                            Hình thức: {ex.examType} • {ex.durationMinutes} phút
                          </div>
                        </div>
                        <div className="text-right text-xs">
                          <div className="font-semibold text-amber-700">
                            {ex.examDate} lúc {ex.startTime}
                          </div>
                          <div className="text-slate-500">Phòng {ex.room}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {role === "LECTURER" && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <h2 className="font-semibold text-slate-900 mb-4">Lớp học phần đang phụ trách</h2>
              <div className="divide-y divide-slate-100">
                {data.currentSections.map((sec: any) => (
                  <div key={sec.id} className="py-3 flex items-center justify-between">
                    <div>
                      <div className="font-medium text-sm text-slate-900">
                        {sec.course.name} ({sec.sectionCode})
                      </div>
                      <div className="text-xs text-slate-500">
                        {DAY_LABELS[sec.dayOfWeek]}, Tiết {sec.startPeriod}-{sec.endPeriod} • Phòng {sec.room}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs bg-slate-100 px-2.5 py-1 rounded-full font-medium">
                        {sec._count.enrollments}/{sec.maxCapacity} SV
                      </span>
                      <Link
                        href="/portal/lecturer/grades"
                        className="text-xs text-blue-600 hover:underline font-medium"
                      >
                        Nhập điểm
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {role === "ADMIN" && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <h2 className="font-semibold text-slate-900 flex items-center gap-2 mb-4">
                <Activity className="w-4 h-4 text-purple-600" />
                Nhật ký hoạt động gần đây (Audit Log)
              </h2>
              <div className="divide-y divide-slate-100">
                {data.auditLogs.map((log: any) => (
                  <div key={log.id} className="py-2.5 flex items-start justify-between gap-4 text-xs">
                    <div>
                      <span className="font-semibold text-slate-800">{log.actor.fullName}</span>{" "}
                      <span className="text-slate-500">({log.actor.code})</span> —{" "}
                      <span className="text-slate-700">{log.details || log.action}</span>
                    </div>
                    <span className="text-slate-400 shrink-0">
                      {new Date(log.createdAt).toLocaleString("vi-VN")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right 1 col: Digital ID Card (Student) + Announcements */}
        <div className="space-y-6">
          {role === "STUDENT" && me && (
            <div className="rounded-2xl bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white p-5 shadow-md">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <img
                    src="/images/educore-logo.jpg"
                    alt="EduCore"
                    className="w-7 h-7 rounded-md object-cover"
                  />
                  <span className="text-xs font-semibold tracking-wider uppercase text-blue-200">
                    Thẻ Sinh viên Điện tử
                  </span>
                </div>
                <BadgeCheck className="w-5 h-5 text-emerald-300" />
              </div>
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center text-xl font-bold">
                  {me.fullName.charAt(0)}
                </div>
                <div>
                  <div className="font-bold text-base">{me.fullName}</div>
                  <div className="text-xs text-blue-200 font-mono">MSSV: {me.code}</div>
                  <div className="text-xs text-blue-200 mt-0.5">
                    {me.major?.name || "CNTT"} • {me.cohort || "K2023"}
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-white/15 flex items-center justify-between text-[11px] text-blue-200">
                <span>Trạng thái: Đang theo học</span>
                <span>EduCore ID</span>
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm h-fit">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-slate-900 flex items-center gap-2">
                <Bell className="w-4 h-4 text-blue-600" />
                Thông báo mới
              </h2>
              <Link href="/portal/announcements" className="text-xs text-blue-600 hover:underline font-medium">
                Xem tất cả
              </Link>
            </div>
            <div className="space-y-3">
              {announcements.map((a: any) => (
                <div key={a.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-blue-100 text-blue-700">
                      {a.category}
                    </span>
                    {a.isPinned && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-100 text-amber-700">
                        Ghim
                      </span>
                    )}
                  </div>
                  <div className="font-medium text-sm text-slate-900">{a.title}</div>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">{a.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  sub,
  icon,
  bg,
}: {
  title: string;
  value: string;
  sub: string;
  icon: React.ReactNode;
  bg: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-start justify-between shadow-sm hover:shadow transition">
      <div>
        <div className="text-xs font-medium text-slate-500">{title}</div>
        <div className="text-2xl font-bold text-slate-900 mt-1">{value}</div>
        <div className="text-xs text-slate-500 mt-1">{sub}</div>
      </div>
      <div className={`p-2.5 rounded-xl ${bg}`}>{icon}</div>
    </div>
  );
}
