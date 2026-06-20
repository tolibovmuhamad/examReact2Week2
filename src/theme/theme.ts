import { createTheme, type Theme } from '@mui/material/styles';

const commonTypography = {
  fontFamily: 'Inter, sans-serif',
  h1: {
    fontFamily: 'Manrope, sans-serif',
    fontWeight: 800,
  },
  h2: {
    fontFamily: 'Manrope, sans-serif',
    fontWeight: 700,
  },
  h3: {
    fontFamily: 'Manrope, sans-serif',
    fontWeight: 700,
  },
  h4: {
    fontFamily: 'Manrope, sans-serif',
    fontWeight: 600,
  },
  h5: {
    fontFamily: 'Manrope, sans-serif',
    fontWeight: 600,
  },
  h6: {
    fontFamily: 'Manrope, sans-serif',
    fontWeight: 600,
  },
  body1: {
    fontFamily: 'Inter, sans-serif',
  },
  body2: {
    fontFamily: 'Inter, sans-serif',
  },
  button: {
    fontFamily: 'Inter, sans-serif',
    textTransform: 'none' as const,
    fontWeight: 600,
  },
};

const commonComponents = {
  MuiButton: {
    styleOverrides: {
      root: ({ ownerState }: { ownerState: any }) => ({
        borderRadius: '8px',
        padding: '8px 16px',
        ...(ownerState.variant === 'contained' && ownerState.color === 'primary' && {
          backgroundColor: '#6366F1',
          color: '#ffffff',
          '&:hover': {
            backgroundColor: '#4f46e5',
          },
        }),
      }),
    },
  },
  MuiCard: {
    styleOverrides: {
      root: ({ theme }: { theme: Theme }) => ({
        backgroundColor: theme.palette.background.paper,
        borderRadius: '16px',
        border: `1px solid ${theme.palette.divider}`,
        backgroundImage: 'none',
      }),
    },
  },
  MuiDialog: {
    styleOverrides: {
      paper: ({ theme }: { theme: Theme }) => ({
        backgroundColor: theme.palette.mode === 'dark' ? '#1C212C' : theme.palette.background.paper,
        borderRadius: '20px',
        border: `1px solid ${theme.palette.divider}`,
        backgroundImage: 'none',
      }),
    },
  },
};

export const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#6366F1', // Indigo (CTA, solid buttons)
      light: '#c0c1ff', // Light indigo accent
      dark: '#494bd6',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#4ae176', // Green (Positive progress / receivable)
      contrastText: '#003915',
    },
    error: {
      main: '#ff5451', // Red (Negative progress / payable)
      light: '#ffb4ab',
      contrastText: '#ffffff',
    },
    warning: {
      main: '#ffb3ad', // Amber/Neutral progress
      contrastText: '#410004',
    },
    background: {
      default: '#06090F', // Level 0 - Obsidian Canvas
      paper: '#10141C', // Level 1 - Cards/Tiles
    },
    text: {
      primary: '#e4e1ed', // on-surface
      secondary: '#c7c4d7', // on-surface-variant
    },
    divider: 'rgba(255, 255, 255, 0.05)',
  },
  typography: commonTypography,
  shape: {
    borderRadius: 8,
  },
  components: commonComponents,
});

export const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#6366F1', // Indigo
      light: '#a5b4fc',
      dark: '#4f46e5',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#16a34a', // Green
      contrastText: '#ffffff',
    },
    error: {
      main: '#dc2626', // Red
      light: '#fca5a5',
      contrastText: '#ffffff',
    },
    warning: {
      main: '#d97706', // Amber
      contrastText: '#ffffff',
    },
    background: {
      default: '#f8fafc', // Level 0 - Slate Canvas
      paper: '#ffffff', // Level 1 - White Cards
    },
    text: {
      primary: '#0f172a', // dark slate
      secondary: '#475569', // grey-slate
    },
    divider: 'rgba(15, 23, 42, 0.08)',
  },
  typography: commonTypography,
  shape: {
    borderRadius: 8,
  },
  components: commonComponents,
});

export default darkTheme;
