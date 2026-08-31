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
import { useFonts } from '../context/FontContext';
import { SortOption } from '../types/task';
import { Search, X, SlidersHorizontal, Check } from 'lucide-react-native';

export const SearchBar: React.FC = () => {
  const { colors } = useTheme();
  const { searchQuery, setSearchQuery, sortOption, setSortOption } = useTasks();
  const { fontsLoaded, fonts } = useFonts();
  const [isSortModalVisible, setIsSortModalVisible] = useState(false);

  const sortOptions: { label: string; value: SortOption; desc: string }[] = [
    { label: 'Due Date', value: 'dueDate', desc: 'Earliest deadline first' },
    { label: 'Priority', value: 'priority', desc: 'High → Low' },
    { label: 'Alphabetical', value: 'alphabetical', desc: 'Title A → Z' },
    { label: 'Date Created', value: 'createdAt', desc: 'Newest first' },
  ];

  return (
    <View style={[styles.container, { borderBottomColor: colors.glassBorder, backgroundColor: colors.glassHeader }]}>
      <View
        style={[
          styles.searchBox,
          { backgroundColor: colors.inputBg, borderColor: colors.glassBorder },
        ]}
      >
        <Search size={16} color={colors.textMuted} strokeWidth={2} />
        <TextInput
          style={[styles.input, { color: colors.text }]}
          placeholder="Search tasks..."
          placeholderTextColor={colors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <X size={15} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      <TouchableOpacity
        onPress={() => setIsSortModalVisible(true)}
        style={[
          styles.sortBtn,
          { backgroundColor: colors.surface, borderColor: colors.inputBorder },
        ]}
      >
        <SlidersHorizontal size={17} color={colors.primary} />
      </TouchableOpacity>

      <Modal
        visible={isSortModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsSortModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsSortModalVisible(false)}>
          <View style={[styles.overlay, { backgroundColor: colors.modalOverlay }]}>
            <TouchableWithoutFeedback>
              <View style={[styles.modal, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
                <Text style={[styles.modalTitle, { color: colors.text }]}>Sort By</Text>
                {sortOptions.map((opt) => {
                  const active = sortOption === opt.value;
                  return (
                    <TouchableOpacity
                      key={opt.value}
                      onPress={() => { setSortOption(opt.value); setIsSortModalVisible(false); }}
                      style={[styles.sortRow, active && { backgroundColor: colors.primaryLight }]}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.sortLabel, { color: active ? colors.primary : colors.text }]}>
                          {opt.label}
                        </Text>
                        <Text style={[styles.sortDesc, { color: colors.textMuted }]}>{opt.desc}</Text>
                      </View>
                      {active && <Check size={16} color={colors.primary} />}
                    </TouchableOpacity>
                  );
                })}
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 8,
    borderBottomWidth: 1,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 10,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 14,
    height: '100%',
  },
  sortBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlay: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  modal: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    gap: 8,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 4,
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
  },
  sortLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  sortDesc: {
    fontSize: 12,
    marginTop: 2,
  },
});
