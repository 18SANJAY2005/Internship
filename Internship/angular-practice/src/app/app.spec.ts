import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the task tracker heading', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Task Tracker');
  });

  it('passes parent-owned tasks to the list and handles child selection and completion events', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelectorAll('.task-card')).toHaveLength(app.tasks.length);

    const viewDetailsButton = compiled.querySelector<HTMLButtonElement>(
      '[aria-label="View details for Practise TypeScript"]',
    );
    if (!viewDetailsButton) {
      throw new Error('Task selection button was not rendered');
    }
    viewDetailsButton.click();
    fixture.detectChanges();

    expect(compiled.querySelector('.selected-task h2')?.textContent).toContain(
      'Practise TypeScript',
    );

    const completionButton = compiled.querySelector<HTMLButtonElement>(
      '[aria-label="Mark Practise TypeScript as completed"]',
    );
    if (!completionButton) {
      throw new Error('Task completion button was not rendered');
    }
    completionButton.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(app.tasks.find((task) => task.id === 2)?.status).toBe('Completed');
    expect(compiled.querySelector('.selected-task-meta')?.textContent).toContain('Completed');
    expect(
      compiled.querySelector<HTMLButtonElement>('[aria-label="Practise TypeScript is completed"]')
        ?.disabled,
    ).toBe(true);
  });

  it('handles task-entry submission and displays the newly selected task', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const title = compiled.querySelector<HTMLInputElement>('#task-title');
    const description = compiled.querySelector<HTMLTextAreaElement>('#task-description');
    const priority = compiled.querySelector<HTMLSelectElement>('#task-priority');
    const form = compiled.querySelector<HTMLFormElement>('.task-entry form');
    if (!title || !description || !priority || !form) {
      throw new Error('Task entry form was not rendered');
    }

    title.value = '  Review templates  ';
    description.value = 'Check conditional rendering';
    priority.value = 'High';
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    await fixture.whenStable();

    const createdTask = app.tasks[app.tasks.length - 1];
    expect(createdTask).toEqual({
      id: 4,
      title: 'Review templates',
      description: 'Check conditional rendering',
      priority: 'High',
      status: 'Pending',
    });
    expect(compiled.querySelector('.selected-task h2')?.textContent).toContain('Review templates');
    expect(compiled.querySelector('.task-cards')?.textContent).toContain('Review templates');
  });

  it('loads a task into the entry form and updates it through the service', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const editButton = compiled.querySelector<HTMLButtonElement>(
      '[aria-label="Edit Practise TypeScript"]',
    );
    if (!editButton) {
      throw new Error('Edit button was not rendered');
    }

    editButton.click();
    fixture.detectChanges();

    const title = compiled.querySelector<HTMLInputElement>('#task-title');
    const description = compiled.querySelector<HTMLTextAreaElement>('#task-description');
    const priority = compiled.querySelector<HTMLSelectElement>('#task-priority');
    const form = compiled.querySelector<HTMLFormElement>('.task-entry form');
    if (!title || !description || !priority || !form) {
      throw new Error('Task entry edit form was not rendered');
    }

    expect(title.value).toBe('Practise TypeScript');
    expect(compiled.querySelector('#task-entry-heading')?.textContent).toContain('Edit task');

    title.value = 'Practise Angular';
    description.value = 'Use standalone components';
    priority.value = 'High';
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(app.tasks.find((task) => task.id === 2)).toEqual({
      id: 2,
      title: 'Practise Angular',
      description: 'Use standalone components',
      status: 'Pending',
      priority: 'High',
    });
    expect(compiled.querySelector('.task-cards')?.textContent).toContain('Practise Angular');
  });

  it('cancels editing without changing the task', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const editButton = compiled.querySelector<HTMLButtonElement>(
      '[aria-label="Edit Practise TypeScript"]',
    );
    if (!editButton) {
      throw new Error('Edit button was not rendered');
    }

    editButton.click();
    fixture.detectChanges();

    const title = compiled.querySelector<HTMLInputElement>('#task-title');
    const cancelButton = Array.from(
      compiled.querySelectorAll<HTMLButtonElement>('button'),
    ).find((button) => button.textContent?.trim() === 'Cancel');
    if (!title || !cancelButton) {
      throw new Error('Edit cancel controls were not rendered');
    }

    title.value = 'Unsaved task title';
    cancelButton.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(app.editingTask).toBeNull();
    expect(app.tasks.find((task) => task.id === 2)?.title).toBe('Practise TypeScript');
    expect(compiled.querySelector('#task-entry-heading')?.textContent).toContain('Add a task');
  });
});
