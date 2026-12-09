import { Component, Input } from '@angular/core';
import { Task } from '../task-list/task.model';

@Component({
  selector: 'app-task-detail',
  templateUrl: './task-detail.html',
  styleUrl: './task-detail.css',
})
export class TaskDetail {
  @Input({ required: true }) task!: Task;
}
