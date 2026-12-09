// Lab 6 - Task 1:
// Implement an async function that returns a valid user object on a successful fetch
// from a dummy API, and returns an error on an unsuccessful fetch.

import { fileURLToPath } from 'node:url';
import { dummyApiFetch } from './dummyApi.js';

const DUMMY_API_BASE = 'https://jsonplaceholder.typicode.com';

export function isValidUser(user) {
  return Boolean(
    user &&
      !(user instanceof Error) &&
      typeof user === 'object' &&
      typeof user.id === 'number' &&
      user.id > 0 &&
      typeof user.name === 'string' &&
      user.name.trim().length > 0 &&
      typeof user.email === 'string' &&
      user.email.includes('@')
  );
}

/**
 * Fetches a user from the dummy API.
 * - Returns a valid user object on a successful fetch.
 * - Returns an Error object on an unsuccessful fetch (HTTP error, invalid ID, or invalid payload).
 */
export async function fetchUserFromDummyApi(userId) {
  try {
    if (!Number.isInteger(userId) || userId <= 0) {
      throw new Error(`Invalid userId (${userId}): expected a positive integer`);
    }

    const response = await dummyApiFetch(`${DUMMY_API_BASE}/users/${userId}`);

    if (!response.ok) {
      throw new Error(
        `Unsuccessful fetch for user ${userId}: HTTP ${response.status} ${response.statusText}`
      );
    }

    const data = await response.json();

    if (!isValidUser(data)) {
      throw new Error(`Fetched payload for user ${userId} is not a valid user object`);
    }

    return {
      id: data.id,
      name: data.name,
      username: data.username,
      email: data.email,
      phone: data.phone,
      website: data.website,
    };
  } catch (error) {
    // Return an Error object on an unsuccessful fetch as specified
    return error instanceof Error ? error : new Error(String(error));
  }
}

export async function demoTask1() {
  console.log('============================================================');
  console.log('LAB 6 - TASK 1: Async Fetch Returning Valid User or Error');
  console.log('============================================================');

  // 1. Successful fetch (User ID 1 exists in JSONPlaceholder)
  const validUserResult = await fetchUserFromDummyApi(1);
  console.log('\n[1] Successful Fetch (userId = 1):');
  console.log('Is valid user object:', isValidUser(validUserResult));
  console.log('Returned value:', validUserResult);

  // 2. Unsuccessful fetch (User ID 9999 returns HTTP 404)
  const failedFetchResult = await fetchUserFromDummyApi(9999);
  console.log('\n[2] Unsuccessful Fetch (userId = 9999):');
  console.log('Is Error instance:', failedFetchResult instanceof Error);
  console.log('Returned error:', failedFetchResult.message);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  demoTask1();
}
