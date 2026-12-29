import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  BehaviorSubject,
  Observable,
  asapScheduler,
  map,
  observeOn,
  tap,
  timeout,
} from 'rxjs';

import { Task, TaskDraft } from '../task-list/task.model';

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = '/assets/tasks.json';

  private readonly tasksState = new BehaviorSubject<Task[]>([]);
  private readonly changedTasks = new Map<number, Task>();
  private readonly deletedTaskIds = new Set<number>();

  readonly tasks$ = this.tasksState.pipe(
    observeOn(asapScheduler),
    map(tasks => tasks.map(task => ({ ...task }))),
  );

  // Validate a single task
  private isTask(value: unknown): value is Task {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const task = value as Record<string, unknown>;

    return (
      typeof task['id'] === 'number' &&
      Number.isSafeInteger(task['id']) &&
      task['id'] > 0 &&
      typeof task['title'] === 'string' &&
      task['title'].trim().length > 0 &&
      typeof task['description'] === 'string' &&
      (
        task['status'] === 'Pending' ||
        task['status'] === 'In Progress' ||
        task['status'] === 'Completed'
      ) &&
      (
        task['priority'] === 'Low' ||
        task['priority'] === 'Medium' ||
        task['priority'] === 'High'
      ) &&
      (
        task['startDate'] === undefined ||
        typeof task['startDate'] === 'string'
      ) &&
      (
        task['dueDate'] === undefined ||
        typeof task['dueDate'] === 'string'
      ) &&
      (
        task['tags'] === undefined ||
        (
          Array.isArray(task['tags']) &&
          task['tags'].every(tag => typeof tag === 'string')
        )
      )
    );
  }

  // Validate the complete response
  private validateTasks(response: unknown): Task[] {
    if (!Array.isArray(response)) {
      throw new Error('Invalid response: expected an array.');
    }

    if (!response.every(task => this.isTask(task))) {
      throw new Error('Invalid response: malformed task data.');
    }

    const ids = response.map(task => task.id);

    if (new Set(ids).size !== ids.length) {
      throw new Error('Invalid response: duplicate task IDs.');
    }

    return response;
  }

  // Load initial tasks from JSON
  loadTasks(): Observable<Task[]> {
    return this.getTasks();
  }

  // Retrieve all tasks through the local JSON HTTP endpoint
  getTasks(): Observable<Task[]> {
    return this.http.get<unknown>(this.apiUrl).pipe(
      timeout(10000),
      map(response => {
        const loadedTasks = this.validateTasks(response);
        const mergedTasks = loadedTasks
          .filter(task => !this.deletedTaskIds.has(task.id))
          .map(task => this.changedTasks.get(task.id) ?? task);

        for (const task of this.changedTasks.values()) {
          if (!mergedTasks.some(existing => existing.id === task.id)) {
            mergedTasks.push(task);
          }
        }

        return mergedTasks.map(task => ({ ...task }));
      }),
      tap(tasks => {
        this.tasksState.next(tasks.map(task => ({ ...task })));
      }),
    );
  }

  // Search tasks
  searchTasks(searchTerm: string): Observable<Task[]> {
    const search = searchTerm.trim().toLocaleLowerCase();

    return this.tasks$.pipe(
      map(tasks =>
        search
          ? tasks.filter(task =>
              task.title.toLocaleLowerCase().includes(search) ||
              task.description.toLocaleLowerCase().includes(search)
            )
          : tasks
      ),
    );
  }

  // Check for duplicate titles
  hasDuplicateTitle(title: string, excludeId?: number): boolean {
    const normalized = title.trim().toLocaleLowerCase();

    return this.tasksState.value.some(task =>
      task.id !== excludeId &&
      task.title.trim().toLocaleLowerCase() === normalized,
    );
  }

  // Retrieve one task using its ID
  getTaskById(id: number): Observable<Task | undefined> {
    return this.tasks$.pipe(
      map(tasks => tasks.find(task => task.id === id)),
    );
  }

  // Add a new task
  addTask(draft: TaskDraft): Task {
    const tasks = this.tasksState.value;

    const task: Task = {
      id: Math.max(0, ...tasks.map(item => item.id)) + 1,
      ...draft,
    };

    this.deletedTaskIds.delete(task.id);
    this.changedTasks.set(task.id, task);
    this.tasksState.next([...tasks, { ...task }]);

    return { ...task };
  }

  // Update an existing task
  updateTask(
    id: number,
    changes: Partial<Omit<Task, 'id'>>,
  ): Task | null {
    const tasks = this.tasksState.value;
    const index = tasks.findIndex(task => task.id === id);

    if (index === -1) {
      return null;
    }

    const updatedTask: Task = {
      ...tasks[index],
      ...changes,
      id,
    };

    this.deletedTaskIds.delete(id);
    this.changedTasks.set(id, updatedTask);
    this.tasksState.next(
      tasks.map(task =>
        task.id === id ? updatedTask : task
      ),
    );

    return { ...updatedTask };
  }

  // Delete a task
  deleteTask(id: number): void {
    this.changedTasks.delete(id);
    this.deletedTaskIds.add(id);
    this.tasksState.next(
      this.tasksState.value.filter(task => task.id !== id),
    );
  }

  // Complete a task
  completeTask(id: number): Task | null {
    const task = this.tasksState.value.find(
      item => item.id === id,
    );

    if (!task || task.status === 'Completed') {
      return null;
    }

    return this.updateTask(id, { status: 'Completed' });
  }
}