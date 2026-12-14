import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TaskService } from '../services/task';
import { Task } from '../task-list/task.model';

@Component({
  selector: 'app-task-detail-page',
  imports: [RouterLink],
  templateUrl: './task-detail-page.html',
})
export class TaskDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly taskService = inject(TaskService);

  task: Task | null = null;
  invalidId = false;

  constructor() {
    this.route.paramMap.subscribe(params => {
      this.task = null;
      this.invalidId = false;
      const rawId = params.get('id');
      if (!rawId || !/^[1-9]\d*$/.test(rawId)) {
        this.invalidId = true;
        return;
      }
      const id = Number(rawId);
      const task = this.taskService.getTaskById(id);
      this.task = task ?? null;
    });
  }

  editTask(): void {
    if (this.task) {
      this.router.navigate(['/tasks', this.task.id, 'edit']);
    }
  }
}
