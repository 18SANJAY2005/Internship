import { Component } from '@angular/core';
import { TaskList } from './task-list/task-list';
import { Task } from './task-list/task.model';

@Component({
  selector: 'app-root',
  imports: [TaskList],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  tasks: Task[] = [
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

  selectedTask: Task | null = null;

  selectTask(task: Task): void {
    this.selectedTask = this.tasks.find((item) => item.id === task.id) ?? null;
  }

  completeTask(task: Task): void {
    const taskToComplete = this.tasks.find((item) => item.id === task.id);
    if (!taskToComplete || taskToComplete.status === 'Completed') {
      return;
    }

    const completedTask: Task = { ...taskToComplete, status: 'Completed' };
    this.tasks = this.tasks.map((item) => (item.id === completedTask.id ? completedTask : item));

    if (this.selectedTask?.id === completedTask.id) {
      this.selectedTask = completedTask;
    }
  }
}
