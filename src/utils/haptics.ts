import * as Haptics from 'expo-haptics';

export const triggerLightHaptic = () => {
  try {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch (e) {
    // Ignore on unsupported web/simulators
  }
};

export const triggerMediumHaptic = () => {
  try {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  } catch (e) {
    // Ignore on unsupported web/simulators
  }
};

export const triggerSuccessHaptic = () => {
  try {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch (e) {
    // Ignore
  }
};

export const triggerDeleteHaptic = () => {
  try {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  } catch (e) {
    // Ignore
  }
};
