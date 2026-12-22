"use client";

import { useEffect, useState } from "react";
import { ClipboardCheck } from "lucide-react";

const STATUS_BADGES: Record<string, { label: string; cls: string }> = {
  PRESENT: { label: "Có mặt", cls: "bg-emerald-100 text-emerald-700" },
  LATE: { label: "Đi muộn", cls: "bg-amber-100 text-amber-700" },
  ABSENT_EXCUSED: { label: "Vắng có phép", cls: "bg-blue-100 text-blue-700" },
  ABSENT_UNEXCUSED: { label: "Vắng không phép", cls: "bg-red-100 text-red-700" },
};

export default function StudentAttendancePage() {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/attendance")
      .then((r) => r.json())
      .then((d) => setRecords(d.records || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <ClipboardCheck className="w-5 h-5 text-blue-600" />
          Lịch sử điểm danh chuyên cần
        </h1>
        <p className="text-sm text-slate-500">Theo dõi tình trạng tham dự các buổi học</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Ngày học</th>
              <th className="px-4 py-3">Lớp học phần</th>
              <th className="px-4 py-3">Môn học</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3">Ghi chú</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  Đang tải dữ liệu...
                </td>
              </tr>
            ) : records.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  Chưa có dữ liệu điểm danh nào.
                </td>
              </tr>
            ) : (
              records.map((r) => {
                const badge = STATUS_BADGES[r.status] || STATUS_BADGES.PRESENT;
                return (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium">{r.sessionDate}</td>
                    <td className="px-4 py-3 font-mono text-xs">{r.section.sectionCode}</td>
                    <td className="px-4 py-3">{r.section.course.name}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500">{r.note || "-"}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
