// CampusFlow - Lab 5, Task 5: Grade Calculation Utilities (gradeUtils.js)

export function marksToLetterGrade(marks) {
  if (marks >= 85) return 'A';
  if (marks >= 80) return 'A-';
  if (marks >= 75) return 'B+';
  if (marks >= 70) return 'B';
  if (marks >= 65) return 'C+';
  if (marks >= 60) return 'C';
  if (marks >= 50) return 'D';
  return 'F';
}

export function marksToGradePoints(marks) {
  if (marks >= 85) return 4.0;
  if (marks >= 80) return 3.67;
  if (marks >= 75) return 3.33;
  if (marks >= 70) return 3.0;
  if (marks >= 65) return 2.33;
  if (marks >= 60) return 2.0;
  if (marks >= 50) return 1.0;
  return 0.0;
}

export function computeWeightedGPA(gradedCourses) {
  let weightedPoints = 0;
  let totalCredits = 0;

  for (const course of gradedCourses) {
    weightedPoints += course.gradePoints * course.creditHours;
    totalCredits += course.creditHours;
  }

  if (totalCredits === 0) return 0;
  return Number((weightedPoints / totalCredits).toFixed(2));
}
