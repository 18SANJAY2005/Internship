import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('creates the app shell and renders navigation', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(fixture.componentInstance).toBeTruthy();
    expect(element.querySelector('h1')?.textContent).toContain('Task Tracker');
    expect(element.querySelectorAll('nav a')).toHaveLength(2);
  });

  it('defines create, detail, edit and list route flows', () => {
    expect(routes.map(route => route.path)).toContain('tasks/new');
    expect(routes.map(route => route.path)).toContain('tasks/:id/edit');
    expect(routes.map(route => route.path)).toContain('tasks/:id');
    expect(routes.map(route => route.path)).toContain('tasks');
  });
});
