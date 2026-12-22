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
} from "lucide-react";
import { DAY_LABELS, formatVND, PERIOD_TIMES } from "@/lib/grades";

export default function PortalDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Đang tải dữ liệu tổng quan...</div>;
  }

  if (!data) {
    return <div className="p-8 text-center text-red-500">Không tải được dữ liệu.</div>;
  }

  const { role, currentSemester, stats, announcements } = data;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-5 rounded-xl border border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Bảng điều khiển tổng quan</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {currentSemester
              ? `Học kỳ hiện tại: ${currentSemester.name} (${currentSemester.registrationOpen ? "Đang mở đăng ký" : "Đã đóng đăng ký"})`
              : "Chưa thiết lập học kỳ hiện tại"}
          </p>
        </div>
        {role === "STUDENT" && (
          <Link
            href="/portal/registration"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition"
          >
            Đăng ký học phần <ArrowRight className="w-4 h-4" />
          </Link>
        )}
        {role === "LECTURER" && (
          <Link
            href="/portal/lecturer/grades"
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition"
          >
            Nhập điểm lớp học phần <ArrowRight className="w-4 h-4" />
          </Link>
        )}
        {role === "ADMIN" && (
          <Link
            href="/portal/admin/academics"
            className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium rounded-lg transition"
          >
            Quản lý đào tạo <ArrowRight className="w-4 h-4" />
          </Link>
        )}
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
            sub="Xem chi tiết phòng thi & SBD"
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
              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-slate-900 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-blue-600" />
                    Lớp học phần kỳ hiện tại
                  </h2>
                  <Link href="/portal/schedule" className="text-xs text-blue-600 hover:underline">
                    Xem thời khóa biểu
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

              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-slate-900 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-amber-600" />
                    Lịch thi sắp tới
                  </h2>
                  <Link href="/portal/exams" className="text-xs text-blue-600 hover:underline">
                    Xem tất cả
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
            <div className="bg-white rounded-xl border border-slate-200 p-5">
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
            <div className="bg-white rounded-xl border border-slate-200 p-5">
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

        {/* Right 1 col: Announcements */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 h-fit">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900 flex items-center gap-2">
              <Bell className="w-4 h-4 text-blue-600" />
              Thông báo mới
            </h2>
            <Link href="/portal/announcements" className="text-xs text-blue-600 hover:underline">
              Xem tất cả
            </Link>
          </div>
          <div className="space-y-3">
            {announcements.map((a: any) => (
              <div key={a.id} className="p-3 rounded-lg bg-slate-50 border border-slate-100">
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
    <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-start justify-between">
      <div>
        <div className="text-xs font-medium text-slate-500">{title}</div>
        <div className="text-2xl font-bold text-slate-900 mt-1">{value}</div>
        <div className="text-xs text-slate-500 mt-1">{sub}</div>
      </div>
      <div className={`p-2.5 rounded-lg ${bg}`}>{icon}</div>
    </div>
  );
}
