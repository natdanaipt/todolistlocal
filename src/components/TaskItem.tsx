import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { Task } from '../types/task';
import { useTheme } from '../context/ThemeContext';
import { useTasks, isOverdue } from '../context/TaskContext';
import { useFonts } from '../context/FontContext';
import { CATEGORIES } from '../constants/categories';
import {
  Check,
  Calendar,
  Trash2,
  ChevronRight,
  FileText,
  AlertCircle,
  RefreshCw,
} from 'lucide-react-native';

interface TaskItemProps {
  task: Task;
  onPress: (task: Task) => void;
}

const PRIORITY_COLORS: Record<string, string> = {
  high: '#EF4444',
  medium: '#F59E0B',
  low: '#10B981',
};

export const TaskItem: React.FC<TaskItemProps> = ({ task, onPress }) => {
  const { colors, isDark } = useTheme();
  const { fontsLoaded, fonts } = useFonts();
  const { toggleTaskCompleted, deleteTask } = useTasks();

  const categoryConfig = CATEGORIES.find((c) => c.id === task.category) || CATEGORIES[7];
  const priorityColor = PRIORITY_COLORS[task.priority];
  const taskIsOverdue = isOverdue(task);

  // Swipe gesture
  const translateX = useSharedValue(0);
  const cardOpacity = useSharedValue(1);

  // Checkbox bounce animation
  const checkScale = useSharedValue(task.completed ? 1 : 0);

  const handleToggle = () => {
    checkScale.value = withSequence(
      withSpring(1.4, { damping: 5 }),
      withSpring(1, { damping: 8 })
    );
    toggleTaskCompleted(task.id);
  };

  const triggerDelete = (id: string) => deleteTask(id);

  const panGesture = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .onUpdate((event) => {
      if (event.translationX < 0) {
        translateX.value = Math.max(event.translationX, -110);
      }
    })
    .onEnd((event) => {
      if (event.translationX < -80) {
        translateX.value = withTiming(-500, { duration: 260 }, () => {
          cardOpacity.value = withTiming(0, { duration: 150 });
        });
        runOnJS(triggerDelete)(task.id);
      } else {
        translateX.value = withSpring(0, { damping: 15 });
      }
    });

  const rCardStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    opacity: cardOpacity.value,
  }));

  const rCheckStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  const completedCount = task.subtasks.filter((st) => st.completed).length;
  const totalSubtasks = task.subtasks.length;
  const subtaskPct = totalSubtasks > 0 ? completedCount / totalSubtasks : 0;

  return (
    <View style={styles.rowWrapper}>
      {/* Swipe-left delete hint */}
      <View style={[styles.deleteHint, { backgroundColor: colors.danger }]}>
        <Trash2 size={20} color="#fff" />
        <Text style={styles.deleteHintText}>Delete</Text>
      </View>

      <GestureDetector gesture={panGesture}>
        <Animated.View style={rCardStyle}>
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() => onPress(task)}
            style={[
              styles.card,
              {
                backgroundColor: task.completed
                  ? isDark ? 'rgba(255,255,255,0.03)' : '#FAFAFA'
                  : colors.card,
                borderBottomColor: colors.cardBorder,
              },
            ]}
          >
            {/* Left priority stripe */}
            <View style={[styles.priorityStripe, { backgroundColor: priorityColor }]} />

            {/* Checkbox */}
            <TouchableOpacity
              onPress={handleToggle}
              activeOpacity={0.7}
              style={[
                styles.checkbox,
                {
                  borderColor: task.completed ? priorityColor : colors.inputBorder,
                  backgroundColor: task.completed ? priorityColor : 'transparent',
                },
              ]}
            >
              <Animated.View style={rCheckStyle}>
                {task.completed && <Check size={13} color="#fff" strokeWidth={3} />}
              </Animated.View>
            </TouchableOpacity>

            {/* Content */}
            <View style={styles.content}>
              {/* Meta row: category + badges */}
              <View style={styles.metaRow}>
                <Text style={[
                  styles.categoryLabel,
                  { color: categoryConfig.color, fontFamily: fontsLoaded ? fonts.sans.bold : undefined },
                ]}>
                  {categoryConfig.label.toUpperCase()}
                </Text>

                {taskIsOverdue && (
                  <View style={[styles.badge, { backgroundColor: colors.dangerLight }]}>
                    <AlertCircle size={10} color={colors.danger} />
                    <Text style={[styles.badgeText, { color: colors.danger, fontFamily: fontsLoaded ? fonts.sans.bold : undefined }]}>
                      OVERDUE
                    </Text>
                  </View>
                )}

                {task.recurring !== 'none' && (
                  <View style={[styles.badge, { backgroundColor: colors.primaryLight }]}>
                    <RefreshCw size={10} color={colors.primary} />
                    <Text style={[styles.badgeText, { color: colors.primary, fontFamily: fontsLoaded ? fonts.sans.bold : undefined }]}>
                      {task.recurring === 'daily' ? 'Daily' : 'Weekly'}
                    </Text>
                  </View>
                )}
              </View>

              {/* Title — SANS semibold, strike-through when done */}
              <Text
                style={[
                  styles.title,
                  {
                    color: task.completed ? colors.textMuted : colors.text,
                    fontFamily: fontsLoaded ? fonts.sans.semibold : undefined,
                    textDecorationLine: task.completed ? 'line-through' : 'none',
                  },
                ]}
                numberOfLines={2}
              >
                {task.title}
              </Text>

              {/* Footer row */}
              <View style={styles.footerRow}>
                {task.dueDate && (
                  <View style={styles.footerItem}>
                    <Calendar size={11} color={taskIsOverdue ? colors.danger : colors.textMuted} />
                    <Text style={[
                      styles.footerText,
                      {
                        color: taskIsOverdue ? colors.danger : colors.textMuted,
                        fontFamily: fontsLoaded ? fonts.sans.medium : undefined,
                      },
                    ]}>
                      {task.dueDate}{task.dueTime ? ` · ${task.dueTime}` : ''}
                    </Text>
                  </View>
                )}

                {task.note?.trim().length ? (
                  <View style={styles.footerItem}>
                    <FileText size={11} color={colors.textMuted} />
                  </View>
                ) : null}
              </View>

              {/* Subtask mini-progress bar (only when subtasks exist) */}
              {totalSubtasks > 0 && (
                <View style={styles.subtaskProgress}>
                  <View style={[styles.subtaskTrack, { backgroundColor: colors.surface }]}>
                    <View
                      style={[
                        styles.subtaskFill,
                        {
                          backgroundColor: subtaskPct === 1 ? colors.success : colors.primary,
                          width: `${subtaskPct * 100}%`,
                        },
                      ]}
                    />
                  </View>
                  <Text style={[
                    styles.subtaskCount,
                    {
                      color: subtaskPct === 1 ? colors.success : colors.primary,
                      fontFamily: fontsLoaded ? fonts.sans.bold : undefined,
                    },
                  ]}>
                    {completedCount}/{totalSubtasks}
                  </Text>
                </View>
              )}
            </View>

            <ChevronRight size={15} color={colors.textMuted} />
          </TouchableOpacity>
        </Animated.View>
      </GestureDetector>
    </View>
  );
};

const styles = StyleSheet.create({
  rowWrapper: {
    position: 'relative',
  },
  deleteHint: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingRight: 28,
    gap: 8,
  },
  deleteHintText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingRight: 14,
    gap: 12,
    borderBottomWidth: 1,
  },
  priorityStripe: {
    width: 4,
    alignSelf: 'stretch',
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    gap: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  categoryLabel: {
    fontSize: 10,
    letterSpacing: 0.8,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 9,
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 14,
    lineHeight: 20,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  footerText: {
    fontSize: 11,
  },
  subtaskProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 2,
  },
  subtaskTrack: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  subtaskFill: {
    height: 4,
    borderRadius: 2,
  },
  subtaskCount: {
    fontSize: 11,
    minWidth: 28,
    textAlign: 'right',
  },
});
