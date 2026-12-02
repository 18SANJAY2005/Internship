
import { Component } from '@angular/core';
import { Task } from './task.model';

@Component({
  selector: 'app-task-list',
  imports: [],
  templateUrl: './task-list.html',
  styleUrl: './task-list.css',
})
export class TaskList {
  title = 'My Tasks';

  tasks: Task[] = [
    {
      id: 1,
      title: 'Learn Angular',
      description: 'Understand Angular components',
      status: 'In Progress',
      priority: 'High'
    },
    {
      id: 2,
      title: 'Practise TypeScript',
      description: 'Work with interfaces and types',
      status: 'Pending',
      priority: 'Medium'
    },
    {
      id: 3,
      title: 'Build Task List',
      description: 'Display tasks in the browser',
      status: 'Completed',
      priority: 'Low'
    }
  ];

  getTaskCount(): number {
    return this.tasks.length;
  }

  getCompletedTaskCount(): number {
    return this.tasks.filter(
      task => task.status === 'Completed'
    ).length;
  }

  markCompleted(task: Task): void {
    task.status = 'Completed';
  }
}
