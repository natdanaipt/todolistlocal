import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { CATEGORIES } from '../constants/categories';
import { useTasks } from '../context/TaskContext';
import { useTheme } from '../context/ThemeContext';
import {
  Layers,
  Briefcase,
  User,
  BookOpen,
  ShoppingCart,
  Heart,
  DollarSign,
  CheckSquare,
} from 'lucide-react-native';

const ICON_MAP: Record<string, any> = {
  layers: Layers,
  briefcase: Briefcase,
  user: User,
  'book-open': BookOpen,
  'shopping-cart': ShoppingCart,
  heart: Heart,
  'dollar-sign': DollarSign,
  'check-square': CheckSquare,
};

export const CategoryPicker: React.FC = () => {
  const { selectedCategory, setSelectedCategory, tasks } = useTasks();
  const { colors, isDark } = useTheme();

  const getTaskCountForCategory = (catId: string) => {
    if (catId === 'all') return tasks.length;
    return tasks.filter((t) => t.category === catId).length;
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.glassHeader }]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          const IconComponent = ICON_MAP[cat.iconName] || Layers;
          const count = getTaskCountForCategory(cat.id);

          const activeBg = isDark ? cat.darkBg : cat.lightBg;

          return (
            <TouchableOpacity
              key={cat.id}
              onPress={() => setSelectedCategory(cat.id)}
              activeOpacity={0.75}
              style={[
                styles.chip,
                {
                  backgroundColor: isSelected ? activeBg : colors.card,
                  borderColor: isSelected ? cat.color : colors.cardBorder,
                },
              ]}
            >
              <IconComponent
                size={16}
                color={isSelected ? cat.color : colors.textSecondary}
                strokeWidth={isSelected ? 2.5 : 2}
              />
              <Text
                style={[
                  styles.chipText,
                  { color: isSelected ? cat.color : colors.textSecondary },
                  isSelected && styles.selectedChipText,
                ]}
              >
                {cat.label}
              </Text>
              <View
                style={[
                  styles.countBadge,
                  {
                    backgroundColor: isSelected ? cat.color : colors.surface,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.countText,
                    { color: isSelected ? '#FFFFFF' : colors.textMuted },
                  ]}
                >
                  {count}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
  },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  selectedChipText: {
    fontWeight: '700',
  },
  countBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 18,
    alignItems: 'center',
  },
  countText: {
    fontSize: 11,
    fontWeight: '700',
  },
});
