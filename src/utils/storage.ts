import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task } from '../types/task';

const TASKS_STORAGE_KEY = '@todolist_tasks_v1';
const THEME_STORAGE_KEY = '@todolist_theme_mode';

export const saveTasksToStorage = async (tasks: Task[]): Promise<void> => {
  try {
    const jsonValue = JSON.stringify(tasks);
    await AsyncStorage.setItem(TASKS_STORAGE_KEY, jsonValue);
  } catch (e) {
    console.error('Error saving tasks to AsyncStorage:', e);
  }
};

export const loadTasksFromStorage = async (): Promise<Task[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem(TASKS_STORAGE_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error('Error loading tasks from AsyncStorage:', e);
    return [];
  }
};

export const saveThemeModeToStorage = async (mode: 'system' | 'light' | 'dark'): Promise<void> => {
  try {
    await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch (e) {
    console.error('Error saving theme mode:', e);
  }
};

export const loadThemeModeFromStorage = async (): Promise<'system' | 'light' | 'dark'> => {
  try {
    const value = await AsyncStorage.getItem(THEME_STORAGE_KEY);
    if (value === 'light' || value === 'dark' || value === 'system') {
      return value;
    }
    return 'system';
  } catch (e) {
    console.error('Error loading theme mode:', e);
    return 'system';
  }
};
