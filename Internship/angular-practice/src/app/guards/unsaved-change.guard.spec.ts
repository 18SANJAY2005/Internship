import { unsavedChangesGuard } from './unsaved-change.guard';

describe('unsavedChangesGuard', () => {
  it('allows navigation when there are no unsaved changes or submission is in progress', () => {
    expect(unsavedChangesGuard({
      canDeactivate: () => true,
    } as never, {} as never, {} as never, {} as never)).toBe(true);
  });

  it('asks the component before allowing navigation with unsaved changes', () => {
    expect(unsavedChangesGuard({
      canDeactivate: () => false,
    } as never, {} as never, {} as never, {} as never)).toBe(false);
  });
});
