# Lab 5 — Hands-on Practice on Advanced JavaScript (`CampusFlow`)

A pure **Node.js** academic management system (**CampusFlow**) built with **zero DOM APIs, zero frameworks, zero external npm packages, and no closures as a technique**.

## How to Run

Run all 8 tasks sequentially:

```bash
node runAll.js
# or
npm start
```

Or run any individual task directly:

```bash
node task1_admissionEngine.js
node task2_academicPerformance.js
node task3_safeProfileUpdate.js
node task4_userHierarchy.js
node task5_modularTranscript/main.js
node task6_callbackRegistration.js
node task7_promiseRegistration.js
node task8_concurrentAggregator.js
```

## Task Breakdown

1. **Admission Decision & Data Sanitization Engine (`task1_admissionEngine.js`)**
   - Converts form string inputs to strict numbers and validates marks (`0–100`), age (`17–30`), and allowed programs (`BSCS`, `BSSE`, `BSAI`, `BSDS`).
   - Computes weighted merit (`Matric 20% + Intermediate 30% + Entry Test 50%`), enforces eligibility (`Merit >= 70`, `Entry Test >= 60`, `Intermediate >= 60`), assigns `SELECTED`, `WAITING`, `REJECTED`, or `INVALID DATA`, and produces an aggregate admission summary.
2. **Academic Performance Intelligence Engine (`task2_academicPerformance.js`)**
   - Assigns letter grades, grade points, and pass/fail status.
   - Builds a ranked merit list without mutating the original student array.
   - Dynamically computes per-department statistics (including departments appearing later in the stream) and answers queries using `find`, `findIndex`, `some`, `every`, `filter`, `map`, and `reduce`.
3. **Safe Student Profile Update Service (`task3_safeProfileUpdate.js`)**
   - Performs immutable nested updates using destructuring, rest/spread (`...`), optional chaining (`?.`), and nullish coalescing (`??`) so valid falsy values (`0`, `false`, `""`) are preserved.
   - Proves reference inequality on updated branches, structural reference equality on untouched branches, and immutability of the original profile.
4. **University User Hierarchy & Dynamic `this` (`task4_userHierarchy.js`)**
   - Implements `Person` -> `Student` and `FacultyMember` with overridden `introduce()`.
   - Demonstrates detached method failure, explicit `call()`, permanent `bind()`, and `instanceof` checks.
5. **Modular Transcript Processing & Fault-Tolerant JSON (`task5_modularTranscript/`)**
   - Split across `main.js`, `Student.js`, `gradeUtils.js`, and `transcriptService.js` using aliased named ES module imports.
   - Safely parses JSON and validates missing/duplicate IDs, marks outside `0–100`, and missing course codes using `Error`, `TypeError`, `RangeError`, and `try/catch/finally`.
6. **Legacy Course Registration Using Callbacks (`task6_callbackRegistration.js`)**
   - Chains 4 async steps (`loadStudent` -> `checkPrerequisites` -> `checkSeats` -> `registerCourse`) using `setTimeout` and error-first callbacks with no Promises, and explains why callback nesting is difficult to maintain.
7. **Promise-Based Registration Engine (`task7_promiseRegistration.js`)**
   - **Part A**: Refactors the 4-step registration pipeline into a flat Promise chain.
   - **Part B**: Dispatches Email, SMS, and Audit Log side effects via `Promise.allSettled`.
   - **Part C**: Selects the fastest healthy registration node between two servers using `Promise.any`.
8. **Concurrent API Aggregator with `async/await` (`task8_concurrentAggregator.js`)**
   - Implements `fakeFetch` (with `AbortSignal` support) and `getJSON(url, fetchImplementation)`.
   - Loads `/api/students`, `/api/courses`, and `/api/enrollments` concurrently via `Promise.all` to compute dashboard analytics, and implements `fetchWithTimeout` with `AbortController`.
