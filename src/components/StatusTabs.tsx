import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useTasks } from '../context/TaskContext';
import { StatusFilter } from '../types/task';
import { AlertCircle, CheckCheck, List, Clock } from 'lucide-react-native';

export const StatusTabs: React.FC = () => {
  const { colors } = useTheme();
  const { statusFilter, setStatusFilter, stats } = useTasks();

  const tabs: { label: string; value: StatusFilter; count: number; icon: React.ReactNode }[] = [
    {
      label: 'All',
      value: 'all',
      count: stats.total,
      icon: <List size={14} color={statusFilter === 'all' ? colors.primary : colors.textMuted} />,
    },
    {
      label: 'Pending',
      value: 'pending',
      count: stats.pending,
      icon: <Clock size={14} color={statusFilter === 'pending' ? colors.warning : colors.textMuted} />,
    },
    {
      label: 'Overdue',
      value: 'overdue',
      count: stats.overdue,
      icon: <AlertCircle size={14} color={statusFilter === 'overdue' ? colors.danger : colors.textMuted} />,
    },
    {
      label: 'Done',
      value: 'completed',
      count: stats.completed,
      icon: <CheckCheck size={14} color={statusFilter === 'completed' ? colors.success : colors.textMuted} />,
    },
  ];

  const getActiveColor = (value: StatusFilter) => {
    if (value === 'overdue') return colors.danger;
    if (value === 'completed') return colors.success;
    if (value === 'pending') return colors.warning;
    return colors.primary;
  };

  return (
    <View style={[styles.container, { borderBottomColor: colors.glassBorder, backgroundColor: colors.glassHeader }]}>
      {tabs.map((tab) => {
        const isActive = statusFilter === tab.value;
        const activeColor = getActiveColor(tab.value);
        return (
          <TouchableOpacity
            key={tab.value}
            onPress={() => setStatusFilter(tab.value)}
            activeOpacity={0.7}
            style={[
              styles.tab,
              isActive && { borderBottomColor: activeColor, borderBottomWidth: 2.5 },
            ]}
          >
            {tab.icon}
            <Text
              style={[
                styles.tabLabel,
                { color: isActive ? activeColor : colors.textMuted },
                isActive && { fontWeight: '700' },
              ]}
            >
              {tab.label}
            </Text>
            {tab.count > 0 && (
              <View
                style={[
                  styles.countBadge,
                  {
                    backgroundColor: isActive ? activeColor : colors.surface,
                  },
                ]}
              >
                <Text style={[styles.countText, { color: isActive ? '#fff' : colors.textMuted }]}>
                  {tab.count}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    paddingHorizontal: 20,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    gap: 4,
    borderBottomWidth: 2.5,
    borderBottomColor: 'transparent',
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  countBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  countText: {
    fontSize: 10,
    fontWeight: '700',
  },
});
