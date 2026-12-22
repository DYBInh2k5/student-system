"use client";

import { useEffect, useState } from "react";
import { Printer, Award, CheckCircle, XCircle } from "lucide-react";

export default function GradesPage() {
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/grades")
      .then((r) => r.json())
      .then((d) => {
        setEnrollments(d.enrollments || []);
        setSummary(d.summary);
      })
      .finally(() => setLoading(false));
  }, []);

  // Group by semester
  const bySemester: Record<string, { name: string; items: any[] }> = {};
  for (const e of enrollments) {
    const semId = e.section.semester.id;
    if (!bySemester[semId]) {
      bySemester[semId] = { name: e.section.semester.name, items: [] };
    }
    bySemester[semId].items.push(e);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Bảng điểm &amp; Kết quả học tập</h1>
          <p className="text-sm text-slate-500">
            Theo dõi điểm quá trình, giữa kỳ, cuối kỳ, điểm hệ 4 và xếp loại tích lũy
          </p>
        </div>
        <div className="no-print flex items-center gap-2">
          <a
            href="/api/export?type=grades"
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg"
          >
            Xuất CSV
          </a>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg"
          >
            <Printer className="w-4 h-4" /> In bảng điểm
          </button>
        </div>
      </div>

      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-xs text-slate-500">CPA Tích lũy (Hệ 4)</div>
            <div className="text-2xl font-bold text-blue-600 mt-1">
              {summary.cpa4.toFixed(2)}
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-xs text-slate-500">CPA Tích lũy (Hệ 10)</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">
              {summary.cpa10.toFixed(2)}
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-xs text-slate-500">Tín chỉ tích lũy</div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">
              {summary.earnedCredits} TC
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-xs text-slate-500">Xếp loại học lực</div>
            <div className="text-xl font-bold text-purple-700 mt-1 flex items-center gap-1.5">
              <Award className="w-5 h-5" /> {summary.standing}
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="p-8 text-center text-slate-500">Đang tải bảng điểm...</div>
      ) : (
        Object.entries(bySemester).map(([semId, group]) => (
          <div
            key={semId}
            className="bg-white rounded-xl border border-slate-200 overflow-hidden"
          >
            <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 font-semibold text-sm text-slate-800">
              {group.name}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Mã môn</th>
                    <th className="px-4 py-3">Tên môn học</th>
                    <th className="px-4 py-3 text-center">TC</th>
                    <th className="px-4 py-3 text-center">QT (30%)</th>
                    <th className="px-4 py-3 text-center">GK (20%)</th>
                    <th className="px-4 py-3 text-center">CK (50%)</th>
                    <th className="px-4 py-3 text-center">Hệ 10</th>
                    <th className="px-4 py-3 text-center">Điểm chữ</th>
                    <th className="px-4 py-3 text-center">Hệ 4</th>
                    <th className="px-4 py-3 text-center">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {group.items.map((e) => {
                    const passed = e.scoreTotal !== null && e.scoreTotal >= 4.0;
                    return (
                      <tr key={e.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-mono text-xs">{e.section.course.code}</td>
                        <td className="px-4 py-3 font-medium text-slate-900">
                          {e.section.course.name}
                        </td>
                        <td className="px-4 py-3 text-center">{e.section.course.credits}</td>
                        <td className="px-4 py-3 text-center">{e.scoreProcess ?? "-"}</td>
                        <td className="px-4 py-3 text-center">{e.scoreMidterm ?? "-"}</td>
                        <td className="px-4 py-3 text-center">{e.scoreFinal ?? "-"}</td>
                        <td className="px-4 py-3 text-center font-bold text-slate-900">
                          {e.scoreTotal ?? "-"}
                        </td>
                        <td className="px-4 py-3 text-center font-bold text-blue-700">
                          {e.gradeLetter ?? "-"}
                        </td>
                        <td className="px-4 py-3 text-center">{e.gradePoint ?? "-"}</td>
                        <td className="px-4 py-3 text-center">
                          {e.scoreTotal === null ? (
                            <span className="text-xs text-slate-400">Đang học</span>
                          ) : passed ? (
                            <span className="inline-flex items-center gap-1 text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-medium">
                              <CheckCircle className="w-3.5 h-3.5" /> Đạt
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs text-red-700 bg-red-50 px-2 py-0.5 rounded-full font-medium">
                              <XCircle className="w-3.5 h-3.5" /> Học lại
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
