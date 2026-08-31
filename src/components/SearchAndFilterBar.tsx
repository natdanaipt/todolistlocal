import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useTasks } from '../context/TaskContext';
import { StatusFilter, SortOption } from '../types/task';
import { Search, X, SlidersHorizontal, Check } from 'lucide-react-native';

export const SearchAndFilterBar: React.FC = () => {
  const { colors } = useTheme();
  const {
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    sortOption,
    setSortOption,
  } = useTasks();

  const [isSortModalVisible, setIsSortModalVisible] = useState(false);

  const statusOptions: { label: string; value: StatusFilter }[] = [
    { label: 'All', value: 'all' },
    { label: 'Pending', value: 'pending' },
    { label: 'Completed', value: 'completed' },
  ];

  const sortOptions: { label: string; value: SortOption; desc: string }[] = [
    { label: 'Due Date', value: 'dueDate', desc: 'Earliest deadline first' },
    { label: 'Priority', value: 'priority', desc: 'High to Low priority' },
    { label: 'Alphabetical', value: 'alphabetical', desc: 'Title A to Z' },
    { label: 'Date Created', value: 'createdAt', desc: 'Newest tasks first' },
  ];

  return (
    <View style={styles.container}>
      {/* Search Input and Sort Button */}
      <View style={styles.searchRow}>
        <View
          style={[
            styles.inputContainer,
            { backgroundColor: colors.card, borderColor: colors.cardBorder },
          ]}
        >
          <Search size={18} color={colors.textMuted} />
          <TextInput
            style={[styles.input, { color: colors.text }]}
            placeholder="Search tasks..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearBtn}>
              <X size={16} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          onPress={() => setIsSortModalVisible(true)}
          style={[
            styles.sortBtn,
            { backgroundColor: colors.card, borderColor: colors.cardBorder },
          ]}
        >
          <SlidersHorizontal size={18} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Segmented Status Tabs */}
      <View style={[styles.segmentContainer, { backgroundColor: colors.surface }]}>
        {statusOptions.map((option) => {
          const isActive = statusFilter === option.value;
          return (
            <TouchableOpacity
              key={option.value}
              onPress={() => setStatusFilter(option.value)}
              activeOpacity={0.7}
              style={[
                styles.segmentItem,
                isActive && {
                  backgroundColor: colors.card,
                  elevation: 2,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.1,
                  shadowRadius: 2,
                },
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  { color: isActive ? colors.primary : colors.textSecondary },
                  isActive && styles.activeSegmentText,
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Sort Selection Modal */}
      <Modal
        visible={isSortModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsSortModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsSortModalVisible(false)}>
          <View style={[styles.modalOverlay, { backgroundColor: colors.modalOverlay }]}>
            <TouchableWithoutFeedback>
              <View
                style={[
                  styles.modalContent,
                  { backgroundColor: colors.card, borderColor: colors.cardBorder },
                ]}
              >
                <Text style={[styles.modalTitle, { color: colors.text }]}>Sort Tasks By</Text>

                {sortOptions.map((item) => {
                  const isSelected = sortOption === item.value;
                  return (
                    <TouchableOpacity
                      key={item.value}
                      style={[
                        styles.sortOptionItem,
                        isSelected && { backgroundColor: colors.primaryLight },
                      ]}
                      onPress={() => {
                        setSortOption(item.value);
                        setIsSortModalVisible(false);
                      }}
                    >
                      <View style={{ flex: 1 }}>
                        <Text
                          style={[
                            styles.sortOptionLabel,
                            { color: isSelected ? colors.primary : colors.text },
                          ]}
                        >
                          {item.label}
                        </Text>
                        <Text style={[styles.sortOptionDesc, { color: colors.textMuted }]}>
                          {item.desc}
                        </Text>
                      </View>

                      {isSelected && <Check size={18} color={colors.primary} strokeWidth={2.5} />}
                    </TouchableOpacity>
                  );
                })}

                <TouchableOpacity
                  style={[styles.closeBtn, { backgroundColor: colors.surface }]}
                  onPress={() => setIsSortModalVisible(false)}
                >
                  <Text style={[styles.closeBtnText, { color: colors.text }]}>Close</Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginVertical: 8,
    gap: 12,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 15,
    height: '100%',
  },
  clearBtn: {
    padding: 4,
  },
  sortBtn: {
    width: 46,
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  segmentContainer: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 4,
  },
  segmentItem: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 9,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
  },
  activeSegmentText: {
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    gap: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  sortOptionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
  },
  sortOptionLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  sortOptionDesc: {
    fontSize: 12,
    marginTop: 2,
  },
  closeBtn: {
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 12,
    marginTop: 8,
  },
  closeBtnText: {
    fontWeight: '700',
    fontSize: 14,
  },
});
