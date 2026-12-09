# Angular Task Tracker

A small, local Angular task-list app. The parent `App` owns the in-memory sample
tasks. Its `TaskList` child receives tasks through a typed input and emits typed
selection and completion events. There is no backend or API integration.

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

`App` owns the typed task collection and applies creation and completion events.
`TaskEntry` emits a typed task draft, while `TaskList` renders and filters the tasks
it receives and emits selection and completion events without mutating parent data.
`TaskDetail` receives the selected task through an input. Templates use
interpolation, property/event binding, and Angular's built-in `@if`, `@for`, and
`@switch` control flow.

## Screenshots

**Desktop**

![Task tracker on desktop](./screenshots/task-tracker-desktop.png)

**Mobile**

![Task tracker on mobile](./screenshots/task-tracker-mobile.png)
