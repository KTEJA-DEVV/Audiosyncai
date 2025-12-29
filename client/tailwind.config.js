/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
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
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Satoshi', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      fontSize: {
        'xs': ['12px', { lineHeight: '16px' }],
        'sm': ['13px', { lineHeight: '20px' }],
        'base': ['14px', { lineHeight: '22px' }],
        'md': ['15px', { lineHeight: '24px' }],
        'lg': ['17px', { lineHeight: '26px' }],
        'xl': ['20px', { lineHeight: '28px' }],
        '2xl': ['24px', { lineHeight: '32px' }],
        '3xl': ['30px', { lineHeight: '38px' }],
      },
      spacing: {
        '4.5': '18px',
        '5.5': '22px',
        'card': '16px',
        'card-lg': '20px',
        'section': '32px',
      },
      borderRadius: {
        'sm': '6px',
        'DEFAULT': '8px',
        'md': '10px',
        'lg': '12px',
        'xl': '16px',
        'full': '9999px',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
}

