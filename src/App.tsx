import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { lightTheme, darkTheme } from './theme/theme';
import AppRoutes from './routes/AppRoutes';
import { useAuthStore, useThemeStore } from './store';

const App: React.FC = () => {
  const initializeAuth = useAuthStore((state) => state.initialize);
  const themeMode = useThemeStore((state) => state.mode);

  useEffect(() => {
    initializeAuth().catch(console.error);
  }, [initializeAuth]);

  const activeTheme = themeMode === 'light' ? lightTheme : darkTheme;

  return (
    <ThemeProvider theme={activeTheme}>
      <CssBaseline />
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ThemeProvider>
  );
};

export default App;