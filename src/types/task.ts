export type Priority = 'high' | 'medium' | 'low';

export type CategoryId = 'all' | 'work' | 'personal' | 'study' | 'shopping' | 'health' | 'finance' | 'general';

export type RecurringType = 'none' | 'daily' | 'weekly';

export interface Category {
  id: CategoryId;
  label: string;
  iconName: string;
  color: string;
  lightBg: string;
  darkBg: string;
}

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  note?: string;
  priority: Priority;
  category: CategoryId;
  completed: boolean;
  dueDate?: string; // ISO date string (YYYY-MM-DD)
  dueTime?: string; // HH:mm format
  subtasks: SubTask[];
  createdAt: string;
  notificationId?: string;
  recurring: RecurringType;
}

export type StatusFilter = 'all' | 'pending' | 'completed' | 'overdue';
export type SortOption = 'dueDate' | 'priority' | 'createdAt' | 'alphabetical';
