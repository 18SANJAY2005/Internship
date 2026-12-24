import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaskList } from './task-list';
import { Task } from './task.model';

const sampleTasks: Task[] = [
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

describe('TaskList', () => {
  let component: TaskList;
  let fixture: ComponentFixture<TaskList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskList],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskList);
    component = fixture.componentInstance;
    fixture.componentRef.setInput(
      'tasks',
      sampleTasks.map((task) => ({ ...task })),
    );
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('initializes the search control from the searchTerm input', () => {
    fixture.componentRef.setInput('searchTerm', 'Angular');
    fixture.detectChanges();

    expect(component.searchControl.value).toBe('Angular');
  });

  it('synchronizes searchTerm changes through lifecycle checks', () => {
    component.searchTerm = 'Lifecycle';
    component.ngDoCheck();

    expect(component.searchControl.value).toBe('Lifecycle');
  });

  it('marks the component as destroyed', () => {
    component.ngOnDestroy();

    expect(component.destroyed).toBe(true);
  });

  it('shows loading and error states instead of the task list', () => {
    const loadingFixture = TestBed.createComponent(TaskList);
    loadingFixture.componentRef.setInput('tasks', sampleTasks);
    loadingFixture.detectChanges();
    const loadingContent = loadingFixture.nativeElement as HTMLElement;
    const searchInput = loadingContent.querySelector('#task-search');

    loadingFixture.componentRef.setInput('isLoading', true);
    loadingFixture.detectChanges();

    expect(loadingContent.querySelector('[role="status"]')?.textContent).toContain('Loading tasks');
    expect(loadingContent.querySelector('.task-cards')).toBeNull();
    expect(loadingContent.querySelector('#task-search')).toBe(searchInput);

    const errorFixture = TestBed.createComponent(TaskList);
    errorFixture.componentRef.setInput('tasks', sampleTasks);
    errorFixture.componentInstance.errorMessage = 'Unable to load tasks';
    errorFixture.detectChanges();
    const errorContent = errorFixture.nativeElement as HTMLElement;

    expect(errorContent.querySelector('[role="alert"]')?.textContent).toContain(
      'Unable to load tasks',
    );
    expect(errorContent.querySelector('.task-cards')).toBeNull();
  });

  it('shows the empty-task state when there are no tasks', () => {
    fixture.componentRef.setInput('tasks', []);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.empty-state')?.textContent).toContain(
      "You haven't created any tasks yet",
    );
  });

  it('debounces search input and emits only the latest distinct term', async () => {
    const emittedSearchTerms: string[] = [];
    component.searchTermChanged.subscribe(term => emittedSearchTerms.push(term));

    const element = fixture.nativeElement as HTMLElement;
    const input = element.querySelector<HTMLInputElement>('#task-search');
    if (!input) {
      throw new Error('Search input was not rendered');
    }

    input.value = 'Learn';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.value = 'Learn Angular';
    input.dispatchEvent(new Event('input', { bubbles: true }));

    await new Promise(resolve => setTimeout(resolve, 350));
    expect(emittedSearchTerms).toEqual(['Learn Angular']);

    input.dispatchEvent(new Event('input', { bubbles: true }));
    await new Promise(resolve => setTimeout(resolve, 350));
    expect(emittedSearchTerms).toEqual(['Learn Angular']);
  });

  it('shows all, pending, and completed tasks from the status filter', async () => {
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const statusSelect = compiled.querySelector<HTMLSelectElement>('#status-filter');
    if (!statusSelect) {
      throw new Error('Status filter was not rendered');
    }

    expect(compiled.querySelectorAll('.task-card')).toHaveLength(3);

    statusSelect.value = 'Pending';
    statusSelect.dispatchEvent(new Event('change', { bubbles: true }));
    await fixture.whenStable();
    expect(compiled.querySelectorAll('.task-card')).toHaveLength(1);
    expect(compiled.querySelector('.task-card h3')?.textContent).toContain('Practise TypeScript');

    statusSelect.value = 'Completed';
    statusSelect.dispatchEvent(new Event('change', { bubbles: true }));
    await fixture.whenStable();
    expect(compiled.querySelectorAll('.task-card')).toHaveLength(1);
    expect(compiled.querySelector('.task-card h3')?.textContent).toContain('Build Task List');

    statusSelect.value = 'All';
    statusSelect.dispatchEvent(new Event('change', { bubbles: true }));
    await fixture.whenStable();
    expect(compiled.querySelectorAll('.task-card')).toHaveLength(3);
  });

  it('filters tasks by status and priority together and shows an empty state when none match', async () => {
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const statusSelect = compiled.querySelector<HTMLSelectElement>('#status-filter');
    const prioritySelect = compiled.querySelector<HTMLSelectElement>('#priority-filter');
    if (!statusSelect || !prioritySelect) {
      throw new Error('Task filters were not rendered');
    }

    statusSelect.value = 'Pending';
    statusSelect.dispatchEvent(new Event('change', { bubbles: true }));
    prioritySelect.value = 'High';
    prioritySelect.dispatchEvent(new Event('change', { bubbles: true }));
    await fixture.whenStable();

    expect(compiled.querySelectorAll('.task-card')).toHaveLength(0);
    expect(compiled.querySelector('[role="status"]')?.textContent).toContain(
      'No tasks match these filters',
    );
  });

  it('emits selection and completion requests without mutating the input tasks', async () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const pendingTaskCard = Array.from(compiled.querySelectorAll<HTMLElement>('.task-card')).find(
      (card) => card.querySelector('h3')?.textContent === 'Practise TypeScript',
    );
    const selectionButton = pendingTaskCard?.querySelector<HTMLButtonElement>('.secondary-button');
    const completionButton = pendingTaskCard?.querySelector<HTMLButtonElement>(
      'button:not(.secondary-button)',
    );
    if (!pendingTaskCard || !selectionButton || !completionButton) {
      throw new Error('Pending task actions were not rendered');
    }

    let selectedTask: Task | undefined;
    let requestedCompletion: Task | undefined;
    component.taskSelected.subscribe((task) => (selectedTask = task));
    component.taskCompleted.subscribe((task) => (requestedCompletion = task));

    selectionButton.click();
    completionButton.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(selectedTask).toEqual(sampleTasks[1]);
    expect(requestedCompletion).toEqual(sampleTasks[1]);
    expect(sampleTasks[1].status).toBe('Pending');
  });

it('emits the task ID when deletion is requested', () => {
  let deletedTaskId: number | undefined;

  component.taskDeleted.subscribe(
    (id) => (deletedTaskId = id)
  );

  component.requestDeletion(sampleTasks[1]);

  expect(deletedTaskId).toBe(2);
});

});
