// CampusFlow - Lab 5, Task 3: Safe Student Profile Update Service
// Pure Node.js | No DOM | No external packages | No closures as a technique

import { fileURLToPath } from 'node:url';

/**
 * Performs an immutable nested update on a student profile while preserving
 * falsy-but-valid values such as `0`, `false`, and `""` using nullish coalescing (`??`),
 * optional chaining (`?.`), destructuring, rest, and spread.
 */
export function safeUpdateStudentProfile(originalProfile, patch = {}) {
  const {
    personal: personalPatch,
    academic: academicPatch,
    finance: financePatch,
    preferences: preferencesPatch,
    emergencyContact: emergencyPatch,
    ...topLevelRestPatch
  } = patch ?? {};

  const updatedPersonal = personalPatch
    ? {
        ...originalProfile.personal,
        fullName: personalPatch?.fullName ?? originalProfile.personal?.fullName,
        middleName: personalPatch?.middleName ?? originalProfile.personal?.middleName,
        phone: personalPatch?.phone ?? originalProfile.personal?.phone,
        city: personalPatch?.city ?? originalProfile.personal?.city,
      }
    : originalProfile.personal;

  const updatedAcademic = academicPatch
    ? {
        ...originalProfile.academic,
        semester: academicPatch?.semester ?? originalProfile.academic?.semester,
        cgpa: academicPatch?.cgpa ?? originalProfile.academic?.cgpa,
        warnings: academicPatch?.warnings ?? originalProfile.academic?.warnings,
        onProbation: academicPatch?.onProbation ?? originalProfile.academic?.onProbation,
      }
    : originalProfile.academic;

  const updatedFinance = financePatch
    ? {
        ...originalProfile.finance,
        feeBalance: financePatch?.feeBalance ?? originalProfile.finance?.feeBalance,
        isOnScholarship:
          financePatch?.isOnScholarship ?? originalProfile.finance?.isOnScholarship,
      }
    : originalProfile.finance;

  const updatedPreferences = preferencesPatch
    ? {
        ...originalProfile.preferences,
        notificationsEnabled:
          preferencesPatch?.notificationsEnabled ??
          originalProfile.preferences?.notificationsEnabled,
        advisorNote:
          preferencesPatch?.advisorNote ?? originalProfile.preferences?.advisorNote,
      }
    : originalProfile.preferences;

  // If emergencyPatch is omitted, keep exact reference to prove structural sharing
  const updatedEmergencyContact = emergencyPatch
    ? {
        ...originalProfile.emergencyContact,
        name: emergencyPatch?.name ?? originalProfile.emergencyContact?.name,
        relation: emergencyPatch?.relation ?? originalProfile.emergencyContact?.relation,
        phone: emergencyPatch?.phone ?? originalProfile.emergencyContact?.phone,
      }
    : originalProfile.emergencyContact;

  return {
    ...originalProfile,
    ...topLevelRestPatch,
    personal: updatedPersonal,
    academic: updatedAcademic,
    finance: updatedFinance,
    preferences: updatedPreferences,
    emergencyContact: updatedEmergencyContact,
  };
}

export function demoTask3() {
  console.log('\n============================================================');
  console.log('TASK 3: CampusFlow Safe Student Profile Update Service');
  console.log('============================================================');

  const originalProfile = {
    id: 'STU-241792',
    role: 'UNDERGRADUATE',
    personal: {
      fullName: 'Muhammad Asad',
      middleName: 'Hayat',
      phone: '0300-1112233',
      city: 'Islamabad',
    },
    academic: {
      semester: 5,
      cgpa: 3.58,
      warnings: 1,
      onProbation: true,
    },
    finance: {
      feeBalance: 42500,
      isOnScholarship: true,
    },
    preferences: {
      notificationsEnabled: true,
      advisorNote: 'Follow up before midterms',
    },
    emergencyContact: {
      name: 'Tariq Awan',
      relation: 'Father',
      phone: '0300-9998877',
    },
  };

  // Patch specifically tests 0, false, and "" alongside undefined/omitted properties
  const updatePatch = {
    personal: {
      middleName: '', // Valid empty string "" must be kept!
    },
    academic: {
      warnings: 0, // Valid numeric 0 must be kept!
      onProbation: false, // Valid boolean false must be kept!
      cgpa: undefined, // Nullish -> falls back to original 3.58
    },
    finance: {
      feeBalance: 0, // Valid numeric 0 must be kept!
      isOnScholarship: false, // Valid boolean false must be kept!
    },
    preferences: {
      notificationsEnabled: false,
      advisorNote: '',
    },
    // emergencyContact intentionally omitted to demonstrate reference preservation
  };

  const updatedProfile = safeUpdateStudentProfile(originalProfile, updatePatch);

  console.log('Updated values (preserving 0, false, and ""):');
  console.log({
    middleName: updatedProfile.personal.middleName,
    warnings: updatedProfile.academic.warnings,
    onProbation: updatedProfile.academic.onProbation,
    cgpaPreservedOnUndefined: updatedProfile.academic.cgpa,
    feeBalance: updatedProfile.finance.feeBalance,
    isOnScholarship: updatedProfile.finance.isOnScholarship,
    notificationsEnabled: updatedProfile.preferences.notificationsEnabled,
    advisorNote: updatedProfile.preferences.advisorNote,
  });

  console.log('\n--- Reference Equality & Immutability Proofs ---');
  console.log('originalProfile !== updatedProfile                    :', originalProfile !== updatedProfile);
  console.log('originalProfile.personal !== updatedProfile.personal  :', originalProfile.personal !== updatedProfile.personal);
  console.log('originalProfile.academic !== updatedProfile.academic  :', originalProfile.academic !== updatedProfile.academic);
  console.log('originalProfile.finance  !== updatedProfile.finance   :', originalProfile.finance !== updatedProfile.finance);
  console.log(
    'Untouched branch shares reference (emergencyContact ===):',
    originalProfile.emergencyContact === updatedProfile.emergencyContact
  );
  console.log('Original feeBalance untouched (still 42500)           :', originalProfile.finance.feeBalance === 42500);
  console.log('Original middleName untouched (still "Hayat")         :', originalProfile.personal.middleName === 'Hayat');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  demoTask3();
}
