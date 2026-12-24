# Angular Debugging Defect Report

**Date:** 2026-12-24
**App:** Angular task tracker
**Environment:** Angular 21.2.26, TypeScript 5.9.3, Node.js 22.19.0

## Summary

The app has no HTTP or build failure in the baseline, but the following code defects are reproducible or directly verifiable from the implementation.

---



## DEF-01— “Change Task” button performs no action

**Steps**
1. Open a valid task detail page.
2. Click **Change Task**.

**Expected**
- The selected task should change or initiate the documented task-change behavior.

**Actual**
- Nothing happens.

**Evidence**
- [task-detail-page.ts](e:/intern/Internship/angular-practice/src/app/pages/task-detail-page.ts) contains an empty `changeTask()` method.
- [task-detail-page.html](e:/intern/Internship/angular-practice/src/app/pages/task-detail-page.html) wires the button to `changeTask()`.

**Root cause**
- The method is a lifecycle/stub placeholder and has no implementation.

**Impact**
- Medium. User-visible control is nonfunctional.

---



## DEF-02 — Retry button may not be available when a loading request is stuck

**Steps**
1. Reproduce an HTTP timeout or request that remains pending.
2. After the loading state begins, inspect the Retry control.

**Expected**
- Retry should remain disabled while loading and become available after cancellation or failure.

**Actual**
- The timeout is 10 seconds and `loadTasksFailure` clears loading.
- Repeated `loadTasks()` dispatches are handled by `switchMap`, and cancellation/failure should finalize loading.

**Evidence**
- [task.ts](e:/intern/Internship/angular-practice/src/app/services/task.ts) applies a 10-second timeout.
- [task.reducer.ts](e:/intern/Internship/angular-practice/src/app/store/task.reducer.ts) sets loading false on success/failure.

**Result**
- This is a borderline issue, not currently reproducible as a defect. It should be verified in DevTools Network throttling rather than reported as confirmed.
