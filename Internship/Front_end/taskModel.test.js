import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addTask,
  deleteTask,
  deriveTaskCounts,
  filterAndSortTasks,
  findTask,
  importTasks,
  readStoredTasks,
  sampleTasks,
  updateTask
} from './taskModel.js';

const fixedNow = new Date('2026-11-23T12:00:00.000Z');

test('task operations add, find, update and delete without mutating input arrays', () => {
  const initialTasks = sampleTasks.map((task) => ({ ...task }));
  const addedTasks = addTask(initialTasks, {
    id: 'new-task',
    title: 'Build reusable model',
    description: 'Implement task CRUD operations.',
    dueDate: '2026-11-25',
    priority: 'high',
    category: 'study'
  }, fixedNow);

  assert.equal(initialTasks.length, 5);
  assert.equal(findTask(addedTasks, 'new-task').createdAt, fixedNow.toISOString());

  const completedTasks = updateTask(addedTasks, 'new-task', { status: 'completed' }, fixedNow);
  assert.equal(findTask(completedTasks, 'new-task').status, 'completed');
  assert.equal(findTask(addedTasks, 'new-task').status, 'todo');

  const remainingTasks = deleteTask(completedTasks, 'new-task');
  assert.equal(findTask(remainingTasks, 'new-task'), undefined);
  assert.throws(() => updateTask(remainingTasks, 'missing', { status: 'completed' }), RangeError);
});

test('filter and sort compose without changing the source order', () => {
  const tasks = sampleTasks.map((task) => ({ ...task }));
  const sourceIds = tasks.map((task) => task.id);
  const results = filterAndSortTasks(tasks, {
    status: 'pending',
    sort: 'priority'
  });

  assert.deepEqual(results.map((task) => task.id), [
    'submit-project-proposal',
    'complete-html-assignment',
    'plan-weekly-schedule',
    'review-css-flexbox'
  ]);
  assert.deepEqual(tasks.map((task) => task.id), sourceIds);
});

test('filtering combines status, priority, category and case-insensitive title/description search', () => {
  const results = filterAndSortTasks(sampleTasks, {
    status: 'pending',
    priority: 'high',
    category: 'study',
    search: 'HTML'
  });

  assert.deepEqual(results.map((task) => task.id), ['complete-html-assignment']);
  assert.deepEqual(filterAndSortTasks(sampleTasks, { search: 'STUDY' }), []);
});

test('creation-date sorting is newest first and task IDs cannot be duplicated', () => {
  const results = filterAndSortTasks(sampleTasks, { sort: 'createdAt' });
  assert.equal(results[0].id, 'complete-html-assignment');
  assert.throws(() => addTask(sampleTasks, {
    ...sampleTasks[0],
    title: 'Duplicate identity'
  }, fixedNow), /unique/);
  assert.throws(() => addTask([], {
    title: 'x'.repeat(81),
    description: '',
    dueDate: '2026-11-25',
    priority: 'high',
    category: 'study'
  }, fixedNow), /3 and 80/);
});

test('repeated imports deduplicate records with and without source IDs and skip invalid records', () => {
  const records = [
    { id: 21, title: 'Imported work', priority: 'High', status: 'Completed' },
    { title: 'Imported without ID', description: 'Stable repeat import' },
    { title: 'x' }
  ];
  const firstImport = importTasks([], records, fixedNow);
  const secondImport = importTasks(firstImport.tasks, records, fixedNow);

  assert.equal(firstImport.importedCount, 2);
  assert.equal(firstImport.invalidCount, 1);
  assert.equal(firstImport.duplicateCount, 0);
  assert.equal(secondImport.importedCount, 0);
  assert.equal(secondImport.invalidCount, 1);
  assert.equal(secondImport.duplicateCount, 2);
  assert.equal(secondImport.tasks.length, 2);
});

test('counts completed and overdue tasks using the supplied current date', () => {
  assert.deepEqual(deriveTaskCounts(sampleTasks, fixedNow), {
    total: 5,
    completed: 1,
    pending: 4,
    overdue: 3
  });
});

test('malformed or invalid stored data recovers to independent sample copies', () => {
  const malformed = readStoredTasks('{bad json');
  const invalidDate = readStoredTasks(JSON.stringify([
    { ...sampleTasks[0], dueDate: '2026-02-31' }
  ]));
  const invalidTimestamp = readStoredTasks(JSON.stringify([
    { ...sampleTasks[0], createdAt: 'not-a-timestamp' }
  ]));
  const duplicateIds = readStoredTasks(JSON.stringify([sampleTasks[0], sampleTasks[0]]));
  const missing = readStoredTasks(null);

  assert.equal(malformed.recovered, true);
  assert.equal(invalidDate.recovered, true);
  assert.equal(invalidTimestamp.recovered, true);
  assert.equal(duplicateIds.recovered, true);
  assert.equal(missing.recovered, false);
  assert.equal(malformed.tasks.length, sampleTasks.length);
  malformed.tasks[0].title = 'Changed locally';
  assert.notEqual(sampleTasks[0].title, 'Changed locally');
});
