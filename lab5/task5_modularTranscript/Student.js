// CampusFlow - Lab 5, Task 5: Student Model (Student.js)

export class Student {
  constructor(id, name, program, courses = []) {
    this.id = id;
    this.name = name;
    this.program = program;
    this.courses = courses;
  }

  getTotalCredits() {
    let total = 0;
    for (const c of this.courses) {
      total += c.creditHours;
    }
    return total;
  }
}
