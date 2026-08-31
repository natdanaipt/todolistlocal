import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useTasks } from '../context/TaskContext';
import { StatusFilter } from '../types/task';
import { Sparkles, SearchX, CheckCheck, AlertCircle, Plus } from 'lucide-react-native';

interface EmptyStateProps {
  searchQuery?: string;
  statusFilter?: StatusFilter;
  onAddTask?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ searchQuery, statusFilter, onAddTask }) => {
  const { colors } = useTheme();

  const getContent = () => {
    if (searchQuery && searchQuery.trim().length > 0) {
      return {
        Icon: SearchX,
        iconColor: colors.warning,
        title: 'No results found',
        subtitle: `Nothing matches "${searchQuery}". Try different keywords.`,
        showCTA: false,
      };
    }
    if (statusFilter === 'completed') {
      return {
        Icon: CheckCheck,
        iconColor: colors.success,
        title: 'Nothing completed yet',
        subtitle: 'Finish your first task to see it here.',
        showCTA: false,
      };
    }
    if (statusFilter === 'overdue') {
      return {
        Icon: AlertCircle,
        iconColor: colors.danger,
        title: 'No overdue tasks 🎉',
        subtitle: "You're all caught up! Great job staying on schedule.",
        showCTA: false,
      };
    }
    return {
      Icon: Sparkles,
      iconColor: colors.primary,
      title: 'Start your first task',
      subtitle: 'Tap the + button below to create your\nfirst task and start being productive.',
      showCTA: true,
    };
  };

  const { Icon, iconColor, title, subtitle, showCTA } = getContent();

  return (
    <View style={styles.container}>
      <View style={[styles.iconWrap, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <Icon size={40} color={iconColor} strokeWidth={1.5} />
      </View>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text>
      {showCTA && onAddTask && (
        <TouchableOpacity
          onPress={onAddTask}
          activeOpacity={0.85}
          style={[styles.ctaBtn, { backgroundColor: colors.primary }]}
        >
          <Plus size={18} color="#fff" />
          <Text style={styles.ctaText}>Create Task</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 64,
    gap: 12,
  },
  iconWrap: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  ctaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 14,
    marginTop: 8,
    elevation: 3,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  ctaText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
});
