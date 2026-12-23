"use client";

import { useEffect, useState } from "react";
import { BarChart3, Award, CheckCircle2, Users } from "lucide-react";

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics")
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-center text-slate-500">Đang tải thống kê...</div>;
  if (!data || data.error)
    return <div className="p-8 text-center text-red-500">Không có quyền truy cập thống kê.</div>;

  const maxCount = Math.max(1, ...data.distribution.map((d: any) => d.count));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-blue-600" />
          Thống kê Phổ điểm &amp; Kết quả Đào tạo
        </h1>
        <p className="text-sm text-slate-500">
          Phân tích phân bố điểm chữ, tỷ lệ đạt học phần và quy mô ngành học
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <Users className="w-4 h-4 text-blue-600" /> Lượt đăng ký đã chấm điểm
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1">
            {data.gradedCount} / {data.totalEnrollments}
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Tỷ lệ đạt môn
          </div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">{data.passRate}%</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-amber-600" /> Điểm trung bình (Hệ 10)
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{data.avgScore10}</div>
        </div>
      </div>

      {/* Grade Distribution Chart */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h2 className="font-semibold text-slate-900 mb-5">Phổ điểm chữ (A → F)</h2>
        <div className="grid grid-cols-8 gap-3 items-end h-52 pt-4">
          {data.distribution.map((item: any) => {
            const pct = Math.round((item.count / maxCount) * 100);
            return (
              <div key={item.letter} className="flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-xs font-bold text-slate-700">{item.count}</span>
                <div className="w-full max-w-[44px] bg-slate-100 rounded-t-lg h-36 flex items-end overflow-hidden">
                  <div
                    className={`w-full rounded-t-lg transition-all duration-500 ${
                      item.letter === "F"
                        ? "bg-rose-500"
                        : item.letter.startsWith("A")
                          ? "bg-emerald-500"
                          : "bg-blue-600"
                    }`}
                    style={{ height: `${Math.max(item.count > 0 ? 12 : 0, pct)}%` }}
                  />
                </div>
                <span className="text-xs font-semibold text-slate-600">{item.letter}</span>
              </div>
            );
          })}
        </div>
      </div>

      {data.majors.length > 0 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h2 className="font-semibold text-slate-900 mb-4">Quy mô theo Ngành đào tạo</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {data.majors.map((m: any) => (
              <div key={m.code} className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-mono font-bold text-blue-700">{m.code}</div>
                <div className="font-semibold text-sm text-slate-900 mt-0.5">{m.name}</div>
                <div className="text-xs text-slate-500 mt-2">
                  {m.studentCount} sinh viên • {m.courseCount} môn học
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
