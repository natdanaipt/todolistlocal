import React, { useState } from 'react';
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  View,
  FlatList,
  TouchableOpacity,
  ImageBackground,
  Platform,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { TaskProvider, useTasks } from './src/context/TaskContext';
import { FontProvider } from './src/context/FontContext';
import { Header } from './src/components/Header';
import { SearchBar } from './src/components/SearchBar';
import { StatusTabs } from './src/components/StatusTabs';
import { CategoryPicker } from './src/components/CategoryPicker';
import { TaskItem } from './src/components/TaskItem';
import { EmptyState } from './src/components/EmptyState';
import { TaskModal } from './src/components/TaskModal';
import { TaskDetailModal } from './src/components/TaskDetailModal';
import { UndoSnackbar } from './src/components/UndoSnackbar';
import { Task } from './src/types/task';
import { Plus } from 'lucide-react-native';

const BG_IMAGE = require('./assets/bg.jpg');

const MainApp: React.FC = () => {
  const { colors, isDark } = useTheme();
  const { filteredTasks, searchQuery, statusFilter } = useTasks();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [detailTask, setDetailTask] = useState<Task | null>(null);

  const handleOpenEdit = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
  };

  return (
    <ImageBackground
      source={BG_IMAGE}
      style={styles.bgImage}
      resizeMode="cover"
    >
      {/* Warm earthy overlay — light: soft sand wash, dark: deep warm brown tint */}
      <View
        style={[
          styles.overlay,
          {
            backgroundColor: isDark
              ? 'rgba(20, 12, 8, 0.65)'   // Dark: deep warm cocoa
              : 'rgba(245, 235, 220, 0.38)', // Light: barely-there sand
          },
        ]}
      />

      <SafeAreaView style={styles.safe}>
        <StatusBar
          barStyle={isDark ? 'light-content' : 'dark-content'}
          backgroundColor="transparent"
          translucent={Platform.OS === 'android'}
        />

        {/* Header: greeting + circular ring + stats — glass card */}
        <Header />

        {/* Search + Sort */}
        <SearchBar />

        {/* Status Tabs */}
        <StatusTabs />

        {/* Category Filter */}
        <CategoryPicker />

        {/* Task list inside glass container */}
        <View
          style={[
            styles.listContainer,
            {
              backgroundColor: colors.glassCard,
              borderColor: colors.glassBorder,
            },
          ]}
        >
          <FlatList
            data={filteredTasks}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TaskItem task={item} onPress={(t) => setDetailTask(t)} />
            )}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <EmptyState
                searchQuery={searchQuery}
                statusFilter={statusFilter}
                onAddTask={() => setIsModalOpen(true)}
              />
            }
          />
        </View>

        {/* FAB */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setIsModalOpen(true)}
          style={[styles.fab, { backgroundColor: colors.primary }]}
        >
          <Plus size={26} color="#fff" strokeWidth={2.5} />
        </TouchableOpacity>

        {/* Undo Snackbar */}
        <UndoSnackbar />

        {/* Modals */}
        <TaskModal visible={isModalOpen} onClose={handleCloseModal} taskToEdit={editingTask} />
        <TaskDetailModal
          visible={detailTask !== null}
          task={detailTask}
          onClose={() => setDetailTask(null)}
          onEdit={(t) => handleOpenEdit(t)}
        />
      </SafeAreaView>
    </ImageBackground>
  );
};

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <FontProvider>
        <ThemeProvider>
          <TaskProvider>
            <MainApp />
          </TaskProvider>
        </ThemeProvider>
      </FontProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  bgImage: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
  },
  safe: {
    flex: 1,
  },
  listContainer: {
    flex: 1,
    marginHorizontal: 16,
    marginTop: 10,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    // Subtle backdrop shadow
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
  },
  listContent: {
    paddingBottom: 20,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
  },
});
