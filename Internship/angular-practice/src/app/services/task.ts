
import { Injectable } from '@angular/core';
import { Task, TaskDraft } from '../task-list/task.model';

@Injectable({
  providedIn: 'root',
})
export class TaskService {

  private tasks: Task[] = [
    {
      id: 1,
      title: 'Learn Angular',
      description: 'Understand Angular components',
      status: 'In Progress',
      priority: 'High',
    },
    {
      id: 2,
      title: 'Practise TypeScript',
      description: 'Work with interfaces and types',
      status: 'Pending',
      priority: 'Medium',
    },
    {
      id: 3,
      title: 'Build Task List',
      description: 'Display tasks in the browser',
      status: 'Completed',
      priority: 'Low',
    },
  ];

  // Retrieve all tasks
  getTasks(): Task[] {
    return this.tasks.map(task => ({ ...task }));
  }

  hasDuplicateTitle(title: string, excludeId?: number): boolean {
    const normalized = title.trim().toLocaleLowerCase();
    return this.tasks.some(task =>
      task.id !== excludeId &&
      task.title.trim().toLocaleLowerCase() === normalized,
    );
  }

  // Retrieve one task using its ID
  getTaskById(id: number): Task | undefined {
    const task = this.tasks.find(item => item.id === id);
    return task ? { ...task } : undefined;
  }

  // Add a new task
  addTask(draft: TaskDraft): Task {
    const task: Task = {
      id: Math.max(0, ...this.tasks.map(item => item.id)) + 1,
      ...draft,
      status: 'Pending',
    };

    this.tasks = [...this.tasks, { ...task }];

    return { ...task };
  }

  // Update an existing task
  updateTask(id: number, changes: Partial<Omit<Task, 'id'>>): Task | null {
    const index = this.tasks.findIndex(
      task => task.id === id
    );

    if (index === -1) {
      return null;
    }

    const updatedTask: Task = {
      ...this.tasks[index],
      ...changes,
      id,
    };

    this.tasks = this.tasks.map(task =>
      task.id === id ? updatedTask : task
    );

    return { ...updatedTask };
  }

  // Delete a task
  deleteTask(id: number): void {
    this.tasks = this.tasks.filter(task => task.id !== id);
  }

  completeTask(id: number): Task | null {
    const task = this.getTaskById(id);

    if (!task || task.status === 'Completed') {
      return null;
    }

    return this.updateTask(id, { status: 'Completed' });
  }

}
