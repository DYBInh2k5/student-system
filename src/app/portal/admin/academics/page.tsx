"use client";

import { useEffect, useState } from "react";
import { Settings, Plus, BookOpen } from "lucide-react";
import { DAY_LABELS } from "@/lib/grades";

export default function AdminAcademicsPage() {
  const [semesters, setSemesters] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [sections, setSections] = useState<any[]>([]);
  const [lecturers, setLecturers] = useState<any[]>([]);

  const [courseForm, setCourseForm] = useState({ code: "", name: "", credits: 3 });
  const [secForm, setSecForm] = useState({
    sectionCode: "",
    courseId: "",
    semesterId: "",
    lecturerId: "",
    dayOfWeek: 2,
    startPeriod: 1,
    endPeriod: 3,
    room: "A101",
    maxCapacity: 50,
  });

  async function load() {
    const [semRes, cRes, sRes, uRes] = await Promise.all([
      fetch("/api/semesters"),
      fetch("/api/courses"),
      fetch("/api/sections"),
      fetch("/api/users?role=LECTURER"),
    ]);
    const semData = await semRes.json();
    const cData = await cRes.json();
    const sData = await sRes.json();
    const uData = await uRes.json();

    setSemesters(semData.semesters || []);
    setCourses(cData.courses || []);
    setSections(sData.sections || []);
    setLecturers(uData.users || []);

    setSecForm((f) => ({
      ...f,
      courseId: f.courseId || cData.courses?.[0]?.id || "",
      semesterId:
        f.semesterId ||
        semData.semesters?.find((s: any) => s.isCurrent)?.id ||
        semData.semesters?.[0]?.id ||
        "",
      lecturerId: f.lecturerId || uData.users?.[0]?.id || "",
    }));
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleReg(sem: any) {
    await fetch("/api/semesters", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: sem.id, registrationOpen: !sem.registrationOpen }),
    });
    await load();
  }

  async function createCourse(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...courseForm, credits: Number(courseForm.credits) }),
    });
    if (res.ok) {
      setCourseForm({ code: "", name: "", credits: 3 });
      await load();
    }
  }

  async function createSection(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/sections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...secForm,
        dayOfWeek: Number(secForm.dayOfWeek),
        startPeriod: Number(secForm.startPeriod),
        endPeriod: Number(secForm.endPeriod),
        maxCapacity: Number(secForm.maxCapacity),
      }),
    });
    if (res.ok) {
      setSecForm((f) => ({ ...f, sectionCode: "" }));
      await load();
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Settings className="w-5 h-5 text-purple-600" />
          Quản lý Học kỳ, Môn học &amp; Lớp học phần
        </h1>
        <p className="text-sm text-slate-500">Cấu hình cổng đăng ký tín chỉ và mở lớp học phần mới</p>
      </div>

      {/* Semesters */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
        <h2 className="font-semibold text-slate-900">Học kỳ &amp; Cổng đăng ký</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {semesters.map((s) => (
            <div
              key={s.id}
              className="p-3.5 rounded-lg border border-slate-200 flex items-center justify-between"
            >
              <div>
                <div className="font-semibold text-sm">{s.name}</div>
                <div className="text-xs text-slate-500">
                  {s.startDate} → {s.endDate} {s.isCurrent && "• Học kỳ hiện tại"}
                </div>
              </div>
              <button
                onClick={() => toggleReg(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                  s.registrationOpen
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {s.registrationOpen ? "Đang mở ĐKHP" : "Đã đóng ĐKHP"}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Create Course & Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={createCourse}
          className="bg-white p-5 rounded-xl border border-slate-200 space-y-3"
        >
          <h2 className="font-semibold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-blue-600" /> Thêm môn học mới
          </h2>
          <div className="grid grid-cols-3 gap-3">
            <input
              required
              placeholder="Mã môn (VD: IT401)"
              value={courseForm.code}
              onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <input
              required
              placeholder="Tên môn học"
              value={courseForm.name}
              onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })}
              className="col-span-2 px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div className="flex items-center gap-3">
            <input
              type="number"
              min="1"
              max="10"
              value={courseForm.credits}
              onChange={(e) => setCourseForm({ ...courseForm, credits: Number(e.target.value) })}
              className="w-28 px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <span className="text-xs text-slate-500">Số tín chỉ</span>
            <button
              type="submit"
              className="ml-auto inline-flex items-center gap-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
            >
              <Plus className="w-4 h-4" /> Thêm môn
            </button>
          </div>
        </form>

        <form
          onSubmit={createSection}
          className="bg-white p-5 rounded-xl border border-slate-200 space-y-3"
        >
          <h2 className="font-semibold text-slate-900">Mở lớp học phần mới</h2>
          <div className="grid grid-cols-2 gap-3">
            <input
              required
              placeholder="Mã lớp (VD: IT401-251-01)"
              value={secForm.sectionCode}
              onChange={(e) => setSecForm({ ...secForm, sectionCode: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <select
              value={secForm.courseId}
              onChange={(e) => setSecForm({ ...secForm, courseId: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} - {c.name}
                </option>
              ))}
            </select>
            <select
              value={secForm.lecturerId}
              onChange={(e) => setSecForm({ ...secForm, lecturerId: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            >
              {lecturers.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.fullName}
                </option>
              ))}
            </select>
            <input
              required
              placeholder="Phòng (VD: A201)"
              value={secForm.room}
              onChange={(e) => setSecForm({ ...secForm, room: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <select
              value={secForm.dayOfWeek}
              onChange={(e) => setSecForm({ ...secForm, dayOfWeek: Number(e.target.value) })}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            >
              {[2, 3, 4, 5, 6, 7].map((d) => (
                <option key={d} value={d}>
                  {DAY_LABELS[d]}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <input
                type="number"
                min="1"
                max="12"
                value={secForm.startPeriod}
                onChange={(e) => setSecForm({ ...secForm, startPeriod: Number(e.target.value) })}
                className="w-1/2 px-2 py-2 border border-slate-300 rounded-lg text-sm"
                title="Tiết bắt đầu"
              />
              <input
                type="number"
                min="1"
                max="12"
                value={secForm.endPeriod}
                onChange={(e) => setSecForm({ ...secForm, endPeriod: Number(e.target.value) })}
                className="w-1/2 px-2 py-2 border border-slate-300 rounded-lg text-sm"
                title="Tiết kết thúc"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700"
          >
            Mở lớp học phần
          </button>
        </form>
      </div>

      {/* Sections list */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Mã lớp</th>
              <th className="px-4 py-3">Môn học</th>
              <th className="px-4 py-3">Học kỳ</th>
              <th className="px-4 py-3">Giảng viên</th>
              <th className="px-4 py-3">Lịch &amp; Phòng</th>
              <th className="px-4 py-3 text-center">Sĩ số</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sections.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono text-xs font-semibold">{s.sectionCode}</td>
                <td className="px-4 py-3 font-medium">{s.course.name}</td>
                <td className="px-4 py-3 text-xs">{s.semester.code}</td>
                <td className="px-4 py-3">{s.lecturer.fullName}</td>
                <td className="px-4 py-3 text-xs">
                  {DAY_LABELS[s.dayOfWeek]} (Tiết {s.startPeriod}-{s.endPeriod}) • {s.room}
                </td>
                <td className="px-4 py-3 text-center">
                  {s._count.enrollments}/{s.maxCapacity}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
