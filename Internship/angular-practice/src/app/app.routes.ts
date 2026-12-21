
import { Routes } from '@angular/router';

import { unsavedChangesGuard } from './guards/unsaved-change.guard';
import { taskResolver } from './resolvers/task.resolver';

export const routes: Routes = [
  {
    path: 'tasks/new',
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () =>
      import('./pages/task-form-page')
        .then(m => m.TaskFormPage),
  },
  {
    path: 'tasks/:id/edit',
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () =>
      import('./pages/task-form-page')
        .then(m => m.TaskFormPage),
  },
  {
    path: 'tasks/:id',
    resolve: {
      task: taskResolver,
    },
    loadComponent: () =>
      import('./pages/task-detail-page')
        .then(m => m.TaskDetailPage),
  },
  {
    path: 'tasks',
    loadComponent: () =>
      import('./pages/task-page')
        .then(m => m.TasksPage),
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'tasks',
  },
  {
    path: '**',
    redirectTo: 'tasks',
  },
];
