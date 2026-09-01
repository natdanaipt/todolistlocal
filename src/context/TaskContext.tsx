import React, { createContext, useContext, useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { Task, CategoryId, StatusFilter, SortOption, SubTask, RecurringType } from '../types/task';
import { loadTasksFromStorage, saveTasksToStorage } from '../utils/storage';
import { scheduleTaskNotification, cancelTaskNotification } from '../utils/notifications';
import { triggerSuccessHaptic, triggerDeleteHaptic, triggerLightHaptic } from '../utils/haptics';

export interface UndoItem {
  task: Task;
  index: number;
}

interface TaskContextType {
  tasks: Task[];
  filteredTasks: Task[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: CategoryId;
  setSelectedCategory: (category: CategoryId) => void;
  statusFilter: StatusFilter;
  setStatusFilter: (status: StatusFilter) => void;
  sortOption: SortOption;
  setSortOption: (option: SortOption) => void;
  addTask: (newTaskData: Omit<Task, 'id' | 'createdAt' | 'completed'>) => Promise<void>;
  updateTask: (task: Task) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleTaskCompleted: (id: string) => Promise<void>;
  toggleSubTaskCompleted: (taskId: string, subtaskId: string) => Promise<void>;
  undoDelete: () => Promise<void>;
  pendingUndo: UndoItem | null;
  stats: {
    total: number;
    completed: number;
    pending: number;
    overdue: number;
    completionPercentage: number;
    weeklyCompleted: number;
  };
  isLoading: boolean;
}

const isOverdue = (task: Task): boolean => {
  if (!task.dueDate || task.completed) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(task.dueDate);
  due.setHours(0, 0, 0, 0);
  return due < today;
};

// ข้อมูลตัวอย่างเริ่มต้น (Initial Mock Data)
const INITIAL_DEMO_TASKS: Task[] = [
  {
    id: 'demo-1',
    title: 'Complete Mobile App Assignment for Professor',
    note: 'Submit full Todo App with Reanimated transitions, swipe to delete, notifications, and dark mode.',
    priority: 'high',
    category: 'study',
    completed: false,
    dueDate: new Date().toISOString().split('T')[0],
    dueTime: '23:59',
    subtasks: [
      { id: 'st-1', title: 'Implement Reanimated UI', completed: true },
      { id: 'st-2', title: 'Add Priority & Category badges', completed: true },
      { id: 'st-3', title: 'Verify iOS & Android build configurations', completed: false },
    ],
    createdAt: new Date().toISOString(),
    recurring: 'none',
  },
  {
    id: 'demo-2',
    title: 'ทำงานภาษาอังกฤษให้เสร็จภายในวันนี้',
    note: 'Complete English homework assignment before midnight submission.',
    priority: 'high',
    category: 'work',
    completed: false,
    dueDate: new Date().toISOString().split('T')[0],
    dueTime: '18:00',
    subtasks: [
      { id: 'st-201', title: 'Write English essay outline', completed: true },
      { id: 'st-202', title: 'Review grammar and vocabulary', completed: false },
    ],
    createdAt: new Date().toISOString(),
    recurring: 'none',
  },
  {
    id: 'demo-3',
    title: 'Buy Groceries & Weekly Meal Prep',
    note: 'Organic vegetables, chicken breast, coffee beans, and green tea.',
    priority: 'medium',
    category: 'shopping',
    completed: false,
    dueDate: new Date(Date.now() - 86400000).toISOString().split('T')[0], // Overdue
    dueTime: '15:30',
    subtasks: [
      { id: 'st-6', title: 'Buy Fresh Produce', completed: false },
      { id: 'st-7', title: 'Buy Snacks', completed: false },
    ],
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    recurring: 'weekly',
  },
  {
    id: 'demo-4',
    title: 'ล้างจานให้แม่',
    note: 'ทำความสะอาดจานชามในครัวให้เรียบร้อยช่วงเย็น',
    priority: 'medium',
    category: 'work',
    completed: false,
    dueDate: new Date().toISOString().split('T')[0],
    dueTime: '18:00',
    subtasks: [],
    createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
    recurring: 'daily',
  },
  {
    id: 'demo-5',
    title: 'Design Dark & Light Theme System',
    note: 'Ensure optimal contrast ratio and high quality typography.',
    priority: 'medium',
    category: 'work',
    completed: true,
    dueDate: new Date().toISOString().split('T')[0],
    dueTime: '18:00',
    subtasks: [
      { id: 'st-4', title: 'Setup ThemeContext provider', completed: true },
      { id: 'st-5', title: 'Add dynamic status bar styling', completed: true },
    ],
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    recurring: 'none',
  },
  {
    id: 'demo-6',
    title: 'Morning Workout Routine',
    note: '30 minutes cardio + stretching',
    priority: 'medium',
    category: 'health',
    completed: false,
    dueDate: new Date().toISOString().split('T')[0],
    dueTime: '07:00',
    subtasks: [],
    createdAt: new Date(Date.now() - 3600000 * 10).toISOString(),
    recurring: 'daily',
  },
];

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export const TaskProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortOption, setSortOption] = useState<SortOption>('dueDate');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [pendingUndo, setPendingUndo] = useState<UndoItem | null>(null);
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      const storedTasks = await loadTasksFromStorage();
      
      // ปรับปรุงเงื่อนไข: หากไม่มีข้อมูล หรือใน Storage มีข้อมูลว่างเปล่าให้ดึง INITIAL_DEMO_TASKS ทันที
      if (storedTasks && storedTasks.length > 0) {
        const migrated = storedTasks.map((t: any) => ({
          ...t,
          recurring: t.recurring || 'none',
        }));
        setTasks(migrated);
      } else {
        setTasks(INITIAL_DEMO_TASKS);
        await saveTasksToStorage(INITIAL_DEMO_TASKS);
      }
      setIsLoading(false);
    };
    init();
  }, []);

  const updateTasksState = async (newTasks: Task[]) => {
    setTasks(newTasks);
    await saveTasksToStorage(newTasks);
  };

  const addTask = async (newTaskData: Omit<Task, 'id' | 'createdAt' | 'completed'>) => {
    triggerLightHaptic();
    let notificationId: string | undefined;

    if (newTaskData.dueDate) {
      notificationId = await scheduleTaskNotification(
        newTaskData.title,
        newTaskData.note || 'Your task is due now!',
        newTaskData.dueDate,
        newTaskData.dueTime
      );
    }

    const newTask: Task = {
      ...newTaskData,
      id: 'task_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      completed: false,
      createdAt: new Date().toISOString(),
      notificationId,
    };

    const updatedTasks = [newTask, ...tasks];
    await updateTasksState(updatedTasks);
  };

  const updateTask = async (updatedTask: Task) => {
    triggerLightHaptic();
    if (updatedTask.notificationId) {
      await cancelTaskNotification(updatedTask.notificationId);
    }
    let newNotificationId: string | undefined = undefined;
    if (updatedTask.dueDate && !updatedTask.completed) {
      newNotificationId = await scheduleTaskNotification(
        updatedTask.title,
        updatedTask.note || 'Your task is due now!',
        updatedTask.dueDate,
        updatedTask.dueTime
      );
    }
    const taskWithNotif = { ...updatedTask, notificationId: newNotificationId };
    const updatedTasks = tasks.map((t) => (t.id === updatedTask.id ? taskWithNotif : t));
    await updateTasksState(updatedTasks);
  };

  const deleteTask = async (id: string) => {
    triggerDeleteHaptic();
    const taskIndex = tasks.findIndex((t) => t.id === id);
    const taskToDelete = tasks[taskIndex];
    if (!taskToDelete) return;

    if (taskToDelete.notificationId) {
      await cancelTaskNotification(taskToDelete.notificationId);
    }

    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    setPendingUndo({ task: taskToDelete, index: taskIndex });
    undoTimerRef.current = setTimeout(() => {
      setPendingUndo(null);
    }, 5000);

    const updatedTasks = tasks.filter((t) => t.id !== id);
    await updateTasksState(updatedTasks);
  };

  const undoDelete = async () => {
    if (!pendingUndo) return;
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    setPendingUndo(null);
    triggerLightHaptic();

    const { task, index } = pendingUndo;
    const newTasks = [...tasks];
    newTasks.splice(index, 0, task);
    await updateTasksState(newTasks);
  };

  const toggleTaskCompleted = async (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;

    const isNowCompleted = !task.completed;
    if (isNowCompleted) {
      triggerSuccessHaptic();
      if (task.notificationId) await cancelTaskNotification(task.notificationId);

      if (task.recurring !== 'none' && task.dueDate) {
        const currentDue = new Date(task.dueDate);
        const daysToAdd = task.recurring === 'daily' ? 1 : 7;
        currentDue.setDate(currentDue.getDate() + daysToAdd);
        const newDueDateStr = currentDue.toISOString().split('T')[0];

        const recurringTask: Task = {
          ...task,
          id: 'task_' + Date.now() + '_r',
          completed: false,
          dueDate: newDueDateStr,
          createdAt: new Date().toISOString(),
          subtasks: task.subtasks.map((st) => ({ ...st, completed: false })),
        };

        const updatedTasks = tasks.map((t) =>
          t.id === id ? { ...t, completed: true, subtasks: t.subtasks.map((st) => ({ ...st, completed: true })) } : t
        );
        await updateTasksState([recurringTask, ...updatedTasks]);
        return;
      }
    } else {
      triggerLightHaptic();
    }

    const updatedTasks = tasks.map((t) => {
      if (t.id === id) {
        return {
          ...t,
          completed: isNowCompleted,
          subtasks: t.subtasks.map((st) => ({ ...st, completed: isNowCompleted })),
        };
      }
      return t;
    });

    await updateTasksState(updatedTasks);
  };

  const toggleSubTaskCompleted = async (taskId: string, subtaskId: string) => {
    triggerLightHaptic();
    const updatedTasks = tasks.map((t) => {
      if (t.id === taskId) {
        const updatedSubtasks = t.subtasks.map((st) =>
          st.id === subtaskId ? { ...st, completed: !st.completed } : st
        );
        const allCompleted = updatedSubtasks.length > 0 && updatedSubtasks.every((st) => st.completed);
        return {
          ...t,
          subtasks: updatedSubtasks,
          completed: allCompleted ? true : t.completed,
        };
      }
      return t;
    });
    await updateTasksState(updatedTasks);
  };

  const filteredTasks = useMemo(() => {
    return tasks
      .filter((t) => {
        const matchesQuery =
          t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (t.note && t.note.toLowerCase().includes(searchQuery.toLowerCase()));

        const matchesCategory = selectedCategory === 'all' || t.category === selectedCategory;

        let matchesStatus = true;
        if (statusFilter === 'pending') matchesStatus = !t.completed;
        else if (statusFilter === 'completed') matchesStatus = t.completed;
        else if (statusFilter === 'overdue') matchesStatus = isOverdue(t);

        return matchesQuery && matchesCategory && matchesStatus;
      })
      .sort((a, b) => {
        if (sortOption === 'priority') {
          const w = { high: 3, medium: 2, low: 1 };
          return w[b.priority] - w[a.priority];
        }
        if (sortOption === 'dueDate') {
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        }
        if (sortOption === 'alphabetical') return a.title.localeCompare(b.title);
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [tasks, searchQuery, selectedCategory, statusFilter, sortOption]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const pending = tasks.filter((t) => !t.completed).length;
    const overdue = tasks.filter((t) => isOverdue(t)).length;
    const completionPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weeklyCompleted = tasks.filter((t) => t.completed && new Date(t.createdAt) >= weekAgo).length;

    return { total, completed, pending, overdue, completionPercentage, weeklyCompleted };
  }, [tasks]);

  return (
    <TaskContext.Provider
      value={{
        tasks,
        filteredTasks,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        statusFilter,
        setStatusFilter,
        sortOption,
        setSortOption,
        addTask,
        updateTask,
        deleteTask,
        toggleTaskCompleted,
        toggleSubTaskCompleted,
        undoDelete,
        pendingUndo,
        stats,
        isLoading,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = (): TaskContextType => {
  const context = useContext(TaskContext);
  if (!context) throw new Error('useTasks must be used within a TaskProvider');
  return context;
};

export { isOverdue };