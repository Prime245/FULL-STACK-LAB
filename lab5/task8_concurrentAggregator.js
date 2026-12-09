// CampusFlow - Lab 5, Task 8: Concurrent API Aggregator with async/await
// getJSON(url, fetchImplementation) | fakeFetch | Promise.all dashboard stats | fetchWithTimeout + AbortController
// Pure Node.js | No DOM | No external packages | No closures as a technique

import { fileURLToPath } from 'node:url';

const MOCK_ENDPOINTS = {
  '/api/students': {
    delayMs: 40,
    data: [
      { id: 'STU-101', name: 'Asad Hayat', department: 'CS', cgpa: 3.74 },
      { id: 'STU-102', name: 'Sara Ahmed', department: 'AI', cgpa: 3.82 },
      { id: 'STU-103', name: 'Hamza Malik', department: 'SE', cgpa: 3.41 },
      { id: 'STU-104', name: 'Zoya Khan', department: 'CS', cgpa: 3.65 },
    ],
  },
  '/api/courses': {
    delayMs: 55,
    data: [
      { code: 'CS301', title: 'Full-Stack Web Development', capacity: 40 },
      { code: 'AI201', title: 'Machine Learning', capacity: 35 },
      { code: 'SE305', title: 'Software Architecture', capacity: 30 },
    ],
  },
  '/api/enrollments': {
    delayMs: 45,
    data: [
      { studentId: 'STU-101', courseCode: 'CS301' },
      { studentId: 'STU-101', courseCode: 'AI201' },
      { studentId: 'STU-102', courseCode: 'AI201' },
      { studentId: 'STU-103', courseCode: 'CS301' },
      { studentId: 'STU-103', courseCode: 'SE305' },
      { studentId: 'STU-104', courseCode: 'CS301' },
    ],
  },
  '/api/slow-report': {
    delayMs: 400,
    data: { status: 'heavy-analytics-complete' },
  },
};

function createAbortError() {
  const err = new Error('The operation was aborted due to timeout');
  err.name = 'AbortError';
  return err;
}

class MockHttpResponse {
  constructor(ok, status, statusText, bodyData) {
    this.ok = ok;
    this.status = status;
    this.statusText = statusText;
    this.bodyData = bodyData;
  }

  async json() {
    return structuredClone(this.bodyData);
  }
}

class FakeFetchRequest {
  constructor(url, signal) {
    this.url = url;
    this.signal = signal;
    this.route = MOCK_ENDPOINTS[url] ?? null;
    this.timerId = null;
    this.resolve = null;
    this.reject = null;
    this.boundAbort = this.handleAbort.bind(this);
  }

  start(resolve, reject) {
    this.resolve = resolve;
    this.reject = reject;

    if (this.signal?.aborted) {
      this.reject(createAbortError());
      return;
    }

    if (this.signal) {
      this.signal.addEventListener('abort', this.boundAbort, { once: true });
    }

    const delayMs = this.route ? this.route.delayMs : 20;
    this.timerId = setTimeout(this.handleComplete.bind(this), delayMs);
  }

  handleAbort() {
    clearTimeout(this.timerId);
    this.reject(createAbortError());
  }

  handleComplete() {
    if (this.signal) {
      this.signal.removeEventListener('abort', this.boundAbort);
    }

    if (!this.route) {
      this.resolve(
        new MockHttpResponse(false, 404, 'Not Found', {
          error: `Endpoint ${this.url} not found`,
        })
      );
      return;
    }

    this.resolve(new MockHttpResponse(true, 200, 'OK', this.route.data));
  }
}

export function fakeFetch(url, options = {}) {
  const request = new FakeFetchRequest(url, options?.signal);
  return new Promise(request.start.bind(request));
}

export async function getJSON(url, fetchImplementation = fakeFetch) {
  const response = await fetchImplementation(url);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} (${response.statusText}) while fetching ${url}`);
  }
  return response.json();
}

function abortControllerCallback(controller) {
  controller.abort();
}

export async function fetchWithTimeout(url, timeoutMs, fetchImplementation = fakeFetch) {
  const controller = new AbortController();
  const timeoutId = setTimeout(abortControllerCallback, timeoutMs, controller);

  try {
    const response = await fetchImplementation(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} while fetching ${url}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function aggregateCampusDashboard(fetchImplementation = fakeFetch) {
  const startedAt = Date.now();

  // Load the three endpoints concurrently with Promise.all
  const [students, courses, enrollments] = await Promise.all([
    getJSON('/api/students', fetchImplementation),
    getJSON('/api/courses', fetchImplementation),
    getJSON('/api/enrollments', fetchImplementation),
  ]);

  const elapsedMs = Date.now() - startedAt;

  const enrollmentCountsByCourse = {};
  for (const c of courses) {
    enrollmentCountsByCourse[c.code] = 0;
  }
  for (const e of enrollments) {
    enrollmentCountsByCourse[e.courseCode] =
      (enrollmentCountsByCourse[e.courseCode] ?? 0) + 1;
  }

  let mostPopularCourse = null;
  let maxEnrolled = -1;
  let totalCapacity = 0;

  for (const c of courses) {
    totalCapacity += c.capacity;
    const count = enrollmentCountsByCourse[c.code] ?? 0;
    if (count > maxEnrolled) {
      maxEnrolled = count;
      mostPopularCourse = `${c.code} (${c.title}) - ${count} enrolled`;
    }
  }

  let cgpaSum = 0;
  for (const s of students) {
    cgpaSum += s.cgpa;
  }

  return {
    concurrentLoadTimeMs: elapsedMs,
    totalStudents: students.length,
    totalCourses: courses.length,
    totalEnrollments: enrollments.length,
    averageStudentCGPA: Number((cgpaSum / (students.length || 1)).toFixed(2)),
    averageCoursesPerStudent: Number((enrollments.length / (students.length || 1)).toFixed(2)),
    overallSeatUtilizationPercent: Number(
      ((enrollments.length / (totalCapacity || 1)) * 100).toFixed(2)
    ),
    enrollmentCountsByCourse,
    mostPopularCourse,
  };
}

export async function demoTask8() {
  console.log('\n============================================================');
  console.log('TASK 8: Concurrent API Aggregator with async/await');
  console.log('============================================================');

  const dashboard = await aggregateCampusDashboard(fakeFetch);
  console.log('--- CampusFlow Aggregated Dashboard Stats (via Promise.all) ---');
  console.log(dashboard);

  console.log('\n--- fetchWithTimeout using AbortController ---');
  const fastResult = await fetchWithTimeout('/api/courses', 200, fakeFetch);
  console.log(`Fast endpoint (/api/courses, timeout 200ms) succeeded: loaded ${fastResult.length} courses`);

  try {
    await fetchWithTimeout('/api/slow-report', 100, fakeFetch);
  } catch (err) {
    console.log(
      `Slow endpoint (/api/slow-report, timeout 100ms) aborted cleanly -> ${err.name}: ${err.message}`
    );
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  demoTask8();
}
