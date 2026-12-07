import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaskList } from './task-list';

describe('TaskList', () => {
  let component: TaskList;
  let fixture: ComponentFixture<TaskList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskList],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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

  it('marks a task completed from its button and disables the completed action', async () => {
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const pendingTaskCard = Array.from(compiled.querySelectorAll<HTMLElement>('.task-card')).find(
      (card) => card.querySelector('h3')?.textContent === 'Practise TypeScript',
    );
    const completionButton = pendingTaskCard?.querySelector<HTMLButtonElement>('button');
    if (!pendingTaskCard || !completionButton) {
      throw new Error('Pending task completion button was not rendered');
    }

    completionButton.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.tasks.find((task) => task.id === 2)?.status).toBe('Completed');
    expect(pendingTaskCard.querySelector<HTMLButtonElement>('button')?.disabled).toBe(true);
    expect(compiled.querySelector('.summary p')?.textContent).toContain('2 of 3 completed');
  });
});
