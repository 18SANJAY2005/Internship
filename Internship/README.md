# Description

A simple command line tracker that allows user to manage daily tasks.

# Requirements

Python 3.10 or above

# Setup

Navigate to your folder
``` Bash
Python task_tracker.py
```

## Browser task tracker

The interactive web app is in `Front_end`. Serve the folder over HTTP so the
JavaScript modules load correctly:

```powershell
cd Front_end
python -m http.server 8000
```

Open `http://localhost:8000` in a browser. The app includes sample tasks,
validated task operations, search/filter/sort, a live summary, synchronized
Kanban status changes, and LocalStorage persistence with recovery for invalid
saved data.

The reusable operations (`addTask`, `updateTask`, `deleteTask`, `findTask`,
`deriveTaskCounts`, and `filterAndSortTasks`) are in `Front_end/taskModel.js`.
Run their tests from the `Internship` folder with:

```powershell
node --experimental-default-type=module --test Front_end/taskModel.test.js
```

### Browser app features and data model

The app supports task creation, editing, completion/reopening, and confirmed
deletion. Each task has a stable `id`, `title`, `description`, `priority`,
`category`, `status`, `dueDate`, `createdAt`, and `updatedAt`. Search matches
title and description without case sensitivity. Status, priority, and category
filters can be combined; sorting supports due date, priority, and newest
creation date.

Use **Import Sample Tasks** to fetch the local
`Front_end/data/sample-tasks.json` resource.
Records with source IDs use those IDs for repeat-import deduplication. Records
without IDs use a stable fingerprint of their normalized task content. Invalid
records are skipped and reported. The app checks HTTP responses and reports
network, HTTP, and invalid-JSON errors.

Tasks are stored in this browser's LocalStorage. This is browser-local storage,
not a server database: data is not shared across browsers or devices and may be
removed by clearing browser data. Invalid or incompatible stored JSON recovers
to the bundled demo tasks. **Clear All Tasks** deletes the current list after
confirmation.

The task model and focused unit tests are in `Front_end/taskModel.js` and
`Front_end/taskModel.test.js`. The UI is wired in `Front_end/taskApp.js`, and
the Kanban interaction is in `Front_end/kanban.js`. To run the app, serve the
`Front_end` folder over HTTP as shown above; ES modules and sample JSON imports
do not work reliably from `file://`.

### Validation and known limitations

The task title is trimmed and must contain 3–80 characters. Due dates are
validated as real calendar dates; there is no start-date field. Browser storage
does not provide server-side backup, multi-user access, or cross-device sync.

During implementation, sorting was found to be applied before tasks were split
into due-date sections, which could make priority or creation-date ordering
appear incorrect across sections. The task list now renders the sorted results
in one list so the selected sort order is preserved.

### Manual verification

Run the model tests with the command above. In a browser, check add/edit,
reopen/complete, confirmed delete and clear/reset, combined filters, all sort
modes, repeated imports, refresh persistence, and recovery after replacing the
`task-tracker-tasks-v1` LocalStorage value with malformed JSON. Check the
layout at 375px, 768px, and 1440px widths and navigate using only the keyboard.


