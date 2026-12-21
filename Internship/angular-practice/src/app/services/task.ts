
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, delay, map, of } from 'rxjs';
import { Task, TaskDraft } from '../task-list/task.model';

@Injectable({
  providedIn: 'root',
})
export class TaskService {

  private readonly tasksState = new BehaviorSubject<Task[]>([
    {
      id: 1,
      title: 'Learn Angular',
      description: 'Understand Angular components',
      status: 'In Progress',
      priority: 'High',
      startDate: '2026-12-18',
      dueDate: '2026-12-20',
      tags: ['angular', 'learning'],
    },
    {
      id: 2,
      title: 'Practise TypeScript',
      description: 'Work with interfaces and types',
      status: 'Pending',
      priority: 'Medium',
      tags: ['typescript'],
    },
    {
      id: 3,
      title: 'Build Task List',
      description: 'Display tasks in the browser',
      status: 'Completed',
      priority: 'Low',
      tags: ['angular'],
    },
  ]);
  readonly tasks$ = this.tasksState.pipe(
    map(tasks => tasks.map(task => ({ ...task }))),
  );

  // Retrieve all tasks
  getTasks(): Observable<Task[]> {
    return of(this.tasksState.value.map(task => ({ ...task }))).pipe(delay(250));
  }

  searchTasks(searchTerm: string): Observable<Task[]> {
    const search = searchTerm.trim().toLocaleLowerCase();

    return this.getTasks().pipe(
      map(tasks => search
        ? tasks.filter(task =>
          task.title.toLocaleLowerCase().includes(search) ||
          task.description.toLocaleLowerCase().includes(search),
        )
        : tasks,
      ),
    );
  }

  hasDuplicateTitle(title: string, excludeId?: number): boolean {
    const normalized = title.trim().toLocaleLowerCase();
    return this.tasksState.value.some(task =>
      task.id !== excludeId &&
      task.title.trim().toLocaleLowerCase() === normalized,
    );
  }

  // Retrieve one task using its ID
  getTaskById(id: number): Observable<Task | undefined> {
    const task = this.tasksState.value.find(item => item.id === id);
    return of(task ? { ...task } : undefined).pipe(delay(250));
  }

  // Add a new task
  addTask(draft: TaskDraft): Task {
    const tasks = this.tasksState.value;
    const task: Task = {
      id: Math.max(0, ...tasks.map(item => item.id)) + 1,
      ...draft,
    };

    this.tasksState.next([...tasks, { ...task }]);

    return { ...task };
  }

  // Update an existing task
  updateTask(id: number, changes: Partial<Omit<Task, 'id'>>): Task | null {
    const tasks = this.tasksState.value;
    const index = tasks.findIndex(
      task => task.id === id
    );

    if (index === -1) {
      return null;
    }

    const updatedTask: Task = {
      ...tasks[index],
      ...changes,
      id,
    };

    this.tasksState.next(tasks.map(task =>
      task.id === id ? updatedTask : task
    ));

    return { ...updatedTask };
  }

  // Delete a task
  deleteTask(id: number): void {
    this.tasksState.next(
      this.tasksState.value.filter(task => task.id !== id),
    );
  }

  completeTask(id: number): Task | null {
    const task = this.tasksState.value.find(item => item.id === id);

    if (!task || task.status === 'Completed') {
      return null;
    }

    return this.updateTask(id, { status: 'Completed' });
  }

}
