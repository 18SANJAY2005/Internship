import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const taskDatesValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const startDate = control.get('startDate')?.value as string | null;
  const dueDate = control.get('dueDate')?.value as string | null;

  if (startDate && dueDate && dueDate < startDate) {
    return { dueBeforeStart: true };
  }

  return null;
};
