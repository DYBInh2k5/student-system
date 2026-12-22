"use client";

import { useEffect, useState } from "react";
import { DAY_LABELS, PERIOD_TIMES } from "@/lib/grades";
import { Clock, MapPin, User } from "lucide-react";

export default function SchedulePage() {
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Thời khóa biểu học kỳ hiện tại</h1>
        <p className="text-sm text-slate-500">Sắp xếp theo thứ trong tuần và tiết học</p>
      </div>

      {loading ? (
        <div className="p-8 text-center text-slate-500">Đang tải thời khóa biểu...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {days.map((day) => {
            const items = enrollments
              .filter((e) => e.section.dayOfWeek === day)
              .sort((a, b) => a.section.startPeriod - b.section.startPeriod);
            return (
              <div
                key={day}
                className="bg-white rounded-xl border border-slate-200 flex flex-col overflow-hidden"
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
                        className="p-3 rounded-lg bg-blue-50/70 border border-blue-100 space-y-1.5"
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
