# Lab 6 — Async Dummy API Fetch & `Promise.all` Validation

## Tasks Implemented

1. **Task 1 (`task1.js`) — `async` Dummy API User Fetcher**
   - `fetchUserFromDummyApi(userId)` fetches a user from the JSONPlaceholder dummy REST API (`https://jsonplaceholder.typicode.com/users/:id`, with automatic offline dummy fallback).
   - Validates the response and returns a **valid user object** on a successful fetch, or **returns an `Error` instance** on an unsuccessful fetch (`404`, network failure, or invalid user schema).

2. **Task 2 (`task2.js`) — Main Promise Wrapping `Promise.all`**
   - Runs two `async` operations concurrently (`fetchUserFromDummyApi` and `fetchUserPostsFromDummyApi`) inside `Promise.all`.
   - Wraps `Promise.all` in a main `new Promise((resolve, reject) => ...)` that **resolves** when the details fetched by **both** operations are valid and consistent, and **rejects** when either (or both) operations return invalid details or fail.

## How to Run

```bash
node index.js
# or individually:
node task1.js
node task2.js
```
