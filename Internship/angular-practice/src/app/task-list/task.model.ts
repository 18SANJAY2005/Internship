export interface Task {
  id: number;
  title: string;
  description: string;
  status: 'Pending' | 'In Progress' | 'Completed';
  priority: 'Low' | 'Medium' | 'High';
}

export type TaskDraft = Pick<Task, 'title' | 'description' | 'priority'>;
