import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider as MuiThemeProvider, createTheme, CssBaseline, Box, GlobalStyles } from '@mui/material';

// Custom theme declaration
declare module '@mui/material/styles' {
  interface Palette {
    tertiary: Palette['primary'];
    neutral: Palette['primary'];
  }
  interface PaletteOptions {
    tertiary?: PaletteOptions['primary'];
    neutral?: PaletteOptions['primary'];
  }
}

// Animation keyframes
const globalAnimations = {
  '@keyframes fadeIn': {
    '0%': {
      opacity: 0,
    },
    '100%': {
      opacity: 1,
    },
  },
  '@keyframes slideUp': {
    '0%': {
      transform: 'translateY(20px)',
      opacity: 0,
    },
    '100%': {
      transform: 'translateY(0)',
      opacity: 1,
    },
  },
  '@keyframes scaleIn': {
    '0%': {
      transform: 'scale(0.95)',
      opacity: 0,
    },
    '100%': {
      transform: 'scale(1)',
      opacity: 1,
    },
  },
  '@keyframes shimmer': {
    '0%': {
      backgroundPosition: '-1000px 0',
    },
    '100%': {
      backgroundPosition: '1000px 0',
    },
  },
  '@keyframes pulse': {
    '0%': {
      transform: 'scale(1)',
    },
    '50%': {
      transform: 'scale(1.05)',
    },
    '100%': {
      transform: 'scale(1)',
    },
  },
  '@keyframes float': {
    '0%': {
      transform: 'translateY(0px)',
    },
    '50%': {
      transform: 'translateY(-5px)',
    },
    '100%': {
      transform: 'translateY(0px)',
    },
  },
  '@keyframes glow': {
    '0%': {
      boxShadow: '0 0 5px rgba(91, 141, 239, 0.5)',
    },
    '100%': {
      boxShadow: '0 0 20px rgba(91, 141, 239, 0.8)',
    },
  },
  '@keyframes menuFade': {
    '0%': {
      opacity: 0,
      transform: 'translateY(-10px) scale(0.98)',
    },
    '100%': {
      opacity: 1,
      transform: 'translateY(0) scale(1)',
    },
  },
};
import '@fontsource/roboto/300.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';

import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider, useThemeContext } from './contexts/ThemeContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';
import { BrandLogin } from './pages/BrandLogin';
import { AdminLogin } from './pages/AdminLogin';
import { BrandRegister } from './pages/BrandRegister';
import { BrandDashboard } from './pages/BrandDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { Profile } from './pages/Profile';
import { SearchInfluencer } from './pages/SearchInfluencer';
import { AnalyzeChannel } from './pages/AnalyzeChannel';
import MyPlan from './pages/MyPlan';
import AuthCallback from './pages/AuthCallback';
import PaymentSuccess from './pages/PaymentSuccess';
import PaymentCancel from './pages/PaymentCancel';

const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0062FF', // Modern vibrant blue
      light: '#5B8DEF',
      dark: '#0045CB',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#FF4A85', // Vibrant pink
      light: '#FF7EB3',
      dark: '#D70057',
      contrastText: '#FFFFFF',
    },
    error: {
      main: '#FF3D57',
      light: '#FF8B9D',
      dark: '#C51B35',
    },
    warning: {
      main: '#FFAB2F',
      light: '#FFD082',
      dark: '#E58B00',
    },
    info: {
      main: '#0CE0FF',
      light: '#99F0FF',
      dark: '#00A3CC',
    },
    success: {
      main: '#00D895',
      light: '#6EECC6',
      dark: '#00A36F',
    },
    background: {
      default: '#F8FAFF', // Subtle cool white
      paper: '#FFFFFF',
    },
    tertiary: {
      main: '#6366F1', // Indigo
      light: '#818CF8',
      dark: '#4F46E5',
      contrastText: '#FFFFFF',
    },
    neutral: {
      main: '#F0F4FF', // Light blue/gray for sections
      light: '#FFFFFF',
      dark: '#E0E7FF',
      contrastText: '#15173F',
    },
    text: {
      primary: '#15173F', // Deep blue-black
      secondary: '#5D6785', // Medium blue-gray
      disabled: '#9DA5BC',
    },
    grey: {
      50: '#F9FAFB',
      100: '#F0F4FF',
      200: '#E6EEFF',
      300: '#D2DDFA',
      400: '#ABBDE3',
      500: '#8095CD',
      600: '#5B6F9A',
      700: '#3E4D72',
      800: '#293150',
      900: '#15173F',
    },
    divider: 'rgba(21, 23, 63, 0.08)',
  },
  typography: {
    fontFamily: '"Inter", "SF Pro Display", "Roboto", "Helvetica", "Arial", sans-serif',
    fontWeightLight: 300,
    fontWeightRegular: 400,
    fontWeightMedium: 500,
    fontWeightBold: 700,
    h1: {
      fontWeight: 700,
      fontSize: '3.5rem',
      lineHeight: 1.2,
      letterSpacing: '-0.02em',
    },
    h2: {
      fontWeight: 700,
      fontSize: '2.75rem',
      lineHeight: 1.2,
      letterSpacing: '-0.01em',
    },
    h3: {
      fontWeight: 600,
      fontSize: '2.25rem',
      lineHeight: 1.3,
      letterSpacing: '-0.01em',
    },
    h4: {
      fontWeight: 600,
      fontSize: '1.75rem',
      lineHeight: 1.4,
    },
    h5: {
      fontWeight: 600,
      fontSize: '1.375rem',
      lineHeight: 1.4,
    },
    h6: {
      fontWeight: 500,
      fontSize: '1.125rem',
      lineHeight: 1.5,
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.6,
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.6,
    },
    button: {
      fontWeight: 600,
      fontSize: '0.875rem',
      lineHeight: 1.75,
      letterSpacing: '0.01em',
    },
  },
  shape: {
    borderRadius: 12,
  },
  shadows: [
    'none',
    '0px 1px 2px rgba(21, 23, 63, 0.05)', // 1
    '0px 2px 4px rgba(21, 23, 63, 0.06)', // 2
    '0px 4px 8px rgba(21, 23, 63, 0.08)', // 3
    '0px 6px 12px rgba(21, 23, 63, 0.1)', // 4
    '0px 8px 16px rgba(21, 23, 63, 0.12)', // 5
    '0px 12px 24px rgba(21, 23, 63, 0.14)', // 6
    '0px 16px 32px rgba(21, 23, 63, 0.16)', // 7
    '0px 20px 40px rgba(21, 23, 63, 0.18)', // 8
    '0px 24px 48px rgba(21, 23, 63, 0.2)', // 9
    '0px 28px 56px rgba(21, 23, 63, 0.22)', // 10
    '0px 32px 64px rgba(21, 23, 63, 0.24)', // 11
    '0px 36px 72px rgba(21, 23, 63, 0.26)', // 12
    '0px 40px 80px rgba(21, 23, 63, 0.28)', // 13
    '0px 44px 88px rgba(21, 23, 63, 0.3)', // 14
    '0px 48px 96px rgba(21, 23, 63, 0.32)', // 15
    '0px 52px 104px rgba(21, 23, 63, 0.34)', // 16
    '0px 56px 112px rgba(21, 23, 63, 0.36)', // 17
    '0px 60px 120px rgba(21, 23, 63, 0.38)', // 18
    '0px 64px 128px rgba(21, 23, 63, 0.4)', // 19
    '0px 68px 136px rgba(21, 23, 63, 0.42)', // 20
    '0px 72px 144px rgba(21, 23, 63, 0.44)', // 21
    '0px 76px 152px rgba(21, 23, 63, 0.46)', // 22
    '0px 80px 160px rgba(21, 23, 63, 0.48)', // 23
    '0px 84px 168px rgba(21, 23, 63, 0.5)', // 24
  ],
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        '*': {
          boxSizing: 'border-box',
        },
        'html, body': {
          margin: 0,
          padding: 0,
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale',
        },
        '::-webkit-scrollbar': {
          width: '10px',
          height: '10px',
        },
        '::-webkit-scrollbar-thumb': {
          background: '#ABBDE3',
          borderRadius: '5px',
        },
        '::-webkit-scrollbar-track': {
          background: '#F0F4FF',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 12,
          padding: '10px 20px',
          boxShadow: '0px 4px 8px rgba(0, 98, 255, 0.12)',
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0px 6px 12px rgba(0, 98, 255, 0.2)',
          },
          '&:active': {
            transform: 'translateY(0)',
          },
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #0062FF 0%, #6E8AFF 100%)',
          '&:hover': {
            background: 'linear-gradient(135deg, #004ECC 0%, #5B78F2 100%)',
          },
        },
        containedSecondary: {
          background: 'linear-gradient(135deg, #FF4A85 0%, #FF93B8 100%)',
          '&:hover': {
            background: 'linear-gradient(135deg, #E5006B 0%, #FF72A1 100%)',
          },
        },
        outlined: {
          borderWidth: '2px',
          '&:hover': {
            borderWidth: '2px',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0px 6px 16px rgba(21, 23, 63, 0.08)',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          overflow: 'hidden',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0px 12px 24px rgba(21, 23, 63, 0.12)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 16,
        },
        elevation1: {
          boxShadow: '0px 2px 8px rgba(21, 23, 63, 0.06)',
        },
        elevation2: {
          boxShadow: '0px 4px 12px rgba(21, 23, 63, 0.08)',
        },
        elevation3: {
          boxShadow: '0px 6px 16px rgba(21, 23, 63, 0.1)',
        },
        elevation4: {
          boxShadow: '0px 8px 24px rgba(21, 23, 63, 0.12)',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
            transition: 'all 0.2s ease-in-out',
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: '#5B8DEF',
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderWidth: '2px',
            },
          },
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: 12,
          boxShadow: '0px 8px 24px rgba(21, 23, 63, 0.12)',
          animation: 'menuFade 0.2s ease-in-out',
          overflow: 'hidden',
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          padding: '10px 16px',
          borderRadius: 8,
          margin: '2px 4px',
          transition: 'background-color 0.2s ease',
        },
      },
    },
    MuiAvatar: {
      styleOverrides: {
        root: {
          boxShadow: '0px 2px 8px rgba(21, 23, 63, 0.12)',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 500,
          transition: 'all 0.2s ease',
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0px 4px 12px rgba(21, 23, 63, 0.08)',
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          transition: 'transform 0.2s ease, background-color 0.2s ease',
          '&:hover': {
            transform: 'scale(1.05)',
          },
        },
      },
    },
    MuiLink: {
      styleOverrides: {
        root: {
          textDecoration: 'none',
          transition: 'color 0.2s ease',
          '&:hover': {
            textDecoration: 'none',
          },
        },
      },
    },
  },
});

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#5B8DEF', // Lighter blue for dark mode
      light: '#8DB5FF',
      dark: '#2A5DC5',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#FF7EB3', // Lighter pink for dark mode
      light: '#FFA4CA',
      dark: '#D7558D',
      contrastText: '#15173F',
    },
    error: {
      main: '#FF6A80',
      light: '#FF9AA7',
      dark: '#D73A52',
    },
    warning: {
      main: '#FFB84A',
      light: '#FFD082',
      dark: '#E58B00',
    },
    info: {
      main: '#56DBFF',
      light: '#99F0FF',
      dark: '#00A3CC',
    },
    success: {
      main: '#2CE7A7',
      light: '#6EECC6',
      dark: '#00B578',
    },
    background: {
      default: '#0A0C1B', // Deep blue-black
      paper: '#121432', // Deep blue with slight purple tint
    },
    tertiary: {
      main: '#818CF8', // Lighter indigo for dark mode
      light: '#A5B4FC',
      dark: '#6366F1',
      contrastText: '#FFFFFF',
    },
    neutral: {
      main: '#1C2146', // Deep blue-purple for sections
      light: '#252D59',
      dark: '#121432',
      contrastText: '#FFFFFF',
    },
    text: {
      primary: '#FFFFFF',
      secondary: '#A9B5E0', // Light blue-purple
      disabled: '#5D6785',
    },
    grey: {
      50: '#F9FAFB',
      100: '#A9B5E0',
      200: '#8896C8',
      300: '#6877B0',
      400: '#4C5A99',
      500: '#353F71',
      600: '#272E55',
      700: '#1C2146',
      800: '#121432',
      900: '#0A0C1B',
    },
    divider: 'rgba(255, 255, 255, 0.08)',
  },
  typography: {
    fontFamily: '"Plus Jakarta Sans", "Inter", "Helvetica", "Arial", sans-serif',
    fontWeightLight: 300,
    fontWeightRegular: 400,
    fontWeightMedium: 500,
    fontWeightBold: 700,
    h1: {
      fontFamily: '"Plus Jakarta Sans", sans-serif',
      fontWeight: 700,
      fontSize: '3.75rem',
      lineHeight: 1.1,
      letterSpacing: '-0.02em',
    },
    h2: {
      fontFamily: '"Plus Jakarta Sans", sans-serif',
      fontWeight: 700,
      fontSize: '3rem',
      lineHeight: 1.2,
      letterSpacing: '-0.01em',
    },
    h3: {
      fontFamily: '"Plus Jakarta Sans", sans-serif',
      fontWeight: 600,
      fontSize: '2.25rem',
      lineHeight: 1.3,
      letterSpacing: '-0.01em',
    },
    h4: {
      fontFamily: '"Plus Jakarta Sans", sans-serif',
      fontWeight: 600,
      fontSize: '1.75rem',
      lineHeight: 1.4,
    },
    h5: {
      fontFamily: '"Plus Jakarta Sans", sans-serif',
      fontWeight: 600,
      fontSize: '1.375rem',
      lineHeight: 1.4,
    },
    h6: {
      fontFamily: '"Plus Jakarta Sans", sans-serif',
      fontWeight: 500,
      fontSize: '1.125rem',
      lineHeight: 1.5,
    },
    subtitle1: {
      fontFamily: '"Inter", sans-serif',
      fontSize: '1rem',
      lineHeight: 1.5,
      fontWeight: 500,
      letterSpacing: '0.01em',
    },
    subtitle2: {
      fontFamily: '"Inter", sans-serif',
      fontSize: '0.875rem',
      lineHeight: 1.5,
      fontWeight: 500,
      letterSpacing: '0.01em',
    },
    body1: {
      fontFamily: '"Inter", sans-serif',
      fontSize: '1rem',
      lineHeight: 1.7,
    },
    body2: {
      fontFamily: '"Inter", sans-serif',
      fontSize: '0.875rem',
      lineHeight: 1.7,
    },
    button: {
      fontFamily: '"Inter", sans-serif',
      fontWeight: 600,
      fontSize: '0.875rem',
      lineHeight: 1.75,
      letterSpacing: '0.01em',
    },
    caption: {
      fontFamily: '"Inter", sans-serif',
      fontSize: '0.75rem',
      lineHeight: 1.5,
      letterSpacing: '0.02em',
    },
    overline: {
      fontFamily: '"Inter", sans-serif',
      fontSize: '0.75rem',
      fontWeight: 600,
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
    },
  },
  shape: {
    borderRadius: 12,
  },
  shadows: [
    'none',
    '0px 1px 2px rgba(0, 0, 0, 0.25)', // 1
    '0px 2px 4px rgba(0, 0, 0, 0.3)', // 2
    '0px 4px 8px rgba(0, 0, 0, 0.35)', // 3
    '0px 6px 12px rgba(0, 0, 0, 0.4)', // 4
    '0px 8px 16px rgba(0, 0, 0, 0.45)', // 5
    '0px 12px 24px rgba(0, 0, 0, 0.5)', // 6
    '0px 16px 32px rgba(0, 0, 0, 0.55)', // 7
    '0px 20px 40px rgba(0, 0, 0, 0.6)', // 8
    '0px 24px 48px rgba(0, 0, 0, 0.65)', // 9
    '0px 28px 56px rgba(0, 0, 0, 0.7)', // 10
    '0px 32px 64px rgba(0, 0, 0, 0.75)', // 11
    '0px 36px 72px rgba(0, 0, 0, 0.8)', // 12
    '0px 40px 80px rgba(0, 0, 0, 0.85)', // 13
    '0px 44px 88px rgba(0, 0, 0, 0.9)', // 14
    '0px 48px 96px rgba(0, 0, 0, 0.95)', // 15
    '0px 52px 104px rgba(0, 0, 0, 1)', // 16
    '0px 56px 112px rgba(0, 0, 0, 1)', // 17
    '0px 60px 120px rgba(0, 0, 0, 1)', // 18
    '0px 64px 128px rgba(0, 0, 0, 1)', // 19
    '0px 68px 136px rgba(0, 0, 0, 1)', // 20
    '0px 72px 144px rgba(0, 0, 0, 1)', // 21
    '0px 76px 152px rgba(0, 0, 0, 1)', // 22
    '0px 80px 160px rgba(0, 0, 0, 1)', // 23
    '0px 84px 168px rgba(0, 0, 0, 1)', // 24
  ],
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        '*': {
          boxSizing: 'border-box',
        },
        'html, body': {
          margin: 0,
          padding: 0,
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale',
        },
        '::-webkit-scrollbar': {
          width: '10px',
          height: '10px',
        },
        '::-webkit-scrollbar-thumb': {
          background: '#353F71',
          borderRadius: '5px',
        },
        '::-webkit-scrollbar-track': {
          background: '#1C2146',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 12,
          padding: '10px 20px',
          boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.25)',
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0px 6px 16px rgba(0, 0, 0, 0.35)',
          },
          '&:active': {
            transform: 'translateY(0)',
          },
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #5B8DEF 0%, #7FA3FF 100%)',
          '&:hover': {
            background: 'linear-gradient(135deg, #4A7AE2 0%, #6E93FF 100%)',
          },
        },
        containedSecondary: {
          background: 'linear-gradient(135deg, #FF7EB3 0%, #FFA4CA 100%)',
          '&:hover': {
            background: 'linear-gradient(135deg, #E56BA0 0%, #FF8FB6 100%)',
          },
        },
        outlined: {
          borderWidth: '2px',
          '&:hover': {
            borderWidth: '2px',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0px 6px 16px rgba(0, 0, 0, 0.35)',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          background: 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)',
          overflow: 'hidden',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0px 12px 24px rgba(0, 0, 0, 0.5)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          backgroundImage: 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)',
        },
        elevation1: {
          boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.3)',
        },
        elevation2: {
          boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.35)',
        },
        elevation3: {
          boxShadow: '0px 6px 16px rgba(0, 0, 0, 0.4)',
        },
        elevation4: {
          boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.45)',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
            transition: 'all 0.2s ease-in-out',
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: '#5B8DEF',
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderWidth: '2px',
            },
          },
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: 12,
          boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.5)',
          animation: 'menuFade 0.2s ease-in-out',
          background: 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)',
          overflow: 'hidden',
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          padding: '10px 16px',
          borderRadius: 8,
          margin: '2px 4px',
          transition: 'background-color 0.2s ease',
        },
      },
    },
    MuiAvatar: {
      styleOverrides: {
        root: {
          boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.4)',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 500,
          transition: 'all 0.2s ease',
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.35)',
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          transition: 'transform 0.2s ease, background-color 0.2s ease',
          '&:hover': {
            transform: 'scale(1.05)',
          },
        },
      },
    },
    MuiLink: {
      styleOverrides: {
        root: {
          textDecoration: 'none',
          transition: 'color 0.2s ease',
          '&:hover': {
            textDecoration: 'none',
          },
        },
      },
    },
  },
});

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

const AppContent: React.FC = () => {
  const { theme } = useThemeContext();
  const selectedTheme = theme === 'dark' ? darkTheme : lightTheme;

  return (
    <MuiThemeProvider theme={selectedTheme}>
      <CssBaseline />
      <GlobalStyles styles={globalAnimations} />
      <AuthProvider>
        <Router>
          <Box sx={{
            display: 'flex',
            flexDirection: 'column',
            minHeight: '100vh'
          }}>
            <Navbar />
            <Box component="main" sx={{ flexGrow: 1, py: 4, position: 'relative' }}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/brand/login" element={<BrandLogin />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/brand/register" element={<BrandRegister />} />
                <Route path="/auth/callback" element={<AuthCallback />} />
                <Route path="/payment/success" element={<PaymentSuccess />} />
                <Route path="/payment/cancel" element={<PaymentCancel />} />
                <Route
                  path="/brand/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['brand']}>
                      <BrandDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/brand/search-influencer"
                  element={
                    <ProtectedRoute allowedRoles={['brand']}>
                      <SearchInfluencer />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/brand/analyze-channel"
                  element={
                    <ProtectedRoute allowedRoles={['brand']}>
                      <AnalyzeChannel />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/brand/my-plan"
                  element={
                    <ProtectedRoute allowedRoles={['brand']}>
                      <MyPlan />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </Box>
            <Footer />
            <Toaster position="top-right" />
          </Box>
        </Router>
      </AuthProvider>
    </MuiThemeProvider>
  );
}

export default App;
