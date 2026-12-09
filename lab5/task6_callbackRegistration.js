// CampusFlow - Lab 5, Task 6: Legacy Course Registration Using Callbacks
// Pure Node.js | setTimeout + error-first callbacks ONLY | NO Promises anywhere in this file

import { fileURLToPath } from 'node:url';

const STUDENTS_DB = {
  'STU-101': { id: 'STU-101', name: 'Asad Hayat', completedCourses: ['CS101', 'CS201'] },
  'STU-102': { id: 'STU-102', name: 'Bilal Tariq', completedCourses: ['CS101'] },
};

const COURSES_DB = {
  CS301: { code: 'CS301', title: 'Full-Stack Web Development', prerequisite: 'CS201', seatsAvailable: 2 },
  CS401: { code: 'CS401', title: 'Cloud Native Architecture', prerequisite: 'CS201', seatsAvailable: 0 },
};

// Step 1: Load student (error-first callback via setTimeout)
export function loadStudent(studentId, callback) {
  const student = STUDENTS_DB[studentId];
  if (!student) {
    setTimeout(callback, 30, new Error(`Student ${studentId} not found in CampusFlow`), null);
    return;
  }
  setTimeout(callback, 30, null, student);
}

// Step 2: Check course prerequisites
export function checkPrerequisites(student, courseCode, callback) {
  const course = COURSES_DB[courseCode];
  if (!course) {
    setTimeout(callback, 30, new Error(`Course ${courseCode} does not exist`), null);
    return;
  }
  if (course.prerequisite && !student.completedCourses.includes(course.prerequisite)) {
    setTimeout(
      callback,
      30,
      new Error(
        `Prerequisite check failed: ${student.name} must complete ${course.prerequisite} before ${courseCode}`
      ),
      null
    );
    return;
  }
  setTimeout(callback, 30, null, course);
}

// Step 3: Check seat availability
export function checkSeats(course, callback) {
  if (course.seatsAvailable <= 0) {
    setTimeout(
      callback,
      30,
      new Error(`Seat check failed: No seats remaining in ${course.code} (${course.title})`),
      null
    );
    return;
  }
  setTimeout(callback, 30, null, { ...course, reservedSeatNumber: course.seatsAvailable });
}

// Step 4: Register student into course
export function registerCourse(student, seatReservation, callback) {
  const receipt = {
    registrationId: `REG-${student.id}-${seatReservation.code}`,
    studentId: student.id,
    studentName: student.name,
    courseCode: seatReservation.code,
    courseTitle: seatReservation.title,
    seatNumber: seatReservation.reservedSeatNumber,
    status: 'REGISTERED',
  };
  setTimeout(callback, 30, null, receipt);
}

// Chaining all 4 asynchronous steps using nested error-first callbacks (Pyramid of Doom)
export function registerStudentWithCallbacks(studentId, courseCode, finalCallback) {
  loadStudent(studentId, function onStudentLoaded(loadErr, student) {
    if (loadErr) {
      finalCallback(loadErr, null);
      return;
    }

    checkPrerequisites(student, courseCode, function onPrereqChecked(prereqErr, course) {
      if (prereqErr) {
        finalCallback(prereqErr, null);
        return;
      }

      checkSeats(course, function onSeatsChecked(seatErr, seatReservation) {
        if (seatErr) {
          finalCallback(seatErr, null);
          return;
        }

        registerCourse(student, seatReservation, function onRegistered(regErr, receipt) {
          if (regErr) {
            finalCallback(regErr, null);
            return;
          }

          finalCallback(null, receipt);
        });
      });
    });
  });
}

export const CALLBACK_NESTING_EXPLANATION = [
  'Why Callback Nesting ("Callback Hell / Pyramid of Doom") Is Hard to Maintain:',
  '1. Deep Horizontal Indentation: Each dependent async step nests inside the previous callback, drifting rightward and hurting readability.',
  '2. Repetitive Error Boilerplate: Every single level must manually check `if (err) { return finalCallback(err); }` instead of unified `try/catch`.',
  '3. Fragile Control Flow: Adding a middle step (e.g., fee clearance), retry logic, or parallel checks requires rewiring deeply nested functions.',
  '4. Inversion of Control Risks: External callback functions could accidentally invoke a callback twice, never invoke it, or swallow exceptions.',
].join('\n');

export function demoTask6(onComplete) {
  console.log('\n============================================================');
  console.log('TASK 6: Legacy Course Registration Using Callbacks');
  console.log('============================================================');

  // Scenario 1: Successful 4-step registration
  registerStudentWithCallbacks('STU-101', 'CS301', function handleCase1(err1, receipt1) {
    if (err1) console.log('[Scenario 1 Error]:', err1.message);
    else console.log('[Scenario 1 Success]:', receipt1);

    // Scenario 2: Prerequisite missing
    registerStudentWithCallbacks('STU-102', 'CS301', function handleCase2(err2, receipt2) {
      if (err2) console.log('[Scenario 2 Expected Error]:', err2.message);
      else console.log('[Scenario 2 Success]:', receipt2);

      // Scenario 3: Course full (0 seats)
      registerStudentWithCallbacks('STU-101', 'CS401', function handleCase3(err3, receipt3) {
        if (err3) console.log('[Scenario 3 Expected Error]:', err3.message);
        else console.log('[Scenario 3 Success]:', receipt3);

        console.log('\n--- Maintainability Analysis ---');
        console.log(CALLBACK_NESTING_EXPLANATION);

        if (typeof onComplete === 'function') {
          onComplete();
        }
      });
    });
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  demoTask6();
}
