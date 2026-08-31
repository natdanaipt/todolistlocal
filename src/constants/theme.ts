export interface ThemeColors {
  background: string;
  card: string;
  cardBorder: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryLight: string;
  accent: string;
  surface: string;
  inputBg: string;
  inputBorder: string;
  modalOverlay: string;
  shadow: string;
  danger: string;
  dangerLight: string;
  success: string;
  successLight: string;
  warning: string;
  warningLight: string;
  // Glass UI tokens
  glassCard: string;
  glassBorder: string;
  glassHeader: string;
}

// Light theme — warm sand/beige palette matching the earthy photo
export const lightTheme: ThemeColors = {
  background: 'transparent',
  card: 'rgba(255, 252, 248, 0.85)',   // Warm white frosted glass
  cardBorder: 'rgba(210, 195, 175, 0.55)',
  text: '#2C2016',                      // Warm espresso brown
  textSecondary: '#5C4A35',             // Warm brown
  textMuted: '#9C8470',                 // Dusty taupe
  primary: '#7C6552',                   // Warm brown-indigo
  primaryLight: 'rgba(124,101,82,0.13)',
  accent: '#A0845C',                    // Caramel
  surface: 'rgba(255, 248, 238, 0.65)',
  inputBg: 'rgba(255, 252, 248, 0.80)',
  inputBorder: 'rgba(180, 160, 135, 0.50)',
  modalOverlay: 'rgba(30, 18, 8, 0.52)',
  shadow: '#5C4A35',
  danger: '#C0392B',
  dangerLight: 'rgba(192,57,43,0.12)',
  success: '#4A7C59',                   // Sage green
  successLight: 'rgba(74,124,89,0.12)',
  warning: '#C07A30',                   // Warm amber
  warningLight: 'rgba(192,122,48,0.12)',
  glassCard: 'rgba(255, 252, 248, 0.85)',
  glassBorder: 'rgba(210, 195, 175, 0.50)',
  glassHeader: 'rgba(255, 250, 242, 0.78)',
};

// Dark theme — deeper glass over photo
export const darkTheme: ThemeColors = {
  background: 'transparent',
  card: 'rgba(15, 15, 20, 0.75)',    // Dark frosted glass
  cardBorder: 'rgba(255, 255, 255, 0.12)',
  text: '#F5F5F4',                   // stone-100
  textSecondary: '#A8A29E',          // stone-400
  textMuted: '#78716C',
  primary: '#818CF8',                // Indigo-400 (lighter for dark)
  primaryLight: 'rgba(129,140,248,0.18)',
  accent: '#A78BFA',
  surface: 'rgba(255, 255, 255, 0.08)',
  inputBg: 'rgba(0, 0, 0, 0.30)',
  inputBorder: 'rgba(255, 255, 255, 0.18)',
  modalOverlay: 'rgba(0, 0, 0, 0.70)',
  shadow: '#000000',
  danger: '#F87171',
  dangerLight: 'rgba(248,113,113,0.15)',
  success: '#4ADE80',
  successLight: 'rgba(74,222,128,0.15)',
  warning: '#FBBF24',
  warningLight: 'rgba(251,191,36,0.15)',
  glassCard: 'rgba(20, 20, 30, 0.75)',
  glassBorder: 'rgba(255, 255, 255, 0.12)',
  glassHeader: 'rgba(10, 10, 20, 0.65)',
};
