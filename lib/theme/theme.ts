export type ThemePreference = 'system' | 'light' | 'dark';

export type AppColors = {
  bg: string;
  surface: string;
  elevated: string;
  border: string;
  text: string;
  textMuted: string;
  textFaint: string;
  accent: string;
  accentSoft: string;
  onAccent: string;
  success: string;
  warning: string;
  danger: string;
  skeleton: string;
  overlay: string;
  scrim: string;
};

export const lightColors: AppColors = {
  bg: '#FFFFFF',
  surface: '#F5F6F8',
  elevated: '#FFFFFF',
  border: '#E4E7EC',
  text: '#101828',
  textMuted: '#667085',
  textFaint: '#98A2B3',
  accent: '#E1251B',
  accentSoft: 'rgba(225, 37, 27, 0.12)',
  onAccent: '#FFFFFF',
  success: '#12B76A',
  warning: '#F79009',
  danger: '#F04438',
  skeleton: '#EAECF0',
  overlay: 'rgba(16, 24, 40, 0.72)',
  scrim: 'rgba(16, 24, 40, 0.45)',
};

export const darkColors: AppColors = {
  bg: '#0A0B0D',
  surface: '#141619',
  elevated: '#1C1F24',
  border: '#272B33',
  text: '#F5F7FA',
  textMuted: '#98A2B3',
  textFaint: '#667085',
  accent: '#FF4D4F',
  accentSoft: 'rgba(255, 77, 79, 0.16)',
  onAccent: '#FFFFFF',
  success: '#32D583',
  warning: '#FDB022',
  danger: '#F97066',
  skeleton: '#1C1F24',
  overlay: 'rgba(0, 0, 0, 0.72)',
  scrim: 'rgba(0, 0, 0, 0.5)',
};

export const radius = { sm: 8, md: 12, lg: 18, xl: 26, pill: 999 };
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
