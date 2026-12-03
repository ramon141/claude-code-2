// Tempos curtos para a interface responder na hora; ajuste aqui
const TRANSITION_DURATION = '75ms'
const ANIMATION_DURATION = {
  fadeIn: '80ms',
  modalIn: '120ms',
  popoverIn: '80ms',
  drawerIn: '140ms',
  pop: '150ms',
  shimmer: '1.6s',
}

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Brand
        primary: {
          DEFAULT: '#2563EB',
          hover: '#1d4ed8',
          light: '#EFF6FF',
        },
        danger: {
          DEFAULT: '#EF4444',
          hover: '#DC2626',
          light: '#FEF2F2',
        },
        // Semantic
        success: {
          DEFAULT: '#10B981',
          hover: '#059669',
          light: '#ECFDF5',
          text: '#065F46',
        },
        warning: {
          DEFAULT: '#F59E0B',
          hover: '#D97706',
          light: '#FFFBEB',
          text: '#92400E',
        },
        info: {
          DEFAULT: '#3B82F6',
          hover: '#2563EB',
          light: '#EFF6FF',
          text: '#1E40AF',
        },
        // Layout
        sidebar: {
          DEFAULT: '#0F172A',
          hover: 'rgba(255,255,255,0.06)',
          active: 'rgba(255,255,255,0.10)',
          border: 'rgba(255,255,255,0.08)',
          text: '#CBD5E1',
          'text-active': '#F1F5F9',
        },
        surface: '#FFFFFF',
        page: '#F1F5F9',
        border: '#E2E8F0',
        muted: '#94A3B8',
        // Realce translúcido: escurece no tema claro e clareia no escuro
        overlay: 'rgb(var(--overlay-rgb) / <alpha-value>)',
        claude: {
          bg: 'var(--claude-bg)',
          surface: 'var(--claude-surface)',
          border: 'var(--claude-border)',
          text: 'var(--claude-text)',
          muted: 'var(--claude-muted)',
          'text-dim': 'var(--claude-text-dim)',
          primary: '#D97757',
          'primary-hover': '#C4663F',
        },
      },
      opacity: {
        '4': '0.04',
        '6': '0.06',
        '8': '0.08',
      },
      fontFamily: {
        sans: ['"Inter"', '"Titillium Web"', 'sans-serif'],
      },
      fontSize: {
        // Typography scale
        'display': ['1.5rem',   { lineHeight: '2rem',    fontWeight: '700', letterSpacing: '-0.025em' }],
        'heading':  ['1.125rem', { lineHeight: '1.75rem', fontWeight: '600' }],
        'subhead':  ['0.9375rem', { lineHeight: '1.5rem', fontWeight: '500' }],
        'body':     ['0.875rem', { lineHeight: '1.375rem', fontWeight: '400' }],
        'caption':  ['0.75rem',  { lineHeight: '1rem',   fontWeight: '400' }],
        'label':    ['0.6875rem',{ lineHeight: '1rem',   fontWeight: '600', letterSpacing: '0.05em' }],
      },
      boxShadow: {
        card:     '0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.04)',
        'card-md': '0 4px 16px rgba(0,0,0,0.07)',
        header:   '0 1px 0 #E2E8F0',
        sidebar:  '1px 0 0 rgba(255,255,255,0.06)',
        dropdown: '0 8px 30px rgba(0,0,0,0.12)',
        'focus':  '0 0 0 3px rgba(37,99,235,0.15)',
      },
      borderRadius: {
        '2xl': '16px',
        '3xl': '24px',
      },
      // Usa scale/translate (e não transform) para não sobrescrever os utilitários de posição
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'modal-in': {
          from: { opacity: '0', scale: '0.94', translate: '0 12px' },
          to: { opacity: '1', scale: '1', translate: '0 0' },
        },
        'popover-in': {
          from: { opacity: '0', scale: '0.95' },
          to: { opacity: '1', scale: '1' },
        },
        'drawer-in': {
          from: { translate: '-100% 0' },
          to: { translate: '0 0' },
        },
        shimmer: {
          from: { backgroundPosition: '200% 0' },
          to: { backgroundPosition: '-200% 0' },
        },
        pop: {
          '0%': { scale: '0.6' },
          '70%': { scale: '1.08' },
          '100%': { scale: '1' },
        },
      },
      // "backwards" evita que scale/translate permaneçam no elemento após a animação
      animation: {
        'fade-in':    `fade-in ${ANIMATION_DURATION.fadeIn} ease-out backwards`,
        'modal-in':   `modal-in ${ANIMATION_DURATION.modalIn} cubic-bezier(0.16, 1, 0.3, 1) backwards`,
        'popover-in': `popover-in ${ANIMATION_DURATION.popoverIn} ease-out backwards`,
        'drawer-in':  `drawer-in ${ANIMATION_DURATION.drawerIn} cubic-bezier(0.16, 1, 0.3, 1) backwards`,
        shimmer:      `shimmer ${ANIMATION_DURATION.shimmer} linear infinite`,
        pop:          `pop ${ANIMATION_DURATION.pop} ease-out backwards`,
      },
      transitionDuration: {
        DEFAULT: TRANSITION_DURATION,
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
}
