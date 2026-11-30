import {
  addTask,
  deleteTask,
  deriveTaskCounts,
  filterAndSortTasks,
  importTasks,
  readStoredTasks,
  updateTask
} from './taskModel.js';

const STORAGE_KEY = 'task-tracker-tasks-v1';

const SAMPLE_TASK_SOURCES = [
  './data/sample-tasks.json'
];

const form = document.querySelector('.task-form');
const guidance = document.getElementById('form-guidance');
const announcement = document.getElementById('task-announcement');
const groupsContainer = document.querySelector('.task-groups');
const emptyState = document.getElementById('empty-state');
const searchInput = document.getElementById('task-search');
const statusFilter = document.getElementById('status-filter');
const sortSelect = document.getElementById('task-sort');
const priorityFilter = document.getElementById('priority-filter');
const categoryFilter = document.getElementById('category-filter');
const clearFiltersButton = document.getElementById('clear-filters');
const resetButton = document.getElementById('reset-tasks');
const importButton = document.getElementById('import-tasks');
const importStatus = document.getElementById('import-status');
const titleInput = document.getElementById('task-title');
const titleError = document.getElementById('title-error');

const groupLists = new Map(
  [...document.querySelectorAll('.task-group')].map((group) => [
    group.dataset.taskGroup,
    {
      element: group,
      list: group.querySelector('.task-list'),
      count: group.querySelector('.group-count')
    }
  ])
);

const statusLabels = {
  todo: 'To Do',
  'in-progress': 'In Progress',
  'in-review': 'In Review',
  completed: 'Completed'
};

let tasks = [];
let editingTaskId = null;
let isImporting = false;

const submitButton = form.querySelector('button[type="submit"]');

function announce(message) {
  if (announcement) announcement.textContent = message;
}

function validateTitle() {
  const normalizedTitle = titleInput.value.trim();
  const isInvalid = titleInput.value.length > 0
    && (normalizedTitle.length < 3 || normalizedTitle.length > 80);

  if (isInvalid) {
    const message = 'Enter a title with 3 to 80 non-space characters.';
    titleInput.setCustomValidity(message);
    titleInput.setAttribute('aria-invalid', 'true');
    titleError.textContent = message;
    titleError.hidden = false;
    return false;
  }

  titleInput.setCustomValidity('');
  titleInput.removeAttribute('aria-invalid');
  titleError.hidden = true;
  titleError.textContent = '';
  return true;
}

function setImportState(state, message) {
  if (!importStatus) return;
  importStatus.hidden = !message;
  importStatus.textContent = message || '';
  importStatus.className = `import-status${state ? ` is-${state}` : ''}`;
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch (error) {
    announce(`Your change is active, but could not be saved in this browser: ${error.message}`);
    return false;
  }
}

function todayKey() {
  const today = new Date();

  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
  ].join('-');
}

function formatDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

function element(tagName, className, text) {
  const node = document.createElement(tagName);

  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;

  return node;
}

function createTaskCard(task) {
  const isCompleted = task.status === 'completed';
  const isOverdue = !isCompleted && task.dueDate < todayKey();
  const statusText = isCompleted
    ? statusLabels.completed
    : isOverdue
      ? 'Overdue — Pending'
      : statusLabels[task.status];

  const item = document.createElement('li');
  const card = element('article', 'task-card');

  card.dataset.taskId = task.id;

  if (isCompleted) card.classList.add('task-card-completed');
  if (isOverdue) card.classList.add('task-card-overdue');

  const main = element('div', 'task-main');
  const titleRow = element('div', 'task-title-row');

  titleRow.append(
    element('h4', '', task.title),
    element(
      'span',
      `status status-${isCompleted ? 'completed' : isOverdue ? 'overdue' : 'pending'}`,
      statusText
    )
  );

  main.append(
    titleRow,
    element('p', 'task-description', task.description)
  );

  const details = element('div', 'task-details');

  const due = element('span');
  due.append(element('strong', '', 'Due: '));

  const time = element('time', '', formatDate(task.dueDate));
  time.dateTime = task.dueDate;

  due.append(time);

  const priority = element('span');
  priority.append(element('strong', '', 'Priority: '));
  priority.append(
    element(
      'span',
      `priority priority-${task.priority}`,
      task.priority[0].toUpperCase() + task.priority.slice(1)
    )
  );

  const category = element('span');
  category.append(element('strong', '', 'Category: '));
  category.append(
    element(
      'span',
      'category-tag',
      task.category[0].toUpperCase() + task.category.slice(1)
    )
  );

  details.append(due, priority, category);
  main.append(details);

  const actions = element('div', 'task-actions');
  actions.setAttribute('aria-label', `Actions for ${task.title}`);

  const completeButton = element(
    'button',
    'button button-small button-complete',
    isCompleted ? 'Reopen' : 'Mark Complete'
  );

  completeButton.type = 'button';
  completeButton.classList.add('task-complete');
  completeButton.setAttribute(
    'aria-label',
    isCompleted ? `Reopen ${task.title}` : `Mark ${task.title} complete`
  );

  const editButton = element(
    'button',
    'button button-small button-quiet task-edit',
    'Edit'
  );
  editButton.type = 'button';
  editButton.setAttribute('aria-label', `Edit ${task.title}`);

  const deleteButton = element(
    'button',
    'button button-small button-delete',
    'Delete'
  );

  deleteButton.type = 'button';
  deleteButton.classList.add('task-delete');

  actions.append(editButton, completeButton, deleteButton);
  card.append(main, actions);
  item.append(card);

  return item;
}

function updateSummary() {
  const counts = deriveTaskCounts(tasks);

  const values = {
    '.summary-total strong': counts.total,
    '.summary-pending strong': counts.pending,
    '.summary-completed strong': counts.completed,
    '.summary-overdue strong': counts.overdue
  };

  Object.entries(values).forEach(([selector, value]) => {
    const node = document.querySelector(selector);
    if (node) node.textContent = String(value);
  });

  const progress = document.querySelector('.progress-panel progress');
  const progressText = document.querySelector('.progress-copy p');
  const percentage = document.querySelector('.progress-copy strong');

  const percent = counts.total
    ? Math.round((counts.completed / counts.total) * 100)
    : 0;

  if (progress) {
    progress.max = Math.max(counts.total, 1);
    progress.value = counts.completed;
    progress.textContent = `${percent}%`;
  }

  if (progressText) {
    progressText.textContent =
      `${counts.completed} of ${counts.total} tasks completed`;
  }

  if (percentage) {
    percentage.textContent = `${percent}%`;
  }
}

function render() {
  const visibleTasks = filterAndSortTasks(tasks, {
    status: statusFilter.value,
    priority: priorityFilter.value,
    category: categoryFilter.value,
    search: searchInput.value,
    sort: sortSelect.value
  });

  const taskGroup = groupLists.get('all');
  taskGroup.list.replaceChildren(...visibleTasks.map(createTaskCard));
  taskGroup.count.textContent =
    `${visibleTasks.length} ${visibleTasks.length === 1 ? 'task' : 'tasks'}`;
  taskGroup.element.hidden = visibleTasks.length === 0;

  const listTotal = document.querySelector('#task-list .task-total');

  if (listTotal) {
    listTotal.textContent =
      `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`;
  }

  if (emptyState) {
    emptyState.hidden = visibleTasks.length > 0;

    const message = emptyState.querySelector('p');

    if (message) {
      message.textContent = tasks.length
        ? 'No tasks match your search and filters. Clear filters to see all tasks.'
        : 'There are no tasks here yet. Add a task to get started.';
    }
  }

  updateSummary();
}

function persistAndRender() {
  const saved = saveTasks();
  render();
  return saved;
}

function dispatchTaskEvent(name, detail) {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}

// Create or update a task
form.addEventListener('submit', (event) => {
  event.preventDefault();

  const normalizedTitle = titleInput.value.trim();
  if (!validateTitle()) {
    guidance.textContent = titleError.textContent;
    titleInput.focus();
    return;
  }

  if (!form.reportValidity()) return;

  const fields = new FormData(form);

  const taskData = {
    title: normalizedTitle,
    description: String(fields.get('task-description') || '').trim(),
    dueDate: fields.get('due-date'),
    priority: fields.get('priority'),
    category: fields.get('category')
  };

  try {
    if (editingTaskId) {
      const id = editingTaskId;

      tasks = updateTask(tasks, id, taskData);
      const saved = persistAndRender();

      dispatchTaskEvent(
        'tasktracker:task-updated',
        tasks.find((task) => task.id === id)
      );

      guidance.textContent = saved
        ? 'Task updated successfully.'
        : 'Task updated for this session, but could not be saved in this browser.';
      editingTaskId = null;
      document.getElementById('add-task-heading').textContent = 'Add a new task';
    } else {
      tasks = addTask(tasks, taskData);
      const saved = persistAndRender();

      dispatchTaskEvent(
        'tasktracker:task-created',
        tasks[tasks.length - 1]
      );

      guidance.textContent = saved
        ? 'Task added successfully.'
        : 'Task added for this session, but could not be saved in this browser.';
    }

    form.reset();
    submitButton.textContent = 'Add Task';

  } catch (error) {
    guidance.textContent = error.message;
  }
});

// Reset form and exit edit mode
form.addEventListener('reset', () => {
  editingTaskId = null;
  submitButton.textContent = 'Add Task';
  document.getElementById('add-task-heading').textContent = 'Add a new task';
  titleInput.setCustomValidity('');
  titleInput.removeAttribute('aria-invalid');
  titleError.hidden = true;
  titleError.textContent = '';
});

titleInput.addEventListener('input', validateTitle);
titleInput.addEventListener('blur', validateTitle);

async function fetchTaskFile(url) {
  const response = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' }
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: Failed to load ${url}.`);
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error(`Invalid JSON format in ${url}.`);
  }

  if (!Array.isArray(data)) {
    throw new Error(`Expected an array of tasks in ${url}.`);
  }

  return data;
}

if (importButton) {
  importButton.addEventListener('click', async () => {
    if (isImporting) return;

    isImporting = true;
    importButton.disabled = true;
    importButton.textContent = 'Importing...';
    setImportState('loading', 'Fetching sample tasks...');

    try {
      const results = await Promise.allSettled(
        SAMPLE_TASK_SOURCES.map((url) => fetchTaskFile(url))
      );

      // Extract only the arrays from fulfilled promises
      const fulfilledDatasets = results
        .filter((result) => result.status === 'fulfilled')
        .map((result) => result.value);

      const failedCount = results.length - fulfilledDatasets.length;

      if (fulfilledDatasets.length === 0) {
        const firstReason = results[0]?.reason?.message || 'All JSON sources failed to load.';
        throw new Error(firstReason);
      }

      const combinedRecords = fulfilledDatasets.flat();

      const {
        tasks: updatedTasks,
        importedCount,
        invalidCount,
        duplicateCount
      } = importTasks(tasks, combinedRecords);
      tasks = updatedTasks;

      const saved = persistAndRender();
      dispatchTaskEvent('tasktracker:state-loaded', tasks);

      let message = importedCount > 0
        ? `Successfully imported ${importedCount} sample ${importedCount === 1 ? 'task' : 'tasks'}.`
        : invalidCount > 0
          ? `No tasks were imported because ${invalidCount} invalid ${invalidCount === 1 ? 'record was' : 'records were'} skipped.`
          : duplicateCount > 0
            ? 'Sample tasks are already imported; duplicate records were skipped.'
            : 'No sample task records were found.';

      if (!saved) {
        message += ' Imported tasks are active for this session but could not be saved in this browser.';
      }

      if (failedCount > 0) {
        message += ` (${failedCount} file failed to load.)`;
      }
      if (importedCount > 0 && invalidCount > 0) {
        message += ` ${invalidCount} invalid ${invalidCount === 1 ? 'record was' : 'records were'} skipped.`;
      }
      if (importedCount > 0 && duplicateCount > 0) {
        message += ` ${duplicateCount} duplicate ${duplicateCount === 1 ? 'record was' : 'records were'} skipped.`;
      }

      setImportState('success', message);
      announce(message);
    } catch (error) {
      setImportState('error', `Import failed: ${error.message}`);
      announce(`Import failed: ${error.message}`);
    } finally {
      isImporting = false;
      importButton.disabled = false;
      importButton.textContent = 'Import Sample Tasks';
    }
  });
}

// Reset all tasks and leave the task tracker empty
if (resetButton) {
  resetButton.addEventListener('click', () => {
    if (tasks.length === 0) {
      announce('There are no tasks to reset.');
      return;
    }

    const confirmed = confirm(
      'Are you sure you want to delete all tasks? This action cannot be undone.'
    );

    if (!confirmed) return;

    tasks = [];

    form.reset();
    editingTaskId = null;
    setImportState('', '');

    guidance.textContent = 'All tasks have been deleted.';
    submitButton.textContent = 'Add Task';

    const saved = persistAndRender();

    // Synchronize the Kanban board with the empty task list.
    dispatchTaskEvent('tasktracker:state-loaded', tasks);

    if (saved) {
      announce('All tasks have been deleted successfully.');
      guidance.textContent = 'All tasks have been deleted.';
    } else {
      announce('All tasks were cleared for this session, but could not be saved in this browser.');
      guidance.textContent = 'Tasks were cleared for this session but could not be saved in this browser.';
    }
  });
}

function beginEditingTask(task) {
  if (!task) return;

  editingTaskId = task.id;

  form.elements.namedItem('task-title').value = task.title;
  form.elements.namedItem('task-description').value = task.description;
  form.elements.namedItem('due-date').value = task.dueDate;
  form.elements.namedItem('priority').value = task.priority;
  form.elements.namedItem('category').value = task.category;

  submitButton.textContent = 'Update Task';
  document.getElementById('add-task-heading').textContent = 'Edit task';

  form.scrollIntoView({ behavior: 'smooth' });
  titleInput.focus({ preventScroll: true });
}

window.addEventListener('tasktracker:edit-request', ({ detail }) => {
  beginEditingTask(tasks.find((item) => item.id === detail.id));
});

// Delete a task from the Kanban board
window.addEventListener('tasktracker:delete-request', ({ detail }) => {
  const task = tasks.find((item) => item.id === detail.id);

  if (!task) return;

  if (!confirm(`Are you sure you want to delete "${task.title}"?`)) {
    return;
  }

  tasks = deleteTask(tasks, detail.id);
  const saved = persistAndRender();

  dispatchTaskEvent(
    'tasktracker:task-deleted',
    { id: detail.id }
  );

  announce(saved
    ? `${task.title} deleted.`
    : `${task.title} deleted for this session, but could not be saved in this browser.`);
});

// Search, filtering and sorting
searchInput.addEventListener('input', render);
statusFilter.addEventListener('change', render);
sortSelect.addEventListener('change', render);
priorityFilter.addEventListener('change', render);
categoryFilter.addEventListener('change', render);

clearFiltersButton.addEventListener('click', () => {
  statusFilter.value = 'all';
  searchInput.value = '';
  sortSelect.value = 'dueDate';
  priorityFilter.value = 'all';
  categoryFilter.value = 'all';

  render();
  announce('Filters cleared.');
});

// Complete or delete tasks from the task list
groupsContainer.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  const card = button?.closest('.task-card');
  const id = card?.dataset.taskId;

  if (!button || !id) return;

  try {
    if (button.classList.contains('task-complete')) {
      const task = tasks.find((item) => item.id === id);
      const nextStatus = task.status === 'completed' ? 'todo' : 'completed';
      tasks = updateTask(tasks, id, { status: nextStatus });

      const saved = persistAndRender();

      if (saved) {
        announce(
          nextStatus === 'completed'
            ? `${task.title} marked complete.`
            : `${task.title} reopened.`
        );
      }

      dispatchTaskEvent(
        'tasktracker:app-status',
        { id, status: nextStatus }
      );

    } else if (button.classList.contains('task-edit')) {
      beginEditingTask(tasks.find((task) => task.id === id));

    } else if (button.classList.contains('task-delete')) {
      const task = tasks.find((item) => item.id === id);
      if (!confirm(`Are you sure you want to delete "${task.title}"?`)) return;

      tasks = deleteTask(tasks, id);

      const saved = persistAndRender();

      announce(saved
        ? `${task.title} deleted.`
        : `${task.title} deleted for this session, but could not be saved in this browser.`);

      dispatchTaskEvent(
        'tasktracker:task-deleted',
        { id }
      );
    }

  } catch (error) {
    announce(`Could not update task: ${error.message}`);
  }
});

// Update task status from the Kanban board
window.addEventListener('tasktracker:kanban-status', ({ detail }) => {
  if (!detail || !tasks.some((task) => task.id === detail.id)) return;

  const currentTask = tasks.find((task) => task.id === detail.id);

  if (currentTask.status === detail.status) return;

  try {
    tasks = updateTask(tasks, detail.id, { status: detail.status });

    const saved = persistAndRender();

    if (saved) {
      announce(
        `${currentTask.title} moved to ${detail.status.replace('-', ' ')}.`
      );
    }

  } catch (error) {
    announce(`Could not save the task status: ${error.message}`);
  }
});

// Load saved tasks from Local Storage
try {
  const stored = readStoredTasks(localStorage.getItem(STORAGE_KEY));

  tasks = stored.tasks;

  if (stored.recovered) {
    announce(
      'Saved task data was invalid, so the sample task list has been restored.'
    );
  }

} catch (error) {
  tasks = readStoredTasks(null).tasks;

  announce(
    `Browser storage is unavailable; changes will not persist. ${error.message}`
  );
}

// Initial render
render();
dispatchTaskEvent('tasktracker:state-loaded', tasks);