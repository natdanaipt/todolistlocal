import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  TouchableWithoutFeedback,
} from 'react-native';
import { Task } from '../types/task';
import { useTheme } from '../context/ThemeContext';
import { useTasks, isOverdue } from '../context/TaskContext';
import { useFonts } from '../context/FontContext';
import { CATEGORIES } from '../constants/categories';
import {
  X,
  Edit3,
  Trash2,
  Calendar,
  CheckCircle2,
  Circle,
  FileText,
  AlertCircle,
  RefreshCw,
} from 'lucide-react-native';

interface TaskDetailModalProps {
  task: Task | null;
  visible: boolean;
  onClose: () => void;
  onEdit: (task: Task) => void;
}

const PRIORITY_COLORS: Record<string, string> = {
  high: '#EF4444',
  medium: '#F59E0B',
  low: '#10B981',
};

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  task,
  visible,
  onClose,
  onEdit,
}) => {
  const { colors, isDark } = useTheme();
  const { fontsLoaded, fonts } = useFonts();
  const { toggleSubTaskCompleted, deleteTask, toggleTaskCompleted } = useTasks();

  if (!task) return null;

  const categoryConfig = CATEGORIES.find((c) => c.id === task.category) || CATEGORIES[0];
  const completedCount = task.subtasks.filter((st) => st.completed).length;
  const totalSubtasks = task.subtasks.length;
  const subtaskPct = totalSubtasks > 0 ? completedCount / totalSubtasks : 0;
  const priorityColor = PRIORITY_COLORS[task.priority];
  const taskIsOverdue = isOverdue(task);

  const handleDelete = async () => {
    await deleteTask(task.id);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={[styles.overlay, { backgroundColor: colors.modalOverlay }]}>
          <TouchableWithoutFeedback>
            <View style={[styles.sheet, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
              {/* Handle */}
              <View style={[styles.handle, { backgroundColor: colors.inputBorder }]} />

              {/* Header */}
              <View style={styles.header}>
                <View style={styles.headerLeft}>
                  {/* Priority dot */}
                  <View style={[styles.priorityDot, { backgroundColor: priorityColor }]} />
                  <View style={[styles.catPill, { backgroundColor: isDark ? categoryConfig.darkBg : categoryConfig.lightBg }]}>
                    <Text style={[styles.catText, { color: categoryConfig.color, fontFamily: fontsLoaded ? fonts.sans.bold : undefined }]}>
                      {categoryConfig.label}
                    </Text>
                  </View>
                  {taskIsOverdue && (
                    <View style={[styles.overduePill, { backgroundColor: colors.dangerLight }]}>
                      <AlertCircle size={11} color={colors.danger} />
                      <Text style={[styles.overdueText, { color: colors.danger, fontFamily: fontsLoaded ? fonts.sans.bold : undefined }]}>
                        OVERDUE
                      </Text>
                    </View>
                  )}
                  {task.recurring !== 'none' && (
                    <View style={[styles.recurPill, { backgroundColor: colors.primaryLight }]}>
                      <RefreshCw size={10} color={colors.primary} />
                      <Text style={[styles.recurText, { color: colors.primary, fontFamily: fontsLoaded ? fonts.sans.bold : undefined }]}>
                        {task.recurring === 'daily' ? 'Daily' : 'Weekly'}
                      </Text>
                    </View>
                  )}
                </View>

                <View style={styles.headerActions}>
                  <TouchableOpacity
                    onPress={() => { onClose(); onEdit(task); }}
                    style={[styles.actionBtn, { backgroundColor: colors.primaryLight }]}
                  >
                    <Edit3 size={15} color={colors.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleDelete}
                    style={[styles.actionBtn, { backgroundColor: colors.dangerLight }]}
                  >
                    <Trash2 size={15} color={colors.danger} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={onClose}
                    style={[styles.actionBtn, { backgroundColor: colors.surface }]}
                  >
                    <X size={15} color={colors.textSecondary} />
                  </TouchableOpacity>
                </View>
              </View>

              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
                {/* Title — SERIF for impact */}
                <Text style={[styles.title, { color: colors.text, fontFamily: fontsLoaded ? fonts.serif.bold : undefined }]}>
                  {task.title}
                </Text>

                {/* Priority label */}
                <View style={styles.priorityRow}>
                  <View style={[styles.priorityBadge, { backgroundColor: `${priorityColor}18`, borderColor: `${priorityColor}40` }]}>
                    <View style={[styles.priorityDot2, { backgroundColor: priorityColor }]} />
                    <Text style={[styles.priorityLabel, { color: priorityColor, fontFamily: fontsLoaded ? fonts.sans.bold : undefined }]}>
                      {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority
                    </Text>
                  </View>
                </View>

                {/* Due Date */}
                {task.dueDate && (
                  <View style={[styles.infoBox, { backgroundColor: colors.surface }]}>
                    <Calendar size={15} color={taskIsOverdue ? colors.danger : colors.primary} />
                    <Text style={[styles.infoText, { color: taskIsOverdue ? colors.danger : colors.text, fontFamily: fontsLoaded ? fonts.sans.medium : undefined }]}>
                      Due: {task.dueDate}{task.dueTime ? ` at ${task.dueTime}` : ''}
                    </Text>
                  </View>
                )}

                {/* Sub-tasks Checklist */}
                {totalSubtasks > 0 && (
                  <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                      <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: fontsLoaded ? fonts.sans.bold : undefined }]}>
                        Sub-tasks
                      </Text>
                      <Text style={[styles.sectionCount, { color: subtaskPct === 1 ? colors.success : colors.primary, fontFamily: fontsLoaded ? fonts.sans.extrabold : undefined }]}>
                        {completedCount}/{totalSubtasks} done
                      </Text>
                    </View>

                    {/* Progress bar */}
                    <View style={[styles.progressTrack, { backgroundColor: colors.surface }]}>
                      <View style={[
                        styles.progressFill,
                        {
                          width: `${subtaskPct * 100}%`,
                          backgroundColor: subtaskPct === 1 ? colors.success : colors.primary,
                        },
                      ]} />
                    </View>

                    {/* Checklist items */}
                    <View style={styles.checklistItems}>
                      {task.subtasks.map((st) => (
                        <TouchableOpacity
                          key={st.id}
                          onPress={() => toggleSubTaskCompleted(task.id, st.id)}
                          activeOpacity={0.7}
                          style={[styles.checklistRow, { borderColor: colors.cardBorder, backgroundColor: colors.inputBg }]}
                        >
                          {st.completed
                            ? <CheckCircle2 size={17} color={colors.success} />
                            : <Circle size={17} color={colors.textMuted} />
                          }
                          <Text style={[
                            styles.checklistText,
                            {
                              color: st.completed ? colors.textMuted : colors.text,
                              fontFamily: fontsLoaded ? fonts.sans.medium : undefined,
                              textDecorationLine: st.completed ? 'line-through' : 'none',
                            },
                          ]}>
                            {st.title}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                )}

                {/* Notes */}
                {task.note?.trim().length ? (
                  <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                      <FileText size={14} color={colors.textSecondary} />
                      <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: fontsLoaded ? fonts.sans.bold : undefined }]}>
                        Notes
                      </Text>
                    </View>
                    <View style={[styles.noteBox, { backgroundColor: colors.surface }]}>
                      <Text style={[styles.noteText, { color: colors.textSecondary, fontFamily: fontsLoaded ? fonts.sans.regular : undefined }]}>
                        {task.note}
                      </Text>
                    </View>
                  </View>
                ) : null}
              </ScrollView>

              {/* Toggle Complete Button */}
              <TouchableOpacity
                onPress={() => { toggleTaskCompleted(task.id); onClose(); }}
                activeOpacity={0.85}
                style={[
                  styles.toggleBtn,
                  { backgroundColor: task.completed ? colors.surface : colors.success },
                ]}
              >
                <CheckCircle2 size={19} color={task.completed ? colors.textSecondary : '#fff'} />
                <Text style={[
                  styles.toggleBtnText,
                  {
                    color: task.completed ? colors.text : '#fff',
                    fontFamily: fontsLoaded ? fonts.sans.bold : undefined,
                  },
                ]}>
                  {task.completed ? 'Mark as Pending' : 'Mark as Complete ✓'}
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingHorizontal: 20,
    paddingBottom: 24,
    maxHeight: '85%',
    borderWidth: 1,
    gap: 14,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
    flexWrap: 'wrap',
  },
  priorityDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  catPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  catText: {
    fontSize: 11,
  },
  overduePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
  },
  overdueText: {
    fontSize: 9,
    letterSpacing: 0.4,
  },
  recurPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
  },
  recurText: {
    fontSize: 9,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    gap: 14,
    paddingBottom: 4,
  },
  title: {
    fontSize: 22,
    lineHeight: 30,
  },
  priorityRow: {
    flexDirection: 'row',
  },
  priorityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
  },
  priorityDot2: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  priorityLabel: {
    fontSize: 13,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
  },
  infoText: {
    fontSize: 13,
  },
  section: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  sectionTitle: {
    fontSize: 14,
  },
  sectionCount: {
    fontSize: 13,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    borderRadius: 3,
  },
  checklistItems: {
    gap: 8,
  },
  checklistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 11,
    borderRadius: 11,
    borderWidth: 1,
  },
  checklistText: {
    flex: 1,
    fontSize: 14,
  },
  noteBox: {
    padding: 12,
    borderRadius: 12,
  },
  noteText: {
    fontSize: 14,
    lineHeight: 20,
  },
  toggleBtn: {
    flexDirection: 'row',
    height: 50,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  toggleBtnText: {
    fontSize: 15,
  },
});
