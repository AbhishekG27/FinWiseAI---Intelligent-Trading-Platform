import { createTheme } from '@mui/material/styles'

// Enhanced Professional Trading Platform Color Palette
const tradingColors = {
  // Base Backgrounds
  backgroundPrimary: '#0F172A',      // Dark Blue (updated from spec)
  backgroundSecondary: '#1E293B',    // Dark Grey (cards)
  backgroundCard: '#1E293B',         // Card backgrounds
  backgroundElevated: '#334155',     // Raised elements
  
  // Primary Accent Colors (from spec)
  accentPurple: '#8B5CF6',            // Purple - Primary brand
  accentCyan: '#06B6D4',              // Cyan - Secondary accent
  accentSuccess: '#10B981',           // Green - Success
  accentWarning: '#F59E0B',           // Yellow - Warning
  accentError: '#EF4444',             // Red - Error
  accentInfo: '#3B82F6',              // Blue - Info
  
  // Legacy colors (for compatibility)
  accentSuccessLight: '#34D399',      // Light Green
  accentErrorLight: '#F87171',        // Light Red
  
  // Text Colors
  textPrimary: '#F8FAFC',             // Primary text (white)
  textSecondary: '#94A3B8',           // Secondary text
  textMuted: '#64748B',               // Muted text
  textDisabled: '#475569',            // Disabled text
  
  // Border & Divider
  borderDark: 'rgba(255, 255, 255, 0.05)',
  borderLight: 'rgba(255, 255, 255, 0.1)',
  borderAccent: 'rgba(0, 217, 255, 0.3)',
  
  // Glass Effects
  glassBackground: 'rgba(26, 31, 46, 0.7)',
  glassBorder: 'rgba(255, 255, 255, 0.1)',
  
  // Chart Colors
  chartPositive: '#00E676',
  chartNegative: '#FF3D71',
  chartNeutral: '#00D9FF',
  chartGrid: 'rgba(255, 255, 255, 0.05)',
}

export const tradingViewTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: tradingColors.accentCyan,
      light: '#33E0FF',
      dark: '#00B8D4',
      contrastText: '#0A0E1A',
    },
    secondary: {
      main: tradingColors.accentPurple,
      light: '#A78BFA',
      dark: '#7C3AED',
      contrastText: '#FFFFFF',
    },
    success: {
      main: tradingColors.accentSuccess,
      light: tradingColors.accentSuccessLight,
      dark: '#00C853',
    },
    error: {
      main: tradingColors.accentError,
      light: tradingColors.accentErrorLight,
      dark: '#E91E63',
    },
    warning: {
      main: '#FFB74D',
    },
    info: {
      main: tradingColors.accentInfo,
    },
    background: {
      default: tradingColors.backgroundPrimary,
      paper: tradingColors.backgroundCard,
    },
    text: {
      primary: tradingColors.textPrimary,
      secondary: tradingColors.textSecondary,
    },
    divider: tradingColors.borderDark,
  },
  typography: {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    h1: {
      fontSize: '36px',
      lineHeight: '44px',
      fontWeight: 700,
      letterSpacing: '-0.02em',
      color: tradingColors.textPrimary,
    },
    h2: {
      fontSize: '30px',
      lineHeight: '36px',
      fontWeight: 700,
      letterSpacing: '-0.01em',
      color: tradingColors.textPrimary,
    },
    h3: {
      fontSize: '24px',
      lineHeight: '32px',
      fontWeight: 600,
      color: tradingColors.textPrimary,
    },
    h4: {
      fontSize: '20px',
      lineHeight: '28px',
      fontWeight: 600,
      color: tradingColors.textPrimary,
    },
    h5: {
      fontSize: '18px',
      lineHeight: '24px',
      fontWeight: 600,
      color: tradingColors.textPrimary,
    },
    h6: {
      fontSize: '16px',
      lineHeight: '24px',
      fontWeight: 600,
      color: tradingColors.textPrimary,
    },
    body1: {
      fontSize: '14px',
      lineHeight: '20px',
      fontWeight: 400,
      color: tradingColors.textSecondary,
    },
    body2: {
      fontSize: '13px',
      lineHeight: '18px',
      fontWeight: 400,
      color: tradingColors.textSecondary,
    },
    caption: {
      fontSize: '12px',
      lineHeight: '16px',
      fontWeight: 400,
      color: tradingColors.textMuted,
    },
    overline: {
      fontSize: '11px',
      lineHeight: '16px',
      fontWeight: 600,
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      color: tradingColors.textMuted,
    },
  },
  shape: {
    borderRadius: 16,
  },
  shadows: [
    'none',
    '0 2px 4px rgba(0, 0, 0, 0.2)',
    '0 4px 8px rgba(0, 0, 0, 0.3)',
    '0 8px 16px rgba(0, 0, 0, 0.4)',
    '0 12px 24px rgba(0, 0, 0, 0.5)',
    '0 16px 32px rgba(0, 0, 0, 0.6)',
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
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        },
        contained: {
          background: `linear-gradient(135deg, ${tradingColors.accentPurple} 0%, ${tradingColors.accentCyan} 100%)`,
          boxShadow: '0 4px 15px rgba(139, 92, 246, 0.4)',
          '&:hover': {
            background: `linear-gradient(135deg, ${tradingColors.accentCyan} 0%, ${tradingColors.accentPurple} 100%)`,
            boxShadow: '0 8px 24px rgba(0, 217, 255, 0.5)',
            transform: 'translateY(-2px)',
          },
          '&:active': {
            transform: 'translateY(0) scale(0.98)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          background: `linear-gradient(135deg, ${tradingColors.backgroundCard} 0%, ${tradingColors.backgroundSecondary} 100%)`,
          border: `1px solid ${tradingColors.borderDark}`,
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.37)',
          backdropFilter: 'blur(20px)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '2px',
            background: `linear-gradient(90deg, ${tradingColors.accentPurple} 0%, ${tradingColors.accentCyan} 100%)`,
            opacity: 0,
            transition: 'opacity 0.3s',
          },
          '&:hover': {
            boxShadow: '0 12px 40px rgba(0, 217, 255, 0.2)',
            transform: 'translateY(-8px) rotateX(2deg)',
            borderColor: tradingColors.borderAccent,
            '&::before': {
              opacity: 1,
            },
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
            backgroundColor: tradingColors.backgroundSecondary,
            transition: 'all 0.2s ease-out',
            '& fieldset': {
              borderColor: tradingColors.borderDark,
            },
            '&:hover fieldset': {
              borderColor: tradingColors.accentCyan,
            },
            '&.Mui-focused fieldset': {
              borderWidth: 2,
              borderColor: tradingColors.accentCyan,
              boxShadow: `0 0 10px ${tradingColors.accentCyan}40`,
            },
          },
          '& .MuiInputBase-input': {
            color: tradingColors.textPrimary,
          },
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          backgroundColor: tradingColors.backgroundSecondary,
          '& .MuiTableCell-head': {
            fontSize: '12px',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            color: tradingColors.textSecondary,
            borderBottom: `2px solid ${tradingColors.accentCyan}`,
          },
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          height: 56,
          backgroundColor: 'transparent',
          transition: 'all 0.2s ease',
          '&:nth-of-type(even)': {
            backgroundColor: `${tradingColors.backgroundSecondary}40`,
          },
          '&:hover': {
            backgroundColor: `${tradingColors.accentCyan}15`,
            cursor: 'pointer',
            transform: 'translateX(4px)',
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: `1px solid ${tradingColors.borderDark}`,
          fontSize: '14px',
          color: tradingColors.textPrimary,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: `linear-gradient(135deg, ${tradingColors.backgroundPrimary} 0%, ${tradingColors.backgroundSecondary} 100%)`,
          backdropFilter: 'blur(20px)',
          borderBottom: `1px solid ${tradingColors.borderDark}`,
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          backdropFilter: 'blur(10px)',
          fontWeight: 600,
        },
      },
    },
  },
})

// Export color constants for use in components
export { tradingColors }

