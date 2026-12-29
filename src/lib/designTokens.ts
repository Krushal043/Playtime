/**
 * Centralized Raftaar Design Tokens
 * Matches CSS custom properties in src/app/globals.css for consistent UI across pages, emails, and widgets.
 */
export const DESIGN_TOKENS = {
  colors: {
    canvas: '#F8F7F4',
    surface: '#FFFFFF',
    surfaceMuted: '#EFECE6',
    borderSubtle: '#D8D2C7',
    textPrimary: '#0A0A0A',
    textSecondary: '#43403C',
    textMuted: '#57534E',
    brandPrimary: '#C81E25',
    brandPrimaryHover: '#A6161C',
    brandDark: '#0A0A0A',
    brandSuccess: '#1F5E43',
  },
  radii: {
    card: '1.25rem',
    modal: '1.5rem',
    pill: '9999px',
  },
  shadows: {
    card: '0 1px 3px rgba(17, 17, 17, 0.04), 0 8px 24px -12px rgba(17, 17, 17, 0.06)',
    elevated: '0 16px 40px -16px rgba(17, 17, 17, 0.08), 0 2px 6px rgba(17, 17, 17, 0.03)',
  },
} as const;
