// Lab 6 - Task 2:
// Use Promise.all to handle the promises returned by two async operations.
// Then resolve or reject the main promise (the promise wrapping Promise.all)
// depending on whether the details fetched by both operations are valid.

import { fileURLToPath } from 'node:url';
import { dummyApiFetch } from './dummyApi.js';
import { fetchUserFromDummyApi, isValidUser } from './task1.js';

const DUMMY_API_BASE = 'https://jsonplaceholder.typicode.com';

export function areValidUserPosts(posts) {
  return (
    Array.isArray(posts) &&
    posts.length > 0 &&
    posts.every(
      (post) =>
        post &&
        typeof post.id === 'number' &&
        typeof post.userId === 'number' &&
        typeof post.title === 'string' &&
        post.title.trim().length > 0
    )
  );
}

// Second async operation: fetches a user's posts list from the dummy API
export async function fetchUserPostsFromDummyApi(userId) {
  try {
    if (!Number.isInteger(userId) || userId <= 0) {
      throw new Error(`Invalid userId (${userId}) for posts fetch`);
    }

    const response = await dummyApiFetch(`${DUMMY_API_BASE}/posts?userId=${userId}`);
    if (!response.ok) {
      throw new Error(`Posts fetch failed with HTTP ${response.status}`);
    }

    const posts = await response.json();
    if (!areValidUserPosts(posts)) {
      throw new Error(`No valid posts found for userId ${userId}`);
    }

    return posts;
  } catch (error) {
    return error instanceof Error ? error : new Error(String(error));
  }
}

/**
 * Wraps Promise.all([asyncOp1, asyncOp2]) inside a main Promise and resolves or rejects
 * that main Promise depending on whether the details fetched by BOTH operations are valid.
 */
export function verifyBothAsyncOperations(userPromise, postsPromise) {
  return new Promise((resolve, reject) => {
    Promise.all([userPromise, postsPromise])
      .then(([userDetails, postsDetails]) => {
        const userValid = isValidUser(userDetails);
        const postsValid = areValidUserPosts(postsDetails);

        if (userValid && postsValid && userDetails.id === postsDetails[0].userId) {
          resolve({
            verified: true,
            user: userDetails,
            totalPosts: postsDetails.length,
            latestPostTitle: postsDetails[0].title,
          });
        } else {
          const reasons = [];
          if (!userValid) {
            reasons.push(
              userDetails instanceof Error
                ? userDetails.message
                : 'Fetched user details are invalid'
            );
          }
          if (!postsValid) {
            reasons.push(
              postsDetails instanceof Error
                ? postsDetails.message
                : 'Fetched posts details are invalid'
            );
          }
          if (userValid && postsValid && userDetails.id !== postsDetails[0].userId) {
            reasons.push('Mismatched userId between user profile and posts');
          }

          reject(
            new Error(
              `Main Promise Rejected: Invalid details from async operations (${reasons.join('; ')})`
            )
          );
        }
      })
      .catch((err) => {
        reject(new Error(`Main Promise Rejected due to Promise.all failure: ${err.message}`));
      });
  });
}

export async function demoTask2() {
  console.log('\n============================================================');
  console.log('LAB 6 - TASK 2: Main Promise Wrapping Promise.all Validation');
  console.log('============================================================');

  // Case 1: Both async operations return valid details -> Main promise RESOLVES
  console.log('\n[Case 1] Both async operations fetch valid details (userId = 1):');
  try {
    const combined = await verifyBothAsyncOperations(
      fetchUserFromDummyApi(1),
      fetchUserPostsFromDummyApi(1)
    );
    console.log('Main Promise RESOLVED:', combined);
  } catch (err) {
    console.log('Main Promise REJECTED:', err.message);
  }

  // Case 2: Second async operation returns invalid/empty details -> Main promise REJECTS
  console.log('\n[Case 2] One async operation fetches invalid details (posts for userId = 9999):');
  try {
    const combined = await verifyBothAsyncOperations(
      fetchUserFromDummyApi(1),
      fetchUserPostsFromDummyApi(9999)
    );
    console.log('Main Promise RESOLVED:', combined);
  } catch (err) {
    console.log('Main Promise REJECTED (Expected):', err.message);
  }

  // Case 3: Both async operations fail -> Main promise REJECTS
  console.log('\n[Case 3] Both async operations fail (userId = 9999):');
  try {
    const combined = await verifyBothAsyncOperations(
      fetchUserFromDummyApi(9999),
      fetchUserPostsFromDummyApi(9999)
    );
    console.log('Main Promise RESOLVED:', combined);
  } catch (err) {
    console.log('Main Promise REJECTED (Expected):', err.message);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  demoTask2();
}
