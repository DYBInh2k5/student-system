export interface GradeResult {
  scoreTotal: number;
  gradeLetter: string;
  gradePoint: number;
  passed: boolean;
}

export function calculateGrade(
  scoreProcess: number,
  scoreMidterm: number,
  scoreFinal: number,
  weights = { process: 0.3, midterm: 0.2, final: 0.5 }
): GradeResult {
  const raw =
    scoreProcess * weights.process +
    scoreMidterm * weights.midterm +
    scoreFinal * weights.final;
  const scoreTotal = Math.round(raw * 10) / 10;

  let gradeLetter = "F";
  let gradePoint = 0.0;

  if (scoreTotal >= 8.5) {
    gradeLetter = "A";
    gradePoint = 4.0;
  } else if (scoreTotal >= 8.0) {
    gradeLetter = "B+";
    gradePoint = 3.5;
  } else if (scoreTotal >= 7.0) {
    gradeLetter = "B";
    gradePoint = 3.0;
  } else if (scoreTotal >= 6.5) {
    gradeLetter = "C+";
    gradePoint = 2.5;
  } else if (scoreTotal >= 5.5) {
    gradeLetter = "C";
    gradePoint = 2.0;
  } else if (scoreTotal >= 5.0) {
    gradeLetter = "D+";
    gradePoint = 1.5;
  } else if (scoreTotal >= 4.0) {
    gradeLetter = "D";
    gradePoint = 1.0;
  }

  return {
    scoreTotal,
    gradeLetter,
    gradePoint,
    passed: scoreTotal >= 4.0,
  };
}

export function getAcademicStanding(gpa4: number): string {
  if (gpa4 >= 3.6) return "Xuất sắc";
  if (gpa4 >= 3.2) return "Giỏi";
  if (gpa4 >= 2.5) return "Khá";
  if (gpa4 >= 2.0) return "Trung bình";
  if (gpa4 >= 1.0) return "Yếu";
  return "Kém";
}

export function formatVND(amount: number): string {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
}

export const DAY_LABELS: Record<number, string> = {
  2: "Thứ 2",
  3: "Thứ 3",
  4: "Thứ 4",
  5: "Thứ 5",
  6: "Thứ 6",
  7: "Thứ 7",
};

export const PERIOD_TIMES: Record<number, string> = {
  1: "07:00",
  2: "07:50",
  3: "08:50",
  4: "09:40",
  5: "10:30",
  6: "12:30",
  7: "13:20",
  8: "14:20",
  9: "15:10",
  10: "16:00",
  11: "17:30",
  12: "18:20",
};
