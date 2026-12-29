# Angular Task Tracker

A small Angular task-list app. `TaskService` loads typed initial records from
`public/assets/tasks.json` with Angular `HttpClient`. `TaskList` receives tasks
through typed inputs and emits typed selection, completion, deletion, and filter
events.

## Prerequisites and verified versions

- Node.js 22.19.0
- npm 10.9.3
- Angular CLI 21.2.31
- Angular 21.2.26
- TypeScript 5.9.3

The Node.js and npm versions above are the versions used to verify this project.
The Angular CLI is installed with the project, so a global Angular CLI install is
not required.

## Install and run

From this directory (the one containing `package.json`), install the locked
dependencies and start the development server:

```sh
npm ci
npm start
```

Open [http://localhost:5000/](http://localhost:5000/). The server reloads when
source files change.

## FastAPI backend

From this directory, install the Python dependencies and start the API:

```sh
python -m pip install -r requirements.txt
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```

The API is available at [http://127.0.0.1:8000](http://127.0.0.1:8000), with
task data under `/api/tasks` and a health check at `/health`.

## Build and tests

```sh
npm run build
npm test -- --watch=false
```

## Project structure

```text
angular-practice/
├── src/
│   ├── app/
│   │   ├── task-detail/
│   ├── task-entry/
│   ├── task-list/
│   │   │   ├── task.model.ts
│   │   │   ├── task-list.ts
│   │   │   ├── task-list.html
│   │   │   ├── task-list.css
│   │   │   └── task-list.spec.ts
│   │   ├── app.ts
│   │   ├── app.html
│   │   ├── app.css
│   │   ├── app.config.ts
│   │   └── app.spec.ts
│   ├── styles.css
│   └── main.ts
├── screenshots/
│   ├── task-tracker-desktop.png
│   └── task-tracker-mobile.png
├── angular.json
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```
The `App` component provides the application shell. The routed task pages
coordinate communication between the child components and `TaskService`.

The `TaskService` is provided at the root level and manages the application's
in-memory task collection. It provides methods to retrieve, add, update, find
and delete tasks.

Initial records are retrieved with `HttpClient` from
`public/assets/tasks.json`, exposed by the development server at
`/assets/tasks.json`. The browser Network tab will show the `GET` request for
this URL.

`TaskEntry` collects and validates user input before emitting a typed task draft. `TaskList` receives tasks through a typed input and emits events for task selection, completion and deletion. `TaskDetail` receives the selected task through an input and displays its information.

The application uses Angular dependency injection to access the service,
TypeScript interfaces and type aliases for type safety, and Angular's built-in
`@if`, `@for` and `@switch` control flow in templates.

The static JSON file is a read-only data source for the application. It cannot
accept `POST`, `PUT`, or `DELETE` requests, and create/edit/complete/delete
changes are kept only in memory. They reset when the application refreshes.
A real backend API must be added for server-side persistence.

## RxJS practice

- **Observable vs Promise:** a Promise produces one eventual result and starts
  when it is created. An Observable can produce values over time and starts on
  subscription. `getTasks()` makes a cold HTTP request when subscribed;
  `getTaskById()` reads from the shared task state. `tasks$` is backed by a
  `BehaviorSubject`, so it is hot/shared and immediately gives each subscriber
  the latest in-memory task list.
- **Search:** the task list uses a `FormControl`'s `valueChanges`, then
  `debounceTime(300)` and `distinctUntilChanged()` before emitting a search.
  The page uses `switchMap` for route/search reads: a newer selection
  unsubscribes the previous derived view, so only the latest result is applied. `map` derives
  route/search values and results; `tap` updates displayed results;
  `catchError` displays a load error; and `finalize` clears loading state on
  completion, error, or cancellation. `takeUntilDestroyed` cleans up component
  subscriptions.
- **Choosing flattening operators:** `switchMap` is appropriate for searches
  where only the latest request matters. `mergeMap` is appropriate when
  independent work should run concurrently and every result matters.
  `concatMap` queues work when requests must run one at a time and preserve
  order. RxJS `filter` is useful to discard unwanted stream emissions; the
  search service also uses JavaScript's array `filter()` to select matching
  tasks.
- **Subject vs BehaviorSubject:** a `Subject` emits only future values, while
  a `BehaviorSubject` has a current value and sends it immediately to new
  subscribers. `tasks$` is a small shared-state example. For larger state with
  complex updates, derived state, effects, and debugging needs, use a
  state-management Store rather than growing ad-hoc Subjects throughout
  components.

## NgRx task state

The task list uses NgRx for shared state:

- `TaskState` contains `tasks`, `selectedTaskId`, `loading`, and `error`.
- Actions describe load, select, add, update, delete, and complete operations.
- The task reducer applies immutable array/object updates.
- Selectors provide all tasks, the selected task, task counts, and filtered
  tasks.
- `TaskEffects` loads tasks through `TaskService.getTasks()` and dispatches
  success or failure actions.
- Components dispatch actions and select state; `TaskService` remains the
  source of asynchronous mock data.

Redux DevTools support is enabled in development with the latest 25 actions.

## Routes and form rules

| Route | Purpose |
|---|---|
| `/tasks` | Search, filter and complete/delete tasks |
| `/tasks/new` | Create a task with a typed Reactive Form |
| `/tasks/:id` | Show task details |
| `/tasks/:id/edit` | Edit an existing task |

The create/edit form uses these rules:

- Title: required, trimmed, 3–80 characters.
- Description: optional, maximum 500 characters.
- Priority: required and limited to Low, Medium or High.
- Status: required and limited to Pending, In Progress or Completed.
- Due date: optional; cannot be earlier than the start date.
- Tags/checklist: a FormArray that allows entries to be added or removed;
  blank entries are invalid.

Unknown routes redirect to `/tasks`. Malformed, missing or nonexistent task IDs
are handled by safe detail/not-found states. Task data is local mock data;
refreshing the browser restores the initial sample collection.

## End-to-end data flow

```text
Route / URL
  -> Resolver / component reads route parameters
  -> Component dispatches an NgRx action
  -> Effect handles asynchronous service work
  -> Reducer creates immutable new state
  -> Selectors derive task views and counts
  -> Component updates through Store subscriptions
```

Example create flow:

```text
Task form -> valid TaskDraft -> addTask action
  -> TaskService mock state + reducer state updated
  -> navigate to /tasks/:id
  -> resolver loads task
  -> detail page displays task
```

The list, detail, and edit pages share task data through NgRx. `TaskService`
loads initial records through HttpClient and keeps create/edit/complete/delete
changes in memory while selectors derive display state.

## Screenshots

**Desktop**

![Task tracker on desktop](./screenshots/task-tracker-desktop.png)

**Mobile**

![Task tracker on mobile](./screenshots/task-tracker-mobile.png)
