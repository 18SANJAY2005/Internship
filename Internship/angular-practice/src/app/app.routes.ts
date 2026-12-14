import { Routes } from '@angular/router';

import { TasksPage } from './pages/task-page';
import { TaskDetailPage } from './pages/task-detail-page';
import { TaskFormPage } from './pages/task-form-page';

export const routes: Routes = [
  { path: 'tasks/new', component: TaskFormPage },
  { path: 'tasks/:id/edit', component: TaskFormPage },
  { path: 'tasks/:id', component: TaskDetailPage },
  { path: 'tasks', component: TasksPage },

  { path: '', pathMatch: 'full', redirectTo: 'tasks' },
  { path: '**', redirectTo: 'tasks' },
];