// CampusFlow - Lab 5, Task 5: Entry Point (main.js)
// Demonstrates modular transcript processing with aliased named imports and fault-tolerant JSON

import { fileURLToPath } from 'node:url';
import { processTranscriptPayloads as executeTranscriptBatch } from './transcriptService.js';

export function demoTask5() {
  console.log('\n============================================================');
  console.log('TASK 5: Modular Transcript Processing & Fault-Tolerant JSON');
  console.log('============================================================');

  const incomingJsonPayloads = [
    // 1. Valid batch with two students
    JSON.stringify([
      {
        id: 'CF-501',
        name: 'Asad Hayat',
        program: 'BSCS',
        courses: [
          { code: 'CS301', title: 'Full-Stack Web Development', creditHours: 3, marks: 91 },
          { code: 'CS302', title: 'Design & Analysis of Algorithms', creditHours: 3, marks: 84 },
        ],
      },
      {
        id: 'CF-502',
        name: 'Sara Ahmed',
        program: 'BSAI',
        courses: [
          { code: 'AI201', title: 'Machine Learning', creditHours: 4, marks: 78 },
          { code: 'CS205', title: 'Database Systems', creditHours: 3, marks: 88 },
        ],
      },
    ]),

    // 2. Malformed JSON syntax (SyntaxError)
    '{ "id": "CF-503", "name": "Broken JSON", "courses": [ ',

    // 3. Missing student ID (TypeError)
    JSON.stringify({
      id: '',
      name: 'No ID Student',
      courses: [{ code: 'CS101', marks: 75 }],
    }),

    // 4. Duplicate student ID (Error)
    JSON.stringify({
      id: 'CF-501',
      name: 'Duplicate Asad',
      courses: [{ code: 'CS101', marks: 80 }],
    }),

    // 5. Marks outside 0-100 (RangeError)
    JSON.stringify({
      id: 'CF-504',
      name: 'Bilal Tariq',
      courses: [{ code: 'CS301', marks: 112 }],
    }),

    // 6. Missing course code (TypeError)
    JSON.stringify({
      id: 'CF-505',
      name: 'Hina Noor',
      courses: [{ code: '   ', marks: 82 }],
    }),
  ];

  const report = executeTranscriptBatch(incomingJsonPayloads);

  console.log(
    `Audited Payloads: ${report.auditedPayloads} | Valid Transcripts: ${report.validCount} | Rejected: ${report.rejectedCount}`
  );

  console.log('\n--- Valid Transcripts ---');
  for (const t of report.validTranscripts) {
    console.log(
      `[${t.studentId}] ${t.name} (${t.program}) | Credits: ${t.totalCredits} | CGPA: ${t.cgpa.toFixed(2)}`
    );
  }

  console.log('\n--- Fault-Tolerant Rejection Log (SyntaxError / TypeError / RangeError / Error) ---');
  for (const err of report.rejectedRecords) {
    console.log(`[Payload #${err.payloadIndex} - ${err.stage}] ${err.errorType}: ${err.message}`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  demoTask5();
}
