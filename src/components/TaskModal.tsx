import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Task, Priority, CategoryId, SubTask, RecurringType } from '../types/task';
import { CATEGORIES } from '../constants/categories';
import { useTheme } from '../context/ThemeContext';
import { useTasks } from '../context/TaskContext';
import {
  X,
  Plus,
  Trash2,
  Calendar,
  Clock,
  Check,
  RefreshCw,
  AlignLeft,
  AlertCircle,
  AlertTriangle,
  ArrowDown,
} from 'lucide-react-native';

interface TaskModalProps {
  visible: boolean;
  onClose: () => void;
  taskToEdit?: Task | null;
}

const PRIORITY_CONFIG: Record<Priority, { label: string; color: string; icon: any }> = {
  high: { label: 'High', color: '#EF4444', icon: AlertCircle },
  medium: { label: 'Medium', color: '#F59E0B', icon: AlertTriangle },
  low: { label: 'Low', color: '#10B981', icon: ArrowDown },
};

const RECURRING_OPTIONS: { label: string; value: RecurringType }[] = [
  { label: 'None', value: 'none' },
  { label: 'Daily', value: 'daily' },
  { label: 'Weekly', value: 'weekly' },
];

export const TaskModal: React.FC<TaskModalProps> = ({ visible, onClose, taskToEdit }) => {
  const { colors, isDark } = useTheme();
  const { addTask, updateTask } = useTasks();

  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [category, setCategory] = useState<CategoryId>('work');
  const [dueDate, setDueDate] = useState<string>('');
  const [dueTime, setDueTime] = useState<string>('');
  const [subtasks, setSubtasks] = useState<Omit<SubTask, 'id'>[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [recurring, setRecurring] = useState<RecurringType>('none');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  useEffect(() => {
    if (taskToEdit) {
      setTitle(taskToEdit.title);
      setNote(taskToEdit.note || '');
      setPriority(taskToEdit.priority);
      setCategory(taskToEdit.category);
      setDueDate(taskToEdit.dueDate || '');
      setDueTime(taskToEdit.dueTime || '');
      setSubtasks(taskToEdit.subtasks.map((st) => ({ title: st.title, completed: st.completed })));
      setRecurring(taskToEdit.recurring || 'none');
    } else {
      setTitle('');
      setNote('');
      setPriority('medium');
      setCategory('work');
      setDueDate(new Date().toISOString().split('T')[0]);
      setDueTime('18:00');
      setSubtasks([]);
      setRecurring('none');
    }
  }, [taskToEdit, visible]);

  const handleAddSubtask = () => {
    if (!newSubtaskTitle.trim()) return;
    setSubtasks([...subtasks, { title: newSubtaskTitle.trim(), completed: false }]);
    setNewSubtaskTitle('');
  };

  const handleRemoveSubtask = (index: number) => {
    setSubtasks(subtasks.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!title.trim()) return;
    const formattedSubtasks: SubTask[] = subtasks.map((st, i) => ({
      id: `st_${Date.now()}_${i}`,
      title: st.title,
      completed: st.completed,
    }));

    if (taskToEdit) {
      await updateTask({
        ...taskToEdit,
        title: title.trim(),
        note: note.trim(),
        priority,
        category,
        dueDate: dueDate || undefined,
        dueTime: dueTime || undefined,
        subtasks: formattedSubtasks,
        recurring,
      });
    } else {
      await addTask({
        title: title.trim(),
        note: note.trim(),
        priority,
        category,
        dueDate: dueDate || undefined,
        dueTime: dueTime || undefined,
        subtasks: formattedSubtasks,
        recurring,
      });
    }
    onClose();
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setDueDate(selectedDate.toISOString().split('T')[0]);
    }
  };

  const onTimeChange = (event: any, selectedDate?: Date) => {
    setShowTimePicker(false);
    if (selectedDate) {
      const h = String(selectedDate.getHours()).padStart(2, '0');
      const m = String(selectedDate.getMinutes()).padStart(2, '0');
      setDueTime(`${h}:${m}`);
    }
  };

  const pcfg = PRIORITY_CONFIG[priority];
  const PIcon = pcfg.icon;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={[styles.overlay, { backgroundColor: colors.modalOverlay }]}>
            <TouchableWithoutFeedback>
              <View style={[styles.sheet, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
                {/* Handle bar */}
                <View style={[styles.handleBar, { backgroundColor: colors.inputBorder }]} />

                {/* Header */}
                <View style={styles.sheetHeader}>
                  <Text style={[styles.sheetTitle, { color: colors.text }]}>
                    {taskToEdit ? 'Edit Task' : 'New Task'}
                  </Text>
                  <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: colors.surface }]}>
                    <X size={17} color={colors.textSecondary} />
                  </TouchableOpacity>
                </View>

                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
                  {/* Title */}
                  <Text style={[styles.label, { color: colors.textSecondary }]}>Task Title *</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
                    placeholder="What needs to be done?"
                    placeholderTextColor={colors.textMuted}
                    value={title}
                    onChangeText={setTitle}
                    autoFocus
                  />

                  {/* Priority */}
                  <Text style={[styles.label, { color: colors.textSecondary }]}>Priority</Text>
                  <View style={styles.priorityRow}>
                    {(['high', 'medium', 'low'] as Priority[]).map((p) => {
                      const cfg = PRIORITY_CONFIG[p];
                      const Icon = cfg.icon;
                      const isSelected = priority === p;
                      return (
                        <TouchableOpacity
                          key={p}
                          onPress={() => setPriority(p)}
                          style={[
                            styles.priorityBtn,
                            {
                              borderColor: isSelected ? cfg.color : colors.inputBorder,
                              backgroundColor: isSelected
                                ? `${cfg.color}18`
                                : colors.surface,
                            },
                          ]}
                        >
                          <Icon size={15} color={cfg.color} />
                          <Text style={[styles.priorityBtnText, { color: isSelected ? cfg.color : colors.textSecondary }]}>
                            {cfg.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  {/* Category */}
                  <Text style={[styles.label, { color: colors.textSecondary }]}>Category</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catRow}>
                    {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => {
                      const isSelected = category === cat.id;
                      return (
                        <TouchableOpacity
                          key={cat.id}
                          onPress={() => setCategory(cat.id)}
                          style={[
                            styles.catChip,
                            {
                              borderColor: isSelected ? cat.color : colors.inputBorder,
                              backgroundColor: isSelected
                                ? (isDark ? cat.darkBg : cat.lightBg)
                                : colors.surface,
                            },
                          ]}
                        >
                          <Text style={[styles.catChipText, { color: isSelected ? cat.color : colors.textSecondary }]}>
                            {cat.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>

                  {/* Due Date & Time — cross-platform */}
                  <Text style={[styles.label, { color: colors.textSecondary }]}>Due Date & Time</Text>
                  <View style={styles.dateRow}>
                    {Platform.OS === 'web' ? (
                      // ── Web: native HTML date/time inputs ──
                      <>
                        <View style={[styles.dateBtn, { backgroundColor: colors.surface, borderColor: colors.inputBorder }]}>
                          <Calendar size={15} color={colors.primary} />
                          <input
                            type="date"
                            value={dueDate}
                            onChange={(e: any) => setDueDate(e.target.value)}
                            style={{
                              border: 'none',
                              background: 'transparent',
                              color: colors.text as string,
                              fontSize: 13,
                              fontWeight: '500',
                              outline: 'none',
                              flex: 1,
                              cursor: 'pointer',
                            }}
                          />
                        </View>
                        <View style={[styles.dateBtn, { backgroundColor: colors.surface, borderColor: colors.inputBorder }]}>
                          <Clock size={15} color={colors.primary} />
                          <input
                            type="time"
                            value={dueTime}
                            onChange={(e: any) => setDueTime(e.target.value)}
                            style={{
                              border: 'none',
                              background: 'transparent',
                              color: colors.text as string,
                              fontSize: 13,
                              fontWeight: '500',
                              outline: 'none',
                              flex: 1,
                              cursor: 'pointer',
                            }}
                          />
                        </View>
                      </>
                    ) : (
                      // ── iOS / Android: native DateTimePicker ──
                      <>
                        <TouchableOpacity
                          onPress={() => setShowDatePicker(true)}
                          style={[styles.dateBtn, { backgroundColor: colors.surface, borderColor: colors.inputBorder }]}
                        >
                          <Calendar size={15} color={colors.primary} />
                          <Text style={[styles.dateBtnText, { color: colors.text }]}>
                            {dueDate || 'Select Date'}
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => setShowTimePicker(true)}
                          style={[styles.dateBtn, { backgroundColor: colors.surface, borderColor: colors.inputBorder }]}
                        >
                          <Clock size={15} color={colors.primary} />
                          <Text style={[styles.dateBtnText, { color: colors.text }]}>
                            {dueTime || 'Select Time'}
                          </Text>
                        </TouchableOpacity>
                      </>
                    )}
                  </View>

                  {showDatePicker && Platform.OS !== 'web' && (
                    <DateTimePicker
                      value={dueDate ? new Date(dueDate) : new Date()}
                      mode="date"
                      display="default"
                      onChange={onDateChange}
                    />
                  )}
                  {showTimePicker && Platform.OS !== 'web' && (
                    <DateTimePicker
                      value={new Date()}
                      mode="time"
                      display="default"
                      onChange={onTimeChange}
                    />
                  )}

                  {/* Recurring */}
                  <Text style={[styles.label, { color: colors.textSecondary }]}>
                    Repeat <RefreshCw size={12} color={colors.textMuted} />
                  </Text>
                  <View style={styles.recurRow}>
                    {RECURRING_OPTIONS.map((opt) => {
                      const isSelected = recurring === opt.value;
                      return (
                        <TouchableOpacity
                          key={opt.value}
                          onPress={() => setRecurring(opt.value)}
                          style={[
                            styles.recurBtn,
                            {
                              borderColor: isSelected ? colors.primary : colors.inputBorder,
                              backgroundColor: isSelected ? colors.primaryLight : colors.surface,
                            },
                          ]}
                        >
                          <Text style={[styles.recurBtnText, { color: isSelected ? colors.primary : colors.textSecondary }]}>
                            {opt.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  {/* Sub-tasks */}
                  <Text style={[styles.label, { color: colors.textSecondary }]}>
                    Sub-tasks ({subtasks.length})
                  </Text>
                  <View style={styles.subtaskInputRow}>
                    <TextInput
                      style={[styles.input, { flex: 1, backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
                      placeholder="Add a sub-task..."
                      placeholderTextColor={colors.textMuted}
                      value={newSubtaskTitle}
                      onChangeText={setNewSubtaskTitle}
                      onSubmitEditing={handleAddSubtask}
                    />
                    <TouchableOpacity
                      onPress={handleAddSubtask}
                      style={[styles.addBtn, { backgroundColor: colors.primary }]}
                    >
                      <Plus size={18} color="#fff" />
                    </TouchableOpacity>
                  </View>
                  {subtasks.map((st, i) => (
                    <View key={i} style={[styles.subtaskRow, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
                      <Text style={[styles.subtaskText, { color: colors.text }]} numberOfLines={1}>
                        · {st.title}
                      </Text>
                      <TouchableOpacity onPress={() => handleRemoveSubtask(i)}>
                        <Trash2 size={15} color={colors.danger} />
                      </TouchableOpacity>
                    </View>
                  ))}

                  {/* Notes */}
                  <Text style={[styles.label, { color: colors.textSecondary }]}>Notes</Text>
                  <TextInput
                    style={[styles.textArea, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
                    placeholder="Extra details or links..."
                    placeholderTextColor={colors.textMuted}
                    multiline
                    numberOfLines={3}
                    value={note}
                    onChangeText={setNote}
                  />
                </ScrollView>

                {/* Save Button */}
                <TouchableOpacity
                  onPress={handleSave}
                  disabled={!title.trim()}
                  style={[styles.saveBtn, { backgroundColor: title.trim() ? colors.primary : colors.inputBorder }]}
                >
                  <Check size={20} color="#fff" strokeWidth={2.5} />
                  <Text style={styles.saveBtnText}>{taskToEdit ? 'Save Changes' : 'Create Task'}</Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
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
    paddingBottom: 20,
    maxHeight: '93%',
    borderWidth: 1,
    gap: 10,
  },
  handleBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 4,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    gap: 8,
    paddingBottom: 8,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: 6,
  },
  input: {
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 13,
    fontSize: 14,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1.5,
    gap: 5,
  },
  priorityBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  catRow: {
    gap: 8,
    paddingVertical: 2,
  },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  catChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  dateRow: {
    flexDirection: 'row',
    gap: 8,
  },
  dateBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    gap: 8,
  },
  dateBtnText: {
    fontSize: 13,
    fontWeight: '500',
  },
  recurRow: {
    flexDirection: 'row',
    gap: 8,
  },
  recurBtn: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 1.5,
  },
  recurBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  subtaskInputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  addBtn: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  subtaskText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
  textArea: {
    height: 76,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    fontSize: 13,
    textAlignVertical: 'top',
  },
  saveBtn: {
    flexDirection: 'row',
    height: 50,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
    elevation: 3,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
});
