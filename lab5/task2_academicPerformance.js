// CampusFlow - Lab 5, Task 2: Academic Performance Intelligence Engine
// Pure Node.js | No DOM | No external packages | No closures as a technique

import { fileURLToPath } from 'node:url';

export function evaluateGrade(marks) {
  if (marks >= 85) return { grade: 'A', gradePoints: 4.0, status: 'PASS' };
  if (marks >= 80) return { grade: 'A-', gradePoints: 3.67, status: 'PASS' };
  if (marks >= 75) return { grade: 'B+', gradePoints: 3.33, status: 'PASS' };
  if (marks >= 70) return { grade: 'B', gradePoints: 3.0, status: 'PASS' };
  if (marks >= 65) return { grade: 'C+', gradePoints: 2.33, status: 'PASS' };
  if (marks >= 60) return { grade: 'C', gradePoints: 2.0, status: 'PASS' };
  if (marks >= 50) return { grade: 'D', gradePoints: 1.0, status: 'PASS' };
  return { grade: 'F', gradePoints: 0.0, status: 'FAIL' };
}

function enrichStudentRecord(student) {
  const evaluation = evaluateGrade(student.marks);
  return {
    ...student,
    grade: evaluation.grade,
    gradePoints: evaluation.gradePoints,
    status: evaluation.status,
  };
}

function compareByMeritDescending(a, b) {
  if (b.marks !== a.marks) return b.marks - a.marks;
  return a.name.localeCompare(b.name);
}

function assignRank(student, index) {
  return {
    rank: index + 1,
    ...student,
  };
}

export function buildRankedMeritList(originalStudents) {
  const evaluated = originalStudents.map(enrichStudentRecord);
  // Copy with spread before sorting so `originalStudents` and `evaluated` are never mutated
  return [...evaluated].sort(compareByMeritDescending).map(assignRank);
}

function accumulateDepartmentStats(acc, student) {
  const dept = student.department;

  // Dynamically initialize any department, including departments appearing later in the dataset
  if (!acc[dept]) {
    acc[dept] = {
      studentCount: 0,
      totalMarks: 0,
      totalGradePoints: 0,
      passCount: 0,
      failCount: 0,
      highestMarks: -Infinity,
      lowestMarks: Infinity,
      topStudent: '',
    };
  }

  const bucket = acc[dept];
  bucket.studentCount += 1;
  bucket.totalMarks += student.marks;
  bucket.totalGradePoints += student.gradePoints;

  if (student.status === 'PASS') bucket.passCount += 1;
  else bucket.failCount += 1;

  if (student.marks > bucket.highestMarks) {
    bucket.highestMarks = student.marks;
    bucket.topStudent = student.name;
  }
  if (student.marks < bucket.lowestMarks) {
    bucket.lowestMarks = student.marks;
  }

  return acc;
}

export function computeDepartmentStatistics(evaluatedStudents) {
  const rawStats = evaluatedStudents.reduce(accumulateDepartmentStats, {});
  const formatted = {};

  for (const [dept, b] of Object.entries(rawStats)) {
    formatted[dept] = {
      studentCount: b.studentCount,
      averageMarks: Number((b.totalMarks / b.studentCount).toFixed(2)),
      averageGPA: Number((b.totalGradePoints / b.studentCount).toFixed(2)),
      highestMarks: b.highestMarks,
      lowestMarks: b.lowestMarks,
      passCount: b.passCount,
      failCount: b.failCount,
      topStudent: b.topStudent,
    };
  }

  return formatted;
}

// Pure predicate & reducer helpers (no closures)
function isFailingStudent(s) {
  return s.status === 'FAIL';
}

function isDistinctionStudent(s) {
  return s.marks >= 90;
}

function hasValidAttendance(s) {
  return s.attendance >= 75;
}

function isDeansListEligible(s) {
  return s.gradePoints >= 3.67 && s.attendance >= 80;
}

function formatDeansListEntry(s) {
  return `${s.name} (${s.department} - GPA ${s.gradePoints})`;
}

function sumMarks(sum, s) {
  return sum + s.marks;
}

export function runAcademicQueries(rankedStudents) {
  return {
    firstFailingStudent: rankedStudents.find(isFailingStudent) ?? null,
    firstFailingRankIndex: rankedStudents.findIndex(isFailingStudent),
    hasAnyDistinction90Plus: rankedStudents.some(isDistinctionStudent),
    everyStudentMeets75Attendance: rankedStudents.every(hasValidAttendance),
    deansList: rankedStudents.filter(isDeansListEligible).map(formatDeansListEntry),
    campusAverageMarks: Number(
      (rankedStudents.reduce(sumMarks, 0) / (rankedStudents.length || 1)).toFixed(2)
    ),
  };
}

export function demoTask2() {
  console.log('\n============================================================');
  console.log('TASK 2: CampusFlow Academic Performance Intelligence Engine');
  console.log('============================================================');

  const students = [
    { id: 'CF-201', name: 'Ali Raza', department: 'CS', marks: 78, attendance: 88 },
    { id: 'CF-202', name: 'Fatima Zahra', department: 'CS', marks: 93, attendance: 96 },
    { id: 'CF-203', name: 'Hamza Malik', department: 'SE', marks: 84, attendance: 85 },
    { id: 'CF-204', name: 'Omar Farooq', department: 'SE', marks: 46, attendance: 72 },
    { id: 'CF-205', name: 'Noor Fatima', department: 'AI', marks: 89, attendance: 92 },
    // Departments appearing later in the stream (DS and CYBER)
    { id: 'CF-206', name: 'Zoya Khan', department: 'DS', marks: 81, attendance: 90 },
    { id: 'CF-207', name: 'Saad Afridi', department: 'CYBER', marks: 73, attendance: 82 },
    { id: 'CF-208', name: 'Maha Tariq', department: 'CYBER', marks: 91, attendance: 94 },
  ];

  const snapshotBefore = JSON.stringify(students);
  const rankedList = buildRankedMeritList(students);
  const snapshotAfter = JSON.stringify(students);

  console.log('Original array unmutated:', snapshotBefore === snapshotAfter && rankedList !== students);
  console.log('Original first student remains:', students[0].name, '| Ranked #1 student:', rankedList[0].name);

  console.log('\n--- Ranked Merit List ---');
  for (const s of rankedList) {
    console.log(
      `#${s.rank} ${s.name.padEnd(14)} | Dept: ${s.department.padEnd(5)} | Marks: ${s.marks} | Grade: ${s.grade.padEnd(2)} (${s.gradePoints.toFixed(2)}) | ${s.status}`
    );
  }

  console.log('\n--- Per-Department Statistics (including late-appearing DS & CYBER) ---');
  console.log(computeDepartmentStatistics(rankedList));

  console.log('\n--- Academic Queries (find, findIndex, some, every, filter, map, reduce) ---');
  console.log(runAcademicQueries(rankedList));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  demoTask2();
}
