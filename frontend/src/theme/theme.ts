import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#165D59',
      dark: '#0E3F3C',
      light: '#4D8E89'
    },
    secondary: {
      main: '#9B5B2E'
    },
    success: {
      main: '#1E7A46'
    },
    warning: {
      main: '#B7791F'
    },
    error: {
      main: '#B42318'
    },
    background: {
      default: '#F6F8FA',
      paper: '#FFFFFF'
    },
    text: {
      primary: '#172026',
      secondary: '#53616B'
    },
    divider: '#DDE3EA'
  },
  typography: {
    fontFamily: ['Inter', 'Segoe UI', 'Roboto', 'Arial', 'sans-serif'].join(','),
    h1: { fontSize: '2rem', fontWeight: 700, letterSpacing: 0 },
    h2: { fontSize: '1.5rem', fontWeight: 700, letterSpacing: 0 },
    h3: { fontSize: '1.25rem', fontWeight: 700, letterSpacing: 0 },
    button: { textTransform: 'none', fontWeight: 700, letterSpacing: 0 }
  },
  shape: {
    borderRadius: 8
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { minHeight: 40 }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: {
          border: '1px solid #DDE3EA',
          boxShadow: '0 1px 2px rgba(16, 24, 40, 0.05)'
        }
      }
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 700,
          color: '#33424D',
          backgroundColor: '#F2F5F7'
        }
      }
    }
  }
});
