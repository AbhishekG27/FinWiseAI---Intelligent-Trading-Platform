import { createTheme } from '@mui/material/styles'

// Cryptocurrency Trading App Color Palette (Inspired by Cryptofy/Crypvest)
const cryptoColors = {
  // Dark Backgrounds
  backgroundDark: '#0A0E27',
  backgroundPrimary: '#0F1422',
  backgroundSecondary: '#1A1F35',
  backgroundElevated: '#252A3E',
  
  // Vibrant Gradients
  gradientOrange: '#FF6B35',
  gradientPurple: '#8B5CF6',
  gradientMagenta: '#EC4899',
  gradientBlue: '#3B82F6',
  gradientCyan: '#06B6D4',
  
  // Trading Colors
  bullish: '#10B981',
  bullishDark: '#059669',
  bullishLight: '#34D399',
  bearish: '#EF4444',
  bearishDark: '#DC2626',
  bearishLight: '#F87171',
  
  // Accent Colors
  accentOrange: '#FF6B35',
  accentPurple: '#8B5CF6',
  accentPink: '#EC4899',
  accentBlue: '#3B82F6',
  accentCyan: '#06B6D4',
  
  // Text Colors
  textPrimary: '#FFFFFF',
  textSecondary: '#A1A8B8',
  textMuted: '#6B7280',
  textDark: '#1F2937',
  
  // Surface Colors
  cardDark: '#1A1F35',
  cardElevated: '#252A3E',
  borderDark: '#2D3748',
  borderLight: '#374151',
  
  // Chart Colors
  chartPrimary: '#8B5CF6',
  chartSecondary: '#EC4899',
  chartTertiary: '#3B82F6',
}

export const cryptoTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: cryptoColors.accentPurple,
      light: '#A78BFA',
      dark: '#7C3AED',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: cryptoColors.accentOrange,
      light: '#FF8C5A',
      dark: '#E55A2B',
      contrastText: '#FFFFFF',
    },
    success: {
      main: cryptoColors.bullish,
      light: cryptoColors.bullishLight,
      dark: cryptoColors.bullishDark,
    },
    error: {
      main: cryptoColors.bearish,
      light: cryptoColors.bearishLight,
      dark: cryptoColors.bearishDark,
    },
    warning: {
      main: cryptoColors.accentOrange,
    },
    background: {
      default: cryptoColors.backgroundPrimary,
      paper: cryptoColors.cardDark,
    },
    text: {
      primary: cryptoColors.textPrimary,
      secondary: cryptoColors.textSecondary,
    },
    divider: cryptoColors.borderDark,
  },
  typography: {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    h1: {
      fontSize: '36px',
      lineHeight: '44px',
      fontWeight: 700,
      letterSpacing: '-0.02em',
      color: cryptoColors.textPrimary,
    },
    h2: {
      fontSize: '30px',
      lineHeight: '36px',
      fontWeight: 700,
      letterSpacing: '-0.01em',
      color: cryptoColors.textPrimary,
    },
    h3: {
      fontSize: '24px',
      lineHeight: '32px',
      fontWeight: 600,
      color: cryptoColors.textPrimary,
    },
    h4: {
      fontSize: '20px',
      lineHeight: '28px',
      fontWeight: 600,
      color: cryptoColors.textPrimary,
    },
    h5: {
      fontSize: '18px',
      lineHeight: '24px',
      fontWeight: 600,
      color: cryptoColors.textPrimary,
    },
    h6: {
      fontSize: '16px',
      lineHeight: '24px',
      fontWeight: 600,
      color: cryptoColors.textPrimary,
    },
    body1: {
      fontSize: '14px',
      lineHeight: '20px',
      fontWeight: 400,
      color: cryptoColors.textSecondary,
    },
    body2: {
      fontSize: '13px',
      lineHeight: '18px',
      fontWeight: 400,
      color: cryptoColors.textSecondary,
    },
    caption: {
      fontSize: '12px',
      lineHeight: '16px',
      fontWeight: 400,
      color: cryptoColors.textMuted,
    },
    overline: {
      fontSize: '11px',
      lineHeight: '16px',
      fontWeight: 600,
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      color: cryptoColors.textMuted,
    },
  },
  shape: {
    borderRadius: 16,
  },
  shadows: [
    'none',
    '0 1px 3px rgba(0,0,0,0.3)',
    '0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -1px rgba(0,0,0,0.3)',
    '0 10px 15px -3px rgba(0,0,0,0.4), 0 4px 6px -2px rgba(0,0,0,0.3)',
    '0 20px 25px -5px rgba(0,0,0,0.4), 0 10px 10px -5px rgba(0,0,0,0.2)',
    'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none', 'none',
  ] as any,
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 12,
          padding: '12px 24px',
          fontSize: '14px',
        },
        contained: {
          background: `linear-gradient(135deg, ${cryptoColors.accentPurple} 0%, ${cryptoColors.accentPink} 100%)`,
          boxShadow: '0 4px 15px rgba(139, 92, 246, 0.4)',
          '&:hover': {
            background: `linear-gradient(135deg, ${cryptoColors.accentPink} 0%, ${cryptoColors.accentPurple} 100%)`,
            boxShadow: '0 6px 20px rgba(139, 92, 246, 0.5)',
            transform: 'translateY(-2px)',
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
          borderRadius: 20,
          background: `linear-gradient(135deg, ${cryptoColors.cardDark} 0%, ${cryptoColors.cardElevated} 100%)`,
          border: `1px solid ${cryptoColors.borderDark}`,
          boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
          backdropFilter: 'blur(10px)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            boxShadow: '0 12px 40px rgba(139, 92, 246, 0.2)',
            transform: 'translateY(-4px)',
            borderColor: cryptoColors.accentPurple,
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
            backgroundColor: cryptoColors.backgroundSecondary,
            '& fieldset': {
              borderColor: cryptoColors.borderDark,
            },
            '&:hover fieldset': {
              borderColor: cryptoColors.accentPurple,
            },
            '&.Mui-focused fieldset': {
              borderWidth: 2,
              borderColor: cryptoColors.accentPurple,
            },
          },
          '& .MuiInputBase-input': {
            color: cryptoColors.textPrimary,
          },
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          backgroundColor: cryptoColors.backgroundSecondary,
          '& .MuiTableCell-head': {
            fontSize: '12px',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            color: cryptoColors.textSecondary,
            borderBottom: `2px solid ${cryptoColors.accentPurple}`,
          },
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          height: 56,
          backgroundColor: 'transparent',
          '&:nth-of-type(even)': {
            backgroundColor: cryptoColors.backgroundSecondary + '40',
          },
          '&:hover': {
            backgroundColor: cryptoColors.accentPurple + '20',
            cursor: 'pointer',
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: `1px solid ${cryptoColors.borderDark}`,
          fontSize: '14px',
          color: cryptoColors.textPrimary,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: `linear-gradient(135deg, ${cryptoColors.backgroundPrimary} 0%, ${cryptoColors.backgroundSecondary} 100%)`,
          backdropFilter: 'blur(20px)',
          borderBottom: `1px solid ${cryptoColors.borderDark}`,
          boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
        },
      },
    },
  },
})

// Export color constants for use in components
export { cryptoColors }

