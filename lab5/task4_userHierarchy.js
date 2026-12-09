// CampusFlow - Lab 5, Task 4: University User Hierarchy and Dynamic `this`
// Pure Node.js | No DOM | No external packages | No closures as a technique

import { fileURLToPath } from 'node:url';

export class Person {
  constructor(id, name, email) {
    this.id = id;
    this.name = name;
    this.email = email;
  }

  introduce() {
    return `[Person #${this.id}] I am ${this.name} (${this.email}).`;
  }

  announcePortalAction(portalName, action) {
    return `${this.name} [${this.id}] performed "${action}" on ${portalName}.`;
  }
}

export class Student extends Person {
  constructor(id, name, email, program, semester, cgpa) {
    super(id, name, email);
    this.program = program;
    this.semester = semester;
    this.cgpa = cgpa;
  }

  introduce() {
    return `[Student #${this.id}] I am ${this.name}, Semester ${this.semester} in ${this.program} (CGPA: ${this.cgpa.toFixed(2)}).`;
  }
}

export class FacultyMember extends Person {
  constructor(id, name, email, department, designation) {
    super(id, name, email);
    this.department = department;
    this.designation = designation;
  }

  introduce() {
    return `[Faculty #${this.id}] I am ${this.designation} ${this.name} from the ${this.department} Department.`;
  }
}

export function demoTask4() {
  console.log('\n============================================================');
  console.log('TASK 4: University User Hierarchy and Dynamic `this`');
  console.log('============================================================');

  const visitor = new Person('PER-01', 'Dr. Nadia', 'nadia@guest.edu.pk');
  const student = new Student('STU-241792', 'Asad Hayat', 'asad@campusflow.edu.pk', 'BSCS', 5, 3.74);
  const faculty = new FacultyMember('FAC-109', 'Dr. Imran Siddiqui', 'imran@campusflow.edu.pk', 'Computer Science', 'Associate Professor');

  console.log('--- 1. Polymorphic Overridden introduce() ---');
  for (const user of [visitor, student, faculty]) {
    console.log(user.introduce());
  }

  console.log('\n--- 2. Detached Method Problem (`this` becomes undefined in strict/ESM mode) ---');
  const detachedIntroduce = student.introduce;
  try {
    console.log(detachedIntroduce());
  } catch (err) {
    console.log(`Detached call threw ${err.name}: ${err.message}`);
  }

  console.log('\n--- 3. Explicit Context Invocation with call() ---');
  console.log('detachedIntroduce.call(student):', detachedIntroduce.call(student));
  console.log('Base Person.prototype.introduce.call(faculty):', Person.prototype.introduce.call(faculty));
  const detachedAnnounce = visitor.announcePortalAction;
  console.log(
    'Borrowing announcePortalAction via call():',
    detachedAnnounce.call(faculty, 'CampusFlowobeLMS', 'Published Final Grades')
  );

  console.log('\n--- 4. Permanent Context Binding with bind() ---');
  const boundStudentIntro = student.introduce.bind(student);
  const boundFacultyAnnounce = faculty.announcePortalAction.bind(faculty, 'CampusFlow Faculty Portal');
  console.log('boundStudentIntro():', boundStudentIntro());
  console.log('boundFacultyAnnounce("Approved Add/Drop"):', boundFacultyAnnounce('Approved Add/Drop'));

  console.log('\n--- 5. Prototype Chain Verification with instanceof ---');
  console.log('student instanceof Student       :', student instanceof Student);
  console.log('student instanceof Person        :', student instanceof Person);
  console.log('student instanceof FacultyMember :', student instanceof FacultyMember);
  console.log('faculty instanceof FacultyMember :', faculty instanceof FacultyMember);
  console.log('faculty instanceof Person        :', faculty instanceof Person);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  demoTask4();
}
