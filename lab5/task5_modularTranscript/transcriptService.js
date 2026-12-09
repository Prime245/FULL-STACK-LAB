// CampusFlow - Lab 5, Task 5: Fault-Tolerant Transcript Service (transcriptService.js)
// Uses aliased named imports, Error, TypeError, RangeError, and try/catch/finally

import { Student as TranscriptStudent } from './Student.js';
import {
  marksToLetterGrade as toLetterGrade,
  marksToGradePoints as toGradePoints,
  computeWeightedGPA as calculateCGPA,
} from './gradeUtils.js';

function validateAndBuildTranscript(rawRecord, seenIds) {
  if (!rawRecord || typeof rawRecord !== 'object' || Array.isArray(rawRecord)) {
    throw new TypeError('Student transcript record must be a plain object');
  }

  if (typeof rawRecord.id !== 'string' || rawRecord.id.trim() === '') {
    throw new TypeError('Missing or invalid student ID (expected non-empty string)');
  }

  const normalizedId = rawRecord.id.trim().toUpperCase();
  if (seenIds.has(normalizedId)) {
    throw new Error(`Duplicate student ID detected: ${normalizedId}`);
  }

  if (typeof rawRecord.name !== 'string' || rawRecord.name.trim() === '') {
    throw new TypeError(`Student ${normalizedId} has a missing or non-string name`);
  }

  if (!Array.isArray(rawRecord.courses) || rawRecord.courses.length === 0) {
    throw new Error(`Student ${normalizedId} has no courses array to generate transcript`);
  }

  const gradedCourses = [];

  for (const course of rawRecord.courses) {
    if (!course || typeof course !== 'object') {
      throw new TypeError(`Invalid course entry for student ${normalizedId}`);
    }

    if (typeof course.code !== 'string' || course.code.trim() === '') {
      throw new TypeError(`Missing course code in transcript for student ${normalizedId}`);
    }

    if (typeof course.marks !== 'number' || !Number.isFinite(course.marks)) {
      throw new TypeError(
        `Course ${course.code} for ${normalizedId} has non-numeric marks (${course.marks})`
      );
    }

    if (course.marks < 0 || course.marks > 100) {
      throw new RangeError(
        `Course ${course.code} marks (${course.marks}) out of valid range 0-100 for ${normalizedId}`
      );
    }

    const creditHours = course.creditHours ?? 3;
    if (typeof creditHours !== 'number' || creditHours <= 0 || creditHours > 6) {
      throw new RangeError(`Invalid creditHours (${creditHours}) for course ${course.code}`);
    }

    gradedCourses.push({
      code: course.code.trim().toUpperCase(),
      title: course.title ?? 'Untitled Course',
      creditHours,
      marks: course.marks,
      letterGrade: toLetterGrade(course.marks),
      gradePoints: toGradePoints(course.marks),
    });
  }

  seenIds.add(normalizedId);

  const student = new TranscriptStudent(
    normalizedId,
    rawRecord.name.trim(),
    rawRecord.program ?? 'BSCS',
    gradedCourses
  );

  return {
    studentId: student.id,
    name: student.name,
    program: student.program,
    totalCredits: student.getTotalCredits(),
    cgpa: calculateCGPA(student.courses),
    courses: student.courses,
  };
}

export function processTranscriptPayloads(jsonPayloads) {
  const validTranscripts = [];
  const rejectedRecords = [];
  const seenIds = new Set();
  let auditedPayloads = 0;

  for (let i = 0; i < jsonPayloads.length; i += 1) {
    const rawJson = jsonPayloads[i];
    let parsed = null;

    // Step 1: Safe JSON parsing with try/catch/finally
    try {
      if (typeof rawJson !== 'string') {
        throw new TypeError('Raw JSON payload must be a string');
      }
      parsed = JSON.parse(rawJson);
    } catch (parseError) {
      rejectedRecords.push({
        payloadIndex: i,
        stage: 'JSON_PARSE',
        errorType: parseError.name,
        message: parseError.message,
      });
      continue;
    } finally {
      auditedPayloads += 1;
    }

    const records = Array.isArray(parsed) ? parsed : [parsed];

    // Step 2: Per-record validation with Error, TypeError, RangeError & try/catch/finally
    let processedInPayload = 0;
    for (const item of records) {
      try {
        const transcript = validateAndBuildTranscript(item, seenIds);
        validTranscripts.push(transcript);
      } catch (validationError) {
        rejectedRecords.push({
          payloadIndex: i,
          stage: 'VALIDATION',
          errorType: validationError.name,
          message: validationError.message,
        });
      } finally {
        processedInPayload += 1;
      }
    }
  }

  return {
    auditedPayloads,
    validCount: validTranscripts.length,
    rejectedCount: rejectedRecords.length,
    validTranscripts,
    rejectedRecords,
  };
}
