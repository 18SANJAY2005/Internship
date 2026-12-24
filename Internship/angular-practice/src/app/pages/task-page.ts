import { Component, DestroyRef, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { distinctUntilChanged, map, switchMap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';

import { TaskList } from '../task-list/task-list';
import { Task } from '../task-list/task.model';
import { TaskService } from '../services/task';
import { completeTask, deleteTask, loadTasks } from '../store/task.actions';
import {
  selectAllTasks,
  selectFilteredTasks,
  selectTasksError,
  selectTasksLoading,
} from '../store/task.selectors';
type TaskStatusFilter = Task['status'] | 'All';
type TaskPriorityFilter = Task['priority'] | 'All';

@Component({
  selector: 'app-tasks-page',
  imports: [TaskList],
  templateUrl: './task-page.html',
})
export class TasksPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly store = inject(Store);
  readonly allTasks = this.store.selectSignal(selectAllTasks);

  private readonly taskService = inject(TaskService);
  private readonly destroyRef = inject(DestroyRef);

  readonly tasks = signal<Task[]>([]);
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  statusFilter: TaskStatusFilter = 'All';
  priorityFilter: TaskPriorityFilter = 'All';
  searchTerm = '';

  constructor() {
    this.store.dispatch(loadTasks());

    this.store.select(selectTasksLoading).pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(loading => {
      this.isLoading.set(loading);
    });

    this.store.select(selectTasksError).pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(error => {
      this.errorMessage.set(error);
    });

    this.route.queryParamMap.pipe(
      map(params => {
        const status = params.get('status');
        const priority = params.get('priority');

        this.statusFilter =
          status === 'Pending' ||
          status === 'In Progress' ||
          status === 'Completed'
            ? status
            : 'All';

        this.priorityFilter =
          priority === 'Low' ||
          priority === 'Medium' ||
          priority === 'High'
            ? priority
            : 'All';

        this.searchTerm = params.get('search') ?? '';

        return {
          status: this.statusFilter,
          priority: this.priorityFilter,
          search: this.searchTerm,
        };
      }),
      distinctUntilChanged((previous, current) =>
        previous.status === current.status &&
        previous.priority === current.priority &&
        previous.search === current.search
      ),
      switchMap(filters =>
        this.store.select(selectFilteredTasks(
          filters.status,
          filters.priority,
          filters.search,
        )),
      ),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(tasks => {
      this.tasks.set(tasks);
    });
  }

  setStatusFilter(status: TaskStatusFilter): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        status: status === 'All' ? null : status,
      },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  setPriorityFilter(priority: TaskPriorityFilter): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        priority: priority === 'All' ? null : priority,
      },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  setSearchTerm(search: string): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        search: search.trim() || null,
      },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  viewTask(task: Task): void {
    this.router.navigate(['/tasks', task.id]);
  }

  editTask(task: Task): void {
    this.router.navigate(['/tasks', task.id, 'edit']);
  }

  completeTask(task: Task): void {
    this.taskService.completeTask(task.id);
    this.store.dispatch(completeTask({ id: task.id }));
  }

  deleteTask(id: number): void {
    this.taskService.deleteTask(id);
    this.store.dispatch(deleteTask({ id }));
  }

  retry(): void {
  if (this.isLoading()) {
    return;
  }

  this.store.dispatch(loadTasks());
}
}