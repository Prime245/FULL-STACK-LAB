// CampusFlow - Lab 5, Task 1: Admission Decision and Data Sanitization Engine
// Pure Node.js | No DOM | No external packages | No closures as a technique

import { fileURLToPath } from 'node:url';

const ALLOWED_PROGRAMS = ['BSCS', 'BSSE', 'BSAI', 'BSDS'];

function parseStrictNumber(rawValue) {
  if (typeof rawValue === 'number') {
    return Number.isFinite(rawValue) ? rawValue : NaN;
  }
  if (typeof rawValue === 'string') {
    const trimmed = rawValue.trim();
    if (trimmed === '') return NaN;
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : NaN;
  }
  return NaN;
}

function isValidMark(mark) {
  return Number.isFinite(mark) && mark >= 0 && mark <= 100;
}

function isValidAge(age) {
  return Number.isFinite(age) && age >= 17 && age <= 30;
}

export function sanitizeAndDecideApplicant(rawForm) {
  const errors = [];

  const id = typeof rawForm?.id === 'string' ? rawForm.id.trim() : '';
  const name = typeof rawForm?.name === 'string' ? rawForm.name.trim() : '';
  const program =
    typeof rawForm?.program === 'string'
      ? rawForm.program.trim().toUpperCase()
      : '';

  const age = parseStrictNumber(rawForm?.age);
  const matric = parseStrictNumber(rawForm?.matric);
  const intermediate = parseStrictNumber(rawForm?.intermediate);
  const entryTest = parseStrictNumber(rawForm?.entryTest);

  if (!id) errors.push('Missing applicant ID');
  if (!name) errors.push('Missing applicant name');
  if (!isValidAge(age)) errors.push(`Invalid age (${rawForm?.age}); expected 17-30`);
  if (!ALLOWED_PROGRAMS.includes(program)) {
    errors.push(`Invalid program (${rawForm?.program}); allowed: ${ALLOWED_PROGRAMS.join(', ')}`);
  }
  if (!isValidMark(matric)) errors.push(`Invalid Matric marks (${rawForm?.matric})`);
  if (!isValidMark(intermediate)) errors.push(`Invalid Intermediate marks (${rawForm?.intermediate})`);
  if (!isValidMark(entryTest)) errors.push(`Invalid Entry Test marks (${rawForm?.entryTest})`);

  if (errors.length > 0) {
    return {
      id: id || 'UNKNOWN',
      name: name || 'Unknown Applicant',
      program: program || 'INVALID',
      age: Number.isFinite(age) ? age : null,
      matric: Number.isFinite(matric) ? matric : null,
      intermediate: Number.isFinite(intermediate) ? intermediate : null,
      entryTest: Number.isFinite(entryTest) ? entryTest : null,
      merit: null,
      eligible: false,
      status: 'INVALID DATA',
      errors,
    };
  }

  // Merit formula: Matric 20% + Intermediate 30% + Entry Test 50%
  const rawMerit = matric * 0.2 + intermediate * 0.3 + entryTest * 0.5;
  const merit = Number(rawMerit.toFixed(2));

  // Eligibility rule: Merit >= 70, Entry Test >= 60, and Intermediate >= 60
  const eligible = merit >= 70 && entryTest >= 60 && intermediate >= 60;

  let status = 'REJECTED';
  if (eligible) {
    // Direct seat threshold >= 80 -> SELECTED; 70..79.99 -> WAITING list
    status = merit >= 80 ? 'SELECTED' : 'WAITING';
  }

  return {
    id,
    name,
    program,
    age,
    matric,
    intermediate,
    entryTest,
    merit,
    eligible,
    status,
    errors: [],
  };
}

export function runAdmissionEngine(rawApplicants) {
  const decisions = rawApplicants.map(sanitizeAndDecideApplicant);

  let validCount = 0;
  let invalidCount = 0;
  let meritSum = 0;
  let highestMerit = -Infinity;
  let lowestMerit = Infinity;

  const applicantsPerProgram = {};
  const statusCounts = {
    SELECTED: 0,
    WAITING: 0,
    REJECTED: 0,
    'INVALID DATA': 0,
  };

  for (const record of decisions) {
    statusCounts[record.status] = (statusCounts[record.status] ?? 0) + 1;

    if (record.status === 'INVALID DATA') {
      invalidCount += 1;
      continue;
    }

    validCount += 1;
    meritSum += record.merit;
    if (record.merit > highestMerit) highestMerit = record.merit;
    if (record.merit < lowestMerit) lowestMerit = record.merit;

    applicantsPerProgram[record.program] =
      (applicantsPerProgram[record.program] ?? 0) + 1;
  }

  const summary = {
    totalApplicants: decisions.length,
    validCount,
    invalidCount,
    highestMerit: validCount > 0 ? highestMerit : 0,
    lowestMerit: validCount > 0 ? lowestMerit : 0,
    averageMerit: validCount > 0 ? Number((meritSum / validCount).toFixed(2)) : 0,
    statusCounts,
    applicantsPerProgram,
  };

  return { decisions, summary };
}

export function demoTask1() {
  console.log('============================================================');
  console.log('TASK 1: CampusFlow Admission Decision & Data Sanitization');
  console.log('============================================================');

  const rawApplications = [
    { id: 'APP-101', name: 'Asad Hayat', age: '20', program: ' bscs ', matric: '91', intermediate: '86', entryTest: '88' },
    { id: 'APP-102', name: 'Sara Ahmed', age: '19', program: 'BSAI', matric: '78', intermediate: '74', entryTest: '72' },
    { id: 'APP-103', name: 'Bilal Tariq', age: '21', program: 'BSSE', matric: '95', intermediate: '90', entryTest: '55' }, // High merit (73.5) but Entry Test < 60 -> REJECTED
    { id: 'APP-104', name: 'Hina Noor', age: '18', program: 'BSDS', matric: '62', intermediate: '64', entryTest: '61' }, // Merit 62.1 < 70 -> REJECTED
    { id: 'APP-105', name: 'Zain Raza', age: '22', program: 'BSCS', matric: '85', intermediate: '82', entryTest: '84' },
    { id: 'APP-106', name: 'Usman Ali', age: '15', program: 'BSCS', matric: '80', intermediate: '80', entryTest: '80' }, // Age < 17 -> INVALID DATA
    { id: 'APP-107', name: 'Ayesha Khan', age: '20', program: 'BSAI', matric: '90', intermediate: '', entryTest: '85' }, // Empty string mark -> INVALID DATA
    { id: 'APP-108', name: 'Kamran Shah', age: '24', program: 'MBA', matric: '82', intermediate: '79', entryTest: '104' }, // Invalid program & mark > 100 -> INVALID DATA
  ];

  const { decisions, summary } = runAdmissionEngine(rawApplications);

  for (const d of decisions) {
    if (d.status === 'INVALID DATA') {
      console.log(`[${d.id}] ${d.name.padEnd(14)} -> ${d.status} | Reasons: ${d.errors.join('; ')}`);
    } else {
      console.log(
        `[${d.id}] ${d.name.padEnd(14)} | Prog: ${d.program} | Merit: ${String(d.merit).padEnd(5)} | Eligible: ${String(d.eligible).padEnd(5)} -> ${d.status}`
      );
    }
  }

  console.log('\n--- Admission Summary ---');
  console.log(summary);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  demoTask1();
}
