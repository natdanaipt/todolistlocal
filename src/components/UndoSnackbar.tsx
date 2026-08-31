import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useTasks } from '../context/TaskContext';
import { RotateCcw, Trash2 } from 'lucide-react-native';

export const UndoSnackbar: React.FC = () => {
  const { colors } = useTheme();
  const { pendingUndo, undoDelete } = useTasks();
  const opacity = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (pendingUndo) {
      Animated.timing(opacity, { toValue: 1, duration: 250, useNativeDriver: true }).start();
    } else {
      Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }).start();
    }
  }, [pendingUndo]);

  if (!pendingUndo) return null;

  return (
    <Animated.View
      style={[
        styles.snackbar,
        {
          backgroundColor: colors.text,
          opacity,
        },
      ]}
      pointerEvents={pendingUndo ? 'auto' : 'none'}
    >
      <Trash2 size={16} color={colors.background} />
      <Text style={[styles.snackText, { color: colors.background }]} numberOfLines={1}>
        &quot;{pendingUndo.task.title.slice(0, 28)}{pendingUndo.task.title.length > 28 ? '…' : ''}&quot; deleted
      </Text>
      <TouchableOpacity onPress={undoDelete} style={[styles.undoBtn, { borderColor: colors.primary }]}>
        <RotateCcw size={14} color={colors.primary} />
        <Text style={[styles.undoBtnText, { color: colors.primary }]}>Undo</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  snackbar: {
    position: 'absolute',
    bottom: 96,
    left: 16,
    right: 16,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    zIndex: 999,
  },
  snackText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
  undoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1.5,
  },
  undoBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
