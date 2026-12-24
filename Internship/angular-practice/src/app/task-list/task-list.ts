import {
  AfterContentChecked,
  AfterContentInit,
  AfterViewChecked,
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  DoCheck,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  inject,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Task } from './task.model';

type TaskStatusFilter = Task['status'] | 'All';
type TaskPriorityFilter = Task['priority'] | 'All';

@Component({
  selector: 'app-task-list',
  imports: [ReactiveFormsModule],
  templateUrl: './task-list.html',
  styleUrl: './task-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskList implements
  OnChanges,
  OnInit,
  DoCheck,
  AfterContentInit,
  AfterContentChecked,
  AfterViewInit,
  AfterViewChecked,
  OnDestroy {
  private readonly destroyRef = inject(DestroyRef);
  private lastSearchTerm = '';
  destroyed = false;

  @Input({ required: true }) tasks: Task[] = [];
  @Input() statusFilter: TaskStatusFilter = 'All';
  @Input() priorityFilter: TaskPriorityFilter = 'All';
  @Input() searchTerm = '';
  @Input() isLoading = false;
  @Input() errorMessage: string | null = null;

  @Output() readonly taskSelected = new EventEmitter<Task>();
  @Output() readonly taskCompleted = new EventEmitter<Task>();
  @Output() readonly taskDeleted = new EventEmitter<number>();
  @Output() readonly taskEditRequested = new EventEmitter<Task>();

  @Output() readonly statusFilterChanged =
    new EventEmitter<TaskStatusFilter>();

  @Output() readonly priorityFilterChanged =
    new EventEmitter<TaskPriorityFilter>();

  @Output() readonly searchTermChanged = new EventEmitter<string>();

  readonly searchControl = new FormControl('', { nonNullable: true });

  constructor() {
    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(value => this.searchTermChanged.emit(value));
  }

  ngOnInit(): void {
    this.syncSearchControl(this.searchTerm);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['searchTerm']) {
      this.syncSearchControl(this.searchTerm);
    }
  }

  ngDoCheck(): void {
    if (this.searchTerm !== this.lastSearchTerm) {
      this.syncSearchControl(this.searchTerm);
    }
  }

  ngAfterContentInit(): void {
    this.syncSearchControlIfChanged();
  }

  ngAfterContentChecked(): void {
    this.syncSearchControlIfChanged();
  }

  ngAfterViewInit(): void {
    this.syncSearchControlIfChanged();
  }

  ngAfterViewChecked(): void {
    this.syncSearchControlIfChanged();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
  }

  get filteredTasks(): Task[] {
    const search = this.searchTerm.trim().toLowerCase();

    return this.tasks.filter(task => {
      const matchesStatus =
        this.statusFilter === 'All' ||
        task.status === this.statusFilter;

      const matchesPriority =
        this.priorityFilter === 'All' ||
        task.priority === this.priorityFilter;

      const matchesSearch =
        !search ||
        task.title.toLowerCase().includes(search) ||
        task.description.toLowerCase().includes(search);

      return matchesStatus && matchesPriority && matchesSearch;
    });
  }

  get completedTaskCount(): number {
    return this.tasks.filter(
      task => task.status === 'Completed'
    ).length;
  }

  setStatusFilter(value: string): void {
    switch (value) {
      case 'All':
      case 'Pending':
      case 'In Progress':
      case 'Completed':
        this.statusFilter = value;
        this.statusFilterChanged.emit(value);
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
        this.priorityFilterChanged.emit(value);
        break;
    }
  }

  setSearchTerm(value: string): void {
    this.searchTermChanged.emit(value);
  }

  selectTask(task: Task): void {
    this.taskSelected.emit(task);
  }

  requestCompletion(task: Task): void {
    this.taskCompleted.emit(task);
  }

  requestDeletion(task: Task): void {
    this.taskDeleted.emit(task.id);
  }

  requestEdit(task: Task): void {
    this.taskEditRequested.emit(task);
  }

  private syncSearchControlIfChanged(): void {
    if (this.searchTerm !== this.lastSearchTerm) {
      this.syncSearchControl(this.searchTerm);
    }
  }

  private syncSearchControl(value: string): void {
    this.lastSearchTerm = value;
    if (this.searchControl.value !== value) {
      this.searchControl.setValue(value, { emitEvent: false });
    }
  }
}