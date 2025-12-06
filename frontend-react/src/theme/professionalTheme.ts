import { createTheme } from '@mui/material/styles'

// Professional Financial Platform Color Palette
const professionalColors = {
  // Primary Palette - Deep Blues
  backgroundPrimary: '#0A1929',
  backgroundSecondary: '#132F4C',
  backgroundElevated: '#1E4976',
  accentDark: '#2D5F8D',
  primaryAction: '#3B82F6',
  primaryLight: '#60A5FA',
  primarySubtle: '#DBEAFE',
  
  // Trading Colors
  bullish: '#10B981',
  bullishDark: '#059669',
  bullishLight: '#D1FAE5',
  bearish: '#EF4444',
  bearishDark: '#DC2626',
  bearishLight: '#FEE2E2',
  warning: '#F59E0B',
  purple: '#8B5CF6',
  
  // Surface Colors
  white: '#FFFFFF',
  backgroundLight: '#F8FAFC',
  borderLight: '#E2E8F0',
  border: '#CBD5E1',
  textMuted: '#94A3B8',
  textSecondary: '#64748B',
  textPrimary: '#334155',
  textHeavy: '#0F172A',
  
  // Chart Colors
  chartPrimary: '#3B82F6',
  chartSecondary: '#8B5CF6',
  chartVolumeUp: '#10B981',
  chartVolumeDown: '#EF4444',
  chartMA: '#F59E0B',
  chartIndicator: '#06B6D4',
}

export const professionalTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: professionalColors.primaryAction,
      light: professionalColors.primaryLight,
      dark: professionalColors.accentDark,
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: professionalColors.purple,
      light: '#A78BFA',
      dark: '#7C3AED',
      contrastText: '#FFFFFF',
    },
    success: {
      main: professionalColors.bullish,
      light: professionalColors.bullishLight,
      dark: professionalColors.bullishDark,
    },
    error: {
      main: professionalColors.bearish,
      light: professionalColors.bearishLight,
      dark: professionalColors.bearishDark,
    },
    warning: {
      main: professionalColors.warning,
    },
    background: {
      default: professionalColors.backgroundLight,
      paper: professionalColors.white,
    },
    text: {
      primary: professionalColors.textHeavy,
      secondary: professionalColors.textSecondary,
    },
    divider: professionalColors.borderLight,
  },
  typography: {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    h1: {
      fontSize: '36px',
      lineHeight: '44px',
      fontWeight: 700,
      letterSpacing: '-0.02em',
    },
    h2: {
      fontSize: '30px',
      lineHeight: '36px',
      fontWeight: 700,
      letterSpacing: '-0.01em',
    },
    h3: {
      fontSize: '24px',
      lineHeight: '32px',
      fontWeight: 600,
    },
    h4: {
      fontSize: '20px',
      lineHeight: '28px',
      fontWeight: 600,
    },
    h5: {
      fontSize: '18px',
      lineHeight: '24px',
      fontWeight: 600,
    },
    h6: {
      fontSize: '16px',
      lineHeight: '24px',
      fontWeight: 600,
    },
    body1: {
      fontSize: '14px',
      lineHeight: '20px',
      fontWeight: 400,
    },
    body2: {
      fontSize: '13px',
      lineHeight: '18px',
      fontWeight: 400,
    },
    caption: {
      fontSize: '12px',
      lineHeight: '16px',
      fontWeight: 400,
    },
    overline: {
      fontSize: '11px',
      lineHeight: '16px',
      fontWeight: 600,
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
    },
  },
  shape: {
    borderRadius: 8,
  },
  shadows: [
    'none',
    '0 1px 3px rgba(0,0,0,0.05)', // Level 1
    '0 4px 6px -1px rgba(0,0,0,0.08), 0 2px 4px -1px rgba(0,0,0,0.04)', // Level 2
    '0 10px 15px -3px rgba(0,0,0,0.08), 0 4px 6px -2px rgba(0,0,0,0.04)', // Level 3
    '0 20px 25px -5px rgba(0,0,0,0.08), 0 10px 10px -5px rgba(0,0,0,0.03)', // Level 4
    'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none',
  ] as any,
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 6,
          padding: '10px 20px',
          fontSize: '14px',
        },
        contained: {
          background: `linear-gradient(135deg, ${professionalColors.primaryAction} 0%, ${professionalColors.purple} 100%)`,
          boxShadow: '0 4px 6px -1px rgba(0,0,0,0.08)',
          '&:hover': {
            background: `linear-gradient(135deg, ${professionalColors.accentDark} 0%, ${professionalColors.purple} 100%)`,
            boxShadow: '0 10px 15px -3px rgba(0,0,0,0.08)',
            transform: 'translateY(-1px)',
          },
          '&:active': {
            transform: 'translateY(0)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 4px 6px -1px rgba(0,0,0,0.08), 0 2px 4px -1px rgba(0,0,0,0.04)',
          border: `1px solid ${professionalColors.borderLight}`,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            boxShadow: '0 10px 15px -3px rgba(0,0,0,0.08), 0 4px 6px -2px rgba(0,0,0,0.04)',
            transform: 'translateY(-2px)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 6,
            '&:hover fieldset': {
              borderColor: professionalColors.primaryAction,
            },
            '&.Mui-focused fieldset': {
              borderWidth: 2,
              borderColor: professionalColors.primaryAction,
            },
          },
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          backgroundColor: professionalColors.backgroundLight,
          '& .MuiTableCell-head': {
            fontSize: '12px',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            color: professionalColors.textSecondary,
            borderBottom: `2px solid ${professionalColors.primaryAction}`,
          },
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          height: 48,
          '&:nth-of-type(even)': {
            backgroundColor: professionalColors.backgroundLight,
          },
          '&:hover': {
            backgroundColor: '#F0F9FF',
            cursor: 'pointer',
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: `1px solid ${professionalColors.borderLight}`,
          fontSize: '14px',
        },
      },
    },
  },
})

// Export color constants for use in components
export { professionalColors }
