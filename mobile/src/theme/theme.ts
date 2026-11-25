/**
 * kiranaAI design tokens, derived from the UI/UX prototype.
 * Calm, trustworthy business software: deep-green brand, light canvas,
 * white cards, bold headings, clear status accents.
 */

export const colors = {
  // Brand
  primary: '#1B7A5A',
  primaryDark: '#145C44',
  primaryPressed: '#0F5540',
  primaryTint: '#E7F1ED',

  // Surfaces
  background: '#F6F7F6',
  card: '#FFFFFF',
  cardAlt: '#FBFBFA',
  border: '#E6E8E6',
  borderStrong: '#D8DBD8',

  // Text
  text: '#14181F',
  textMuted: '#6B7280',
  textSubtle: '#8A8F98',
  onPrimary: '#FFFFFF',

  // Money / figures
  amount: '#1F2937',

  // Status
  success: '#1B7A5A',
  warning: '#B45309', // low stock / due soon
  warningTint: '#FDF3E7',
  danger: '#C2410C', // overdue
  dangerTint: '#FBECE6',
  info: '#2563EB',
  infoTint: '#E8EFFD',
  credit: '#B45309', // outstanding udhar accent
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const fontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 26,
  display: 30,
} as const;

export const fontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

export const shadow = {
  card: {
    shadowColor: '#0B1F17',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
} as const;

export const theme = { colors, spacing, radius, fontSize, fontWeight, shadow };
export type Theme = typeof theme;
