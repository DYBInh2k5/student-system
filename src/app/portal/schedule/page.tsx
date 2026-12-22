"use client";

import { useEffect, useState } from "react";
import { DAY_LABELS, PERIOD_TIMES } from "@/lib/grades";
import { Clock, MapPin, User, LayoutGrid, List } from "lucide-react";

const BLOCK_COLORS = [
  "bg-blue-50 border-blue-200 text-blue-950",
  "bg-emerald-50 border-emerald-200 text-emerald-950",
  "bg-purple-50 border-purple-200 text-purple-950",
  "bg-amber-50 border-amber-200 text-amber-950",
  "bg-rose-50 border-rose-200 text-rose-950",
];

export default function SchedulePage() {
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"grid" | "cards">("grid");

  useEffect(() => {
    fetch("/api/enrollments")
      .then((r) => r.json())
      .then((d) => {
        const current = (d.enrollments || []).filter(
          (e: any) => e.section.semester.isCurrent
        );
        setEnrollments(current);
      })
      .finally(() => setLoading(false));
  }, []);

  const days = [2, 3, 4, 5, 6, 7];
  const periods = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Thời khóa biểu học kỳ hiện tại</h1>
          <p className="text-sm text-slate-500">Hiển thị trực quan theo thứ trong tuần và tiết học</p>
        </div>
        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 w-fit">
          <button
            onClick={() => setView("grid")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition ${
              view === "grid" ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" /> Dạng bảng
          </button>
          <button
            onClick={() => setView("cards")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition ${
              view === "cards" ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <List className="w-3.5 h-3.5" /> Theo ngày
          </button>
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-center text-slate-500">Đang tải thời khóa biểu...</div>
      ) : view === "grid" ? (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto shadow-sm">
          <table className="w-full text-xs border-collapse min-w-[780px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="p-3 text-left w-24 border-r border-slate-200">Tiết / Giờ</th>
                {days.map((d) => (
                  <th key={d} className="p-3 text-center font-semibold border-r border-slate-200 last:border-r-0">
                    {DAY_LABELS[d]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {periods.map((p) => (
                <tr key={p} className="border-b border-slate-100 last:border-b-0">
                  <td className="p-2.5 border-r border-slate-200 bg-slate-50/50">
                    <div className="font-semibold text-slate-700">Tiết {p}</div>
                    <div className="text-[10px] text-slate-400">{PERIOD_TIMES[p]}</div>
                  </td>
                  {days.map((d) => {
                    const match = enrollments.find(
                      (e) =>
                        e.section.dayOfWeek === d &&
                        p >= e.section.startPeriod &&
                        p <= e.section.endPeriod
                    );
                    if (!match) {
                      return (
                        <td key={d} className="p-1.5 border-r border-slate-100 last:border-r-0" />
                      );
                    }
                    const isStart = p === match.section.startPeriod;
                    const colorIdx =
                      enrollments.findIndex((x) => x.id === match.id) % BLOCK_COLORS.length;
                    return (
                      <td
                        key={d}
                        className={`p-1.5 border-r border-slate-100 last:border-r-0 align-top ${
                          BLOCK_COLORS[colorIdx]
                        }`}
                      >
                        {isStart ? (
                          <div className="space-y-0.5">
                            <div className="font-bold leading-tight">{match.section.course.name}</div>
                            <div className="font-mono text-[10px] opacity-75">
                              {match.section.sectionCode}
                            </div>
                            <div className="text-[10px] font-medium">
                              Phòng {match.section.room}
                            </div>
                          </div>
                        ) : (
                          <div className="text-[10px] opacity-50">•</div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {days.map((day) => {
            const items = enrollments
              .filter((e) => e.section.dayOfWeek === day)
              .sort((a, b) => a.section.startPeriod - b.section.startPeriod);
            return (
              <div
                key={day}
                className="bg-white rounded-2xl border border-slate-200 flex flex-col overflow-hidden shadow-sm"
              >
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 font-semibold text-sm text-slate-800 flex items-center justify-between">
                  <span>{DAY_LABELS[day]}</span>
                  <span className="text-xs font-normal text-slate-500">{items.length} lớp</span>
                </div>
                <div className="p-4 space-y-3 flex-1">
                  {items.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">Không có lịch học</p>
                  ) : (
                    items.map((e) => (
                      <div
                        key={e.id}
                        className="p-3 rounded-xl bg-blue-50/70 border border-blue-100 space-y-1.5"
                      >
                        <div className="font-semibold text-sm text-blue-950">
                          {e.section.course.name}
                        </div>
                        <div className="text-xs text-blue-700 font-mono">
                          {e.section.sectionCode} ({e.section.course.credits} TC)
                        </div>
                        <div className="text-xs text-slate-600 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-blue-500" />
                          Tiết {e.section.startPeriod}-{e.section.endPeriod} (
                          {PERIOD_TIMES[e.section.startPeriod]})
                        </div>
                        <div className="text-xs text-slate-600 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-blue-500" />
                          Phòng {e.section.room}
                        </div>
                        <div className="text-xs text-slate-600 flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-blue-500" />
                          {e.section.lecturer.fullName}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
