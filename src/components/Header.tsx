import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useTasks } from '../context/TaskContext';
import { useFonts } from '../context/FontContext';
import { Sun, Moon, CheckCircle2, ListTodo, AlertCircle, TrendingUp } from 'lucide-react-native';
import { CircularProgress } from './CircularProgress';

export const Header: React.FC = () => {
  const { colors, isDark, toggleTheme } = useTheme();
  const { stats } = useTasks();
  const { fontsLoaded, fonts } = useFonts();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <View style={[styles.container, { borderBottomColor: colors.glassBorder, backgroundColor: colors.glassHeader }]}>
      {/* Top Row */}
      <View style={styles.topRow}>
        <View style={styles.titleBlock}>
          <Text style={[styles.greeting, { color: colors.textSecondary, fontFamily: fontsLoaded ? fonts.sans.medium : undefined }]}>
            {getGreeting()} 👋
          </Text>
          {/* SERIF for app title — gives personality */}
          <Text style={[styles.appTitle, { color: colors.text, fontFamily: fontsLoaded ? fonts.serif.bold : undefined }]}>
            My Tasks
          </Text>
          <Text style={[styles.dateText, { color: colors.textMuted, fontFamily: fontsLoaded ? fonts.sans.regular : undefined }]}>
            {formattedDate}
          </Text>
        </View>

        {/* Circular Progress Ring */}
        <CircularProgress progress={stats.completionPercentage} size={72} strokeWidth={7}>
          <Text style={[styles.ringPercent, { color: colors.primary, fontFamily: fontsLoaded ? fonts.sans.extrabold : undefined }]}>
            {stats.completionPercentage}%
          </Text>
        </CircularProgress>
      </View>

      {/* Stats Row */}
      <View style={[styles.statsRow, { backgroundColor: colors.glassCard, borderColor: colors.glassBorder }]}>
        {[
          { icon: <ListTodo size={14} color={colors.primary} />, value: stats.pending, label: 'Pending', color: colors.text },
          { icon: <CheckCircle2 size={14} color={colors.success} />, value: stats.completed, label: 'Done', color: colors.text },
          { icon: <AlertCircle size={14} color={colors.danger} />, value: stats.overdue, label: 'Overdue', color: stats.overdue > 0 ? colors.danger : colors.text },
          { icon: <TrendingUp size={14} color={colors.warning} />, value: stats.weeklyCompleted, label: 'This Week', color: colors.text },
        ].map((item, i) => (
          <React.Fragment key={i}>
            {i > 0 && <View style={[styles.statDivider, { backgroundColor: colors.cardBorder }]} />}
            <View style={styles.statItem}>
              {item.icon}
              <Text style={[styles.statValue, { color: item.color, fontFamily: fontsLoaded ? fonts.sans.extrabold : undefined }]}>
                {item.value}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textMuted, fontFamily: fontsLoaded ? fonts.sans.medium : undefined }]}>
                {item.label}
              </Text>
            </View>
          </React.Fragment>
        ))}

        {/* Theme Toggle */}
        <TouchableOpacity
          onPress={toggleTheme}
          style={[styles.themeBtn, { backgroundColor: isDark ? colors.primaryLight : colors.surface }]}
        >
          {isDark ? <Sun size={17} color="#FBBF24" /> : <Moon size={17} color={colors.primary} />}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: 12,
    paddingBottom: 12,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    gap: 14,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleBlock: { flex: 1 },
  greeting: {
    fontSize: 13,
    letterSpacing: 0.2,
  },
  appTitle: {
    fontSize: 32,
    marginTop: 2,
    letterSpacing: -0.5,
  },
  dateText: {
    fontSize: 12,
    marginTop: 3,
  },
  ringPercent: {
    fontSize: 12,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statValue: {
    fontSize: 16,
    lineHeight: 18,
  },
  statLabel: {
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  statDivider: {
    width: 1,
    height: 28,
    marginHorizontal: 2,
  },
  themeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
  },
});
