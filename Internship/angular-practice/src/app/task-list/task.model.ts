export interface Task {
  id: number;
  title: string;
  description: string;
  status: 'Pending' | 'In Progress' | 'Completed';
  priority: 'Low' | 'Medium' | 'High';
  startDate?: string;
  dueDate?: string;
  tags?: string[];
}

export type TaskDraft = Pick<
  Task,
  'title' | 'description' | 'priority' | 'status'
> & {
  startDate?: string;
  dueDate?: string;
  tags?: string[];
};
