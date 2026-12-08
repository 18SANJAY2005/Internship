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
      compiled.querySelector<HTMLButtonElement>(
        '[aria-label="Practise TypeScript is completed"]',
      )?.disabled,
    ).toBe(true);
  });
});
