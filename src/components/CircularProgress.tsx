import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Platform } from 'react-native';
import { useTheme } from '../context/ThemeContext';

interface CircularProgressProps {
  progress: number; // 0-100
  size?: number;
  strokeWidth?: number;
  children?: React.ReactNode;
}

/**
 * Pure React Native circular progress — no SVG dependency.
 * Uses two half-circle masks (clip-based) that work on iOS, Android, and Web.
 */
export const CircularProgress: React.FC<CircularProgressProps> = ({
  progress,
  size = 72,
  strokeWidth = 7,
  children,
}) => {
  const { colors } = useTheme();
  const clampedProgress = Math.min(100, Math.max(0, progress));
  const animProgress = useRef(new Animated.Value(0)).current;
  const [displayProgress, setDisplayProgress] = React.useState(0);

  useEffect(() => {
    Animated.timing(animProgress, {
      toValue: clampedProgress,
      duration: 800,
      useNativeDriver: false,
    }).start();

    const id = animProgress.addListener(({ value }) =>
      setDisplayProgress(Math.round(value))
    );
    return () => animProgress.removeListener(id);
  }, [clampedProgress]);

  const innerSize = size - strokeWidth * 2;
  const halfSize = size / 2;

  // Convert progress to degrees: 0% = 0°, 100% = 360°
  const degrees = (displayProgress / 100) * 360;

  // We split the ring into two halves:
  // Left half shows progress 0–50% (0–180°)
  // Right half shows progress 50–100% (180–360°)
  const leftRotation = degrees <= 180 ? degrees - 180 : 0; // shows after 50%
  const rightRotation = degrees <= 180 ? degrees : 180; // shows 0–50%

  const trackColor = colors.surface;
  const progressColor = colors.primary;

  return (
    <View style={[styles.outerContainer, { width: size, height: size }]}>
      {/* Track circle (background ring) */}
      <View
        style={[
          styles.trackRing,
          {
            width: size,
            height: size,
            borderRadius: halfSize,
            borderWidth: strokeWidth,
            borderColor: trackColor,
          },
        ]}
      />

      {/* Right half (0° → 180°, covers first 50%) */}
      <View
        style={[
          styles.halfContainer,
          { width: halfSize, height: size, left: halfSize, overflow: 'hidden' },
        ]}
      >
        <View
          style={[
            styles.halfCircleRight,
            {
              width: size,
              height: size,
              borderRadius: halfSize,
              borderWidth: strokeWidth,
              borderColor: progressColor,
              transform: [{ rotate: `${rightRotation}deg` }],
            },
          ]}
        />
      </View>

      {/* Left half (180° → 360°, covers second 50%) */}
      <View
        style={[
          styles.halfContainer,
          { width: halfSize, height: size, left: 0, overflow: 'hidden' },
        ]}
      >
        <View
          style={[
            styles.halfCircleLeft,
            {
              width: size,
              height: size,
              borderRadius: halfSize,
              borderWidth: strokeWidth,
              borderColor: degrees > 180 ? progressColor : 'transparent',
              transform: [{ rotate: `${leftRotation}deg` }],
            },
          ]}
        />
      </View>

      {/* Inner circle overlay to create ring effect */}
      <View
        style={[
          styles.innerCircle,
          {
            width: innerSize,
            height: innerSize,
            borderRadius: innerSize / 2,
            backgroundColor: colors.card,
            left: strokeWidth,
            top: strokeWidth,
          },
        ]}
      />

      {/* Content inside the ring */}
      <View style={[styles.content, { width: innerSize, height: innerSize }]}>
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    position: 'relative',
  },
  trackRing: {
    position: 'absolute',
  },
  halfContainer: {
    position: 'absolute',
    top: 0,
  },
  halfCircleRight: {
    position: 'absolute',
    right: 0,
  },
  halfCircleLeft: {
    position: 'absolute',
    left: 0,
  },
  innerCircle: {
    position: 'absolute',
    zIndex: 1,
  },
  content: {
    position: 'absolute',
    zIndex: 2,
    alignItems: 'center',
    justifyContent: 'center',
    left: 0,
    top: 0,
  },
});
