import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Priority } from '../types/task';
import { useTheme } from '../context/ThemeContext';
import { AlertCircle, AlertTriangle, ArrowDown } from 'lucide-react-native';

interface PriorityBadgeProps {
  priority: Priority;
  compact?: boolean;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority, compact = false }) => {
  const { colors, isDark } = useTheme();

  const getPriorityConfig = () => {
    switch (priority) {
      case 'high':
        return {
          label: 'High',
          color: colors.danger,
          bgColor: colors.dangerLight,
          Icon: AlertCircle,
        };
      case 'medium':
        return {
          label: 'Medium',
          color: colors.warning,
          bgColor: colors.warningLight,
          Icon: AlertTriangle,
        };
      case 'low':
      default:
        return {
          label: 'Low',
          color: colors.success,
          bgColor: colors.successLight,
          Icon: ArrowDown,
        };
    }
  };

  const config = getPriorityConfig();
  const IconComponent = config.Icon;

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: config.bgColor },
        compact && styles.compactBadge,
      ]}
    >
      <IconComponent size={compact ? 12 : 14} color={config.color} strokeWidth={2.5} />
      {!compact && (
        <Text style={[styles.text, { color: config.color }]}>
          {config.label}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  compactBadge: {
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 8,
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
});
