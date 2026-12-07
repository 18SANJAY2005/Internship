
import { Component } from '@angular/core';
import { Task } from './task.model';

type TaskStatusFilter = Task['status'] | 'All';
type TaskPriorityFilter = Task['priority'] | 'All';

@Component({
  selector: 'app-task-list',
  imports: [],
  templateUrl: './task-list.html',
  styleUrl: './task-list.css',
})
export class TaskList {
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

  statusFilter: TaskStatusFilter = 'All';
  priorityFilter: TaskPriorityFilter = 'All';

  get filteredTasks(): Task[] {
    return this.tasks.filter((task) => {
      const matchesStatus = this.statusFilter === 'All' || task.status === this.statusFilter;
      const matchesPriority = this.priorityFilter === 'All' || task.priority === this.priorityFilter;
      return matchesStatus && matchesPriority;
    });
  }

  get completedTaskCount(): number {
    return this.tasks.filter((task) => task.status === 'Completed').length;
  }

  setStatusFilter(value: string): void {
    switch (value) {
      case 'All':
      case 'Pending':
      case 'In Progress':
      case 'Completed':
        this.statusFilter = value;
        break;
    }
  }

  setPriorityFilter(value: string): void {
    switch (value) {
      case 'All':
      case 'Low':
      case 'Medium':
      case 'High':
        this.priorityFilter = value;
        break;
    }
  }

  markCompleted(task: Task): void {
    const taskToComplete = this.tasks.find((item) => item.id === task.id);
    if (taskToComplete && taskToComplete.status !== 'Completed') {
      taskToComplete.status = 'Completed';
    }
  }
}
