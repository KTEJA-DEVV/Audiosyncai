/**
 * AudioSync Design Tokens
 * Calm Tech Design System
 */

export const colors = {
  // Backgrounds
  background: '#0E1116',
  surface: '#151A21',
  'surface-elevated': '#1A2028',
  
  // Borders
  border: '#222A35',
  'border-subtle': '#1C2330',
  
  // Primary Accent (Teal Cyan)
  accent: '#3ED6C2',
  'accent-hover': '#35BFB0',
  'accent-muted': 'rgba(62, 214, 194, 0.15)',
  'accent-glow': 'rgba(62, 214, 194, 0.3)',
  
  // Text
  'text-primary': '#E6EAF0',
  'text-secondary': '#9AA4B2',
  'text-muted': '#6B7280',
  
  // Status (use sparingly, contextual only)
  recording: '#FF6B6B',
  success: '#4ADE80',
  warning: '#FACC15',
  error: '#EF4444',
} as const;

export const typography = {
  fontFamily: {
    sans: ['Inter', 'system-ui', 'sans-serif'],
    // Removed Satoshi - using Inter for all text
    mono: ['JetBrains Mono', 'monospace'],
  },
  fontSize: {
    xs: ['12px', { lineHeight: '16px' }],
    sm: ['13px', { lineHeight: '20px' }],
    base: ['14px', { lineHeight: '22px' }],
    md: ['15px', { lineHeight: '24px' }],
    lg: ['17px', { lineHeight: '26px' }],
    xl: ['20px', { lineHeight: '28px' }],
    '2xl': ['24px', { lineHeight: '32px' }],
    '3xl': ['30px', { lineHeight: '38px' }],
  },
} as const;

export const spacing = {
  '4.5': '18px',
  '5.5': '22px',
  card: '16px',
  'card-lg': '20px',
  section: '32px',
} as const;

export const borderRadius = {
  sm: '6px',
  DEFAULT: '8px',
  md: '10px',
  lg: '12px',
  xl: '16px',
  full: '9999px',
} as const;

export const transitions = {
  fast: { duration: 0.15, ease: 'easeOut' },
  default: { duration: 0.2, ease: 'easeOut' },
  smooth: { duration: 0.25, ease: [0.4, 0, 0.2, 1] },
  spring: { type: 'spring', stiffness: 300, damping: 30 },
} as const;

export const zIndex = {
  base: 0,
  dropdown: 1000,
  sticky: 1020,
  fixed: 1030,
  modalBackdrop: 1040,
  modal: 1050,
  popover: 1060,
  tooltip: 1070,
} as const;

export type ColorKey = keyof typeof colors;
export type FontSizeKey = keyof typeof typography.fontSize;
export type SpacingKey = keyof typeof spacing;
export type BorderRadiusKey = keyof typeof borderRadius;

