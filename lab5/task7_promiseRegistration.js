// CampusFlow - Lab 5, Task 7: Promise-Based Registration Engine
// Part A: Promise chain | Part B: Promise.allSettled (email, SMS, audit log) | Part C: Promise.any (two servers)
// Pure Node.js | No DOM | No external packages | No closures as a technique

import { fileURLToPath } from 'node:url';

const STUDENTS = {
  'STU-101': {
    id: 'STU-101',
    name: 'Asad Hayat',
    email: 'asad@campusflow.edu.pk',
    phone: '+92-300-1112233',
    completed: ['CS101', 'CS201'],
  },
};

const COURSES = {
  CS301: {
    code: 'CS301',
    title: 'Full-Stack Web Development',
    prerequisite: 'CS201',
    seats: 5,
  },
};

function delayResolve(ms, value) {
  return new Promise(function resolveExecutor(resolve) {
    setTimeout(resolve, ms, value);
  });
}

function delayReject(ms, error) {
  return new Promise(function rejectExecutor(_resolve, reject) {
    setTimeout(reject, ms, error);
  });
}

// ---------------- PART A: Promise Chain ----------------

export function loadStudentPromise(studentId, courseCode) {
  const student = STUDENTS[studentId];
  if (!student) return delayReject(25, new Error(`Student ${studentId} not found`));
  return delayResolve(25, { student, courseCode });
}

export function checkPrerequisitesPromise(context) {
  const course = COURSES[context.courseCode];
  if (!course) return delayReject(25, new Error(`Course ${context.courseCode} not found`));
  if (course.prerequisite && !context.student.completed.includes(course.prerequisite)) {
    return delayReject(25, new Error(`Missing prerequisite ${course.prerequisite}`));
  }
  return delayResolve(25, { ...context, course });
}

export function checkSeatsPromise(context) {
  if (context.course.seats <= 0) {
    return delayReject(25, new Error(`No seats available for ${context.course.code}`));
  }
  return delayResolve(25, { ...context, seatAssigned: context.course.seats });
}

export function confirmRegistrationPromise(context) {
  return delayResolve(25, {
    registrationId: `PREG-${context.student.id}-${context.course.code}`,
    student: context.student,
    courseCode: context.course.code,
    courseTitle: context.course.title,
    seatAssigned: context.seatAssigned,
    confirmedAt: '2026-12-09T18:00:00Z',
  });
}

export function runPromiseRegistrationChain(studentId, courseCode) {
  return loadStudentPromise(studentId, courseCode)
    .then(checkPrerequisitesPromise)
    .then(checkSeatsPromise)
    .then(confirmRegistrationPromise);
}

// ---------------- PART B: Promise.allSettled (Email, SMS, Audit Log) ----------------

function sendEmailNotification(receipt) {
  return delayResolve(30, {
    channel: 'EMAIL',
    recipient: receipt.student.email,
    detail: `Confirmation email dispatched for ${receipt.registrationId}`,
  });
}

function sendSmsNotification(receipt, simulateGatewayFailure = true) {
  if (simulateGatewayFailure) {
    return delayReject(35, new Error(`SMS gateway timeout for ${receipt.student.phone}`));
  }
  return delayResolve(35, {
    channel: 'SMS',
    recipient: receipt.student.phone,
    detail: `SMS delivered for ${receipt.registrationId}`,
  });
}

function writeAuditLog(receipt) {
  return delayResolve(20, {
    channel: 'AUDIT_LOG',
    entryId: `AUD-${receipt.registrationId}`,
    detail: `Recorded enrollment in ${receipt.courseCode}`,
  });
}

export function dispatchPostRegistrationSideEffects(receipt) {
  return Promise.allSettled([
    sendEmailNotification(receipt),
    sendSmsNotification(receipt, true),
    writeAuditLog(receipt),
  ]);
}

// ---------------- PART C: Promise.any (Choosing Between Two Servers) ----------------

function queryRegistrationServer(serverName, latencyMs, shouldFail) {
  if (shouldFail) {
    return delayReject(latencyMs, new Error(`${serverName} unavailable (503)`));
  }
  return delayResolve(latencyMs, {
    selectedServer: serverName,
    latencyMs,
    catalogVersion: '2026-FALL-v4',
  });
}

export function selectFastestRegistrationServer(primaryFails = true) {
  const serverA = queryRegistrationServer('CampusFlow-Primary-NodeA', 25, primaryFails);
  const serverB = queryRegistrationServer('CampusFlow-Mirror-NodeB', 55, false);
  return Promise.any([serverA, serverB]);
}

export async function demoTask7() {
  console.log('\n============================================================');
  console.log('TASK 7: Promise-Based Registration Engine');
  console.log('============================================================');

  console.log('--- Part A: Flat Promise Chain ---');
  const receipt = await runPromiseRegistrationChain('STU-101', 'CS301');
  console.log('Registered via Promise chain:', {
    registrationId: receipt.registrationId,
    studentName: receipt.student.name,
    course: `${receipt.courseCode} - ${receipt.courseTitle}`,
    seatAssigned: receipt.seatAssigned,
  });

  console.log('\n--- Part B: Promise.allSettled (Email, SMS, Audit Log) ---');
  const notificationOutcomes = await dispatchPostRegistrationSideEffects(receipt);
  for (const outcome of notificationOutcomes) {
    if (outcome.status === 'fulfilled') {
      console.log(`[FULFILLED] ${outcome.value.channel}: ${outcome.value.detail}`);
    } else {
      console.log(`[REJECTED]  Notification failed gracefully: ${outcome.reason.message}`);
    }
  }

  console.log('\n--- Part C: Promise.any (Choosing Between Two Servers) ---');
  const winningServer = await selectFastestRegistrationServer(true);
  console.log('Winning healthy server selected by Promise.any:', winningServer);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  demoTask7();
}
