"use client";

import { useEffect, useState } from "react";
import { ClipboardCheck, Save, CheckCircle2, QrCode } from "lucide-react";

export default function LecturerAttendancePage() {
  const [sections, setSections] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [sessionDate, setSessionDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [rows, setRows] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [qrInfo, setQrInfo] = useState<{ code: string; qrDataUrl: string; expiresAt: string } | null>(null);

  useEffect(() => {
    fetch("/api/sections?mine=true")
      .then((r) => r.json())
      .then((d) => {
        const list = d.sections || [];
        setSections(list);
        if (list[0]) setSelectedId(list[0].id);
      });
  }, []);

  async function loadSession(secId: string, date: string) {
    if (!secId) return;
    const res = await fetch(
      `/api/attendance?sectionId=${secId}&sessionDate=${date}`
    );
    const data = await res.json();
    const recordMap = new Map(
      (data.records || []).map((r: any) => [r.studentId, r])
    );
    const merged = (data.enrollments || []).map((e: any) => {
      const rec: any = recordMap.get(e.student.id);
      return {
        studentId: e.student.id,
        code: e.student.code,
        fullName: e.student.fullName,
        status: rec?.status || "PRESENT",
        note: rec?.note || "",
      };
    });
    setRows(merged);
  }

  useEffect(() => {
    if (selectedId) loadSession(selectedId, sessionDate);
  }, [selectedId, sessionDate]);

  async function generateQR() {
    if (!selectedId) return;
    const res = await fetch("/api/attendance/qr", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sectionId: selectedId, sessionDate }),
    });
    const data = await res.json();
    if (res.ok) {
      setQrInfo({
        code: data.session.code,
        qrDataUrl: data.qrDataUrl,
        expiresAt: data.session.expiresAt,
      });
    }
  }

  async function handleSave() {
    setMsg("");
    const res = await fetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sectionId: selectedId,
        sessionDate,
        items: rows.map((r) => ({
          studentId: r.studentId,
          status: r.status,
          note: r.note,
        })),
      }),
    });
    if (res.ok) {
      setMsg(`Đã lưu điểm danh ngày ${sessionDate} cho ${rows.length} sinh viên!`);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-emerald-600" />
            Điểm danh lớp học phần
          </h1>
          <p className="text-sm text-slate-500">Chọn lớp và ngày học để ghi nhận chuyên cần</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
          >
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.sectionCode} - {s.course.name}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={sessionDate}
            onChange={(e) => setSessionDate(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
          />
          <button
            type="button"
            onClick={generateQR}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg"
          >
            <QrCode className="w-4 h-4" /> Tạo mã QR điểm danh
          </button>
        </div>
      </div>

      {qrInfo && (
        <div className="bg-white p-5 rounded-2xl border border-blue-200 flex flex-col sm:flex-row items-center gap-6 shadow-sm">
          <img
            src={qrInfo.qrDataUrl}
            alt="QR Check-in"
            className="w-36 h-36 rounded-xl border border-slate-200"
          />
          <div className="space-y-1.5 text-center sm:text-left">
            <div className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Mã điểm danh trực tiếp (Hiệu lực 30 phút)
            </div>
            <div className="text-3xl font-mono font-bold tracking-widest text-slate-900">
              {qrInfo.code}
            </div>
            <p className="text-xs text-slate-500">
              Sinh viên đăng nhập mục <strong>Điểm danh</strong> và nhập mã này để tự xác nhận có mặt ngày {sessionDate}.
            </p>
          </div>
        </div>
      )}

      {msg && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {msg}
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">MSSV</th>
              <th className="px-4 py-3">Họ tên</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3">Ghi chú</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r, idx) => (
              <tr key={r.studentId}>
                <td className="px-4 py-3 font-mono text-xs font-semibold">{r.code}</td>
                <td className="px-4 py-3 font-medium">{r.fullName}</td>
                <td className="px-4 py-3">
                  <select
                    value={r.status}
                    onChange={(e) => {
                      const next = [...rows];
                      next[idx].status = e.target.value;
                      setRows(next);
                    }}
                    className="px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-medium"
                  >
                    <option value="PRESENT">Có mặt</option>
                    <option value="LATE">Đi muộn</option>
                    <option value="ABSENT_EXCUSED">Vắng có phép</option>
                    <option value="ABSENT_UNEXCUSED">Vắng không phép</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <input
                    value={r.note}
                    onChange={(e) => {
                      const next = [...rows];
                      next[idx].note = e.target.value;
                      setRows(next);
                    }}
                    placeholder="Ghi chú..."
                    className="w-full max-w-xs px-2.5 py-1 border border-slate-300 rounded text-xs"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg"
        >
          <Save className="w-4 h-4" /> Lưu bảng điểm danh
        </button>
      </div>
    </div>
  );
}
