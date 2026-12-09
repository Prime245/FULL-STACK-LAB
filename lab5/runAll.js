// CampusFlow - Lab 5 Master Runner: Executes all 8 tasks sequentially

import { demoTask1 } from './task1_admissionEngine.js';
import { demoTask2 } from './task2_academicPerformance.js';
import { demoTask3 } from './task3_safeProfileUpdate.js';
import { demoTask4 } from './task4_userHierarchy.js';
import { demoTask5 } from './task5_modularTranscript/main.js';
import { demoTask6 } from './task6_callbackRegistration.js';
import { demoTask7 } from './task7_promiseRegistration.js';
import { demoTask8 } from './task8_concurrentAggregator.js';

demoTask1();
demoTask2();
demoTask3();
demoTask4();
demoTask5();

demoTask6(async function afterTask6() {
  await demoTask7();
  await demoTask8();
  console.log('\nAll 8 CampusFlow Lab 5 tasks executed successfully.');
});
