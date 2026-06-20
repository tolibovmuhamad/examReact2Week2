import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
  Typography,
  Avatar,
  useMediaQuery,
  useTheme,
  BottomNavigation,
  BottomNavigationAction,
  Paper,
  Menu,
  MenuItem,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  Payments as PaymentsIcon,
  ContactPage as ContactPageIcon,
  Folder as FolderIcon,
  Logout as LogoutIcon,
  Notifications as NotificationsIcon,
  Translate as TranslateIcon,
  Brightness4 as Brightness4Icon,
  Brightness7 as Brightness7Icon,
} from '@mui/icons-material';
import { useAuthStore, useThemeStore } from '../store';
import { useTranslation } from 'react-i18next';

interface MainLayoutProps {
  children: React.ReactNode;
}

// Side navigation item representation
interface NavigationItem {
  text: string;
  icon: React.ReactNode;
  path: string;
}

/**
 * Main Layout Shell: Provides a persistent sidebar navigation on desktop,
 * a top header bar, and a bottom navigation menu on mobile devices.
 */
const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const { t, i18n } = useTranslation();
  const { mode: themeMode, toggleTheme } = useThemeStore();
  const { user, logout } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();

  // Screen size check: true if mobile/tablet screen widths
  const isMobileScreen = useMediaQuery(theme.breakpoints.down('md'));
  
  // State to control mobile sidebar drawer visibility
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  
  // State for language selection popover anchor element
  const [languageMenuAnchorElement, setLanguageMenuAnchorElement] = useState<null | HTMLElement>(null);

  // List of links in sidebar
  const navigationItems: NavigationItem[] = [
    { text: t('common.dashboard'), icon: <DashboardIcon />, path: '/dashboard' },
    { text: t('common.debts'), icon: <PaymentsIcon />, path: '/debts' },
    { text: t('common.contacts'), icon: <ContactPageIcon />, path: '/contacts' },
    { text: t('common.folders'), icon: <FolderIcon />, path: '/folders' },
  ];

  const handleDrawerToggle = () => {
    setIsMobileDrawerOpen(!isMobileDrawerOpen);
  };

  const handleNavigation = (path: string) => {
    navigate(path);
    setIsMobileDrawerOpen(false); // Close sidebar on mobile
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  /**
   * Helper function to resolve localized title depending on current route.
   */
  const getPageTitle = (): string => {
    const currentPath = location.pathname;
    
    if (currentPath === '/dashboard') {
      return t('layout.title_dashboard');
    }
    if (currentPath === '/debts') {
      return t('layout.title_debts');
    }
    if (currentPath === '/contacts') {
      return t('layout.title_contacts');
    }
    if (currentPath === '/folders') {
      return t('layout.title_folders');
    }
    return 'Qarz';
  };

 
  const getUserAvatarInitials = (): string => {
    const userName = user?.name;
    if (userName) {
      const initials = userName.substring(0, 2).toUpperCase();
      return initials;
    }
    return 'U';
  };

  // ----------------------------------------------------
  // Drawer Content Rendering Block (Sidebar)
  // ----------------------------------------------------
  const renderDrawerContent = () => {
    let logoutButtonColor = 'error.main';
    if (theme.palette.mode === 'dark') {
      logoutButtonColor = '#ffb3ad'; // light red accent on dark themes
    }

    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          bgcolor: 'background.paper',
          borderRight: '1px solid',
          borderColor: 'divider',
          p: 2,
        }}
      >
        {/* Brand App Title */}
        <Box sx={{ px: 1, py: 2, mb: 2 }}>
          <Typography
            variant="h4"
            sx={{
              fontFamily: 'Manrope, sans-serif',
              fontWeight: 800,
              color: 'text.primary',
              letterSpacing: '-0.02em',
            }}
          >
            Qarz
          </Typography>
          <Typography
            variant="caption"
            sx={{
              fontFamily: 'Inter, sans-serif',
              color: 'text.secondary',
              opacity: 0.6,
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              fontWeight: 500,
            }}
          >
            {t('layout.silent_partner')}
          </Typography>
        </Box>

        {/* Sidebar Links */}
        <List sx={{ flexGrow: 1, p: 0, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {navigationItems.map((item) => {
            const isActive = location.pathname === item.path;
            
            // Choose colors based on active tab state
            let buttonBackgroundColor = 'transparent';
            let buttonTextColor = 'text.secondary';
            let buttonFontWeight = 500;
            if (isActive) {
              buttonBackgroundColor = 'secondary.main';
              buttonTextColor = 'secondary.contrastText';
              buttonFontWeight = 700;
            }

            return (
              <ListItem key={item.text} disablePadding>
                <ListItemButton
                  onClick={() => handleNavigation(item.path)}
                  sx={{
                    borderRadius: 2,
                    py: 1,
                    px: 2,
                    bgcolor: buttonBackgroundColor,
                    color: buttonTextColor,
                    fontWeight: buttonFontWeight,
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      bgcolor: isActive ? 'secondary.main' : 'action.hover',
                      color: isActive ? 'secondary.contrastText' : 'text.primary',
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      color: 'inherit',
                      minWidth: 36,
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.text}
                    slotProps={{
                      primary: {
                        sx: {
                          fontSize: '14px',
                          fontWeight: buttonFontWeight,
                          fontFamily: 'Inter, sans-serif',
                        },
                      },
                    }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>

        {/* Sidebar Logout Action */}
        <Box sx={{ mt: 'auto', pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <List sx={{ p: 0 }}>
            <ListItem disablePadding>
              <ListItemButton
                onClick={handleLogout}
                sx={{
                  borderRadius: 2,
                  py: 1,
                  px: 2,
                  color: logoutButtonColor,
                  '&:hover': {
                    bgcolor: 'rgba(255, 84, 81, 0.08)',
                  },
                }}
              >
                <ListItemIcon sx={{ color: 'inherit', minWidth: 36 }}>
                  <LogoutIcon />
                </ListItemIcon>
                <ListItemText
                  primary={t('common.logout')}
                  slotProps={{
                    primary: {
                      sx: {
                        fontSize: '14px',
                        fontWeight: 600,
                        fontFamily: 'Inter, sans-serif',
                      },
                    },
                  }}
                />
              </ListItemButton>
            </ListItem>
          </List>
        </Box>
      </Box>
    );
  };

  // ----------------------------------------------------
  // Top Header Bar Rendering Block
  // ----------------------------------------------------
  const renderTopHeaderBar = () => {
    const isLanguageMenuOpen = languageMenuAnchorElement !== null;
    const isLightMode = themeMode === 'light';

    // Header blurred background color based on theme
    let headerBackgroundColor = 'rgba(248, 250, 252, 0.8)';
    if (theme.palette.mode === 'dark') {
      headerBackgroundColor = 'rgba(6, 9, 15, 0.8)';
    }

    // Language list items fontWeights
    const currentLanguage = i18n.language || '';
    const isRussianActive = currentLanguage.startsWith('ru');
    const isTajikActive = currentLanguage.startsWith('tj') || currentLanguage.startsWith('tg');
    const isEnglishActive = currentLanguage.startsWith('en');

    // Language dropdown menu background theme colors
    let languageMenuBackgroundColor = 'background.paper';
    if (theme.palette.mode === 'dark') {
      languageMenuBackgroundColor = '#1C212C';
    }

    return (
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 1100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: { xs: 2, md: 3 },
          py: 1.5,
          borderBottom: '1px solid',
          borderColor: 'divider',
          backdropFilter: 'blur(12px)',
          bgcolor: headerBackgroundColor,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {isMobileScreen && (
            <IconButton onClick={handleDrawerToggle} sx={{ color: 'text.primary', p: 0.5 }}>
              <MenuIcon />
            </IconButton>
          )}
          <Typography
            variant="h6"
            sx={{
              fontFamily: 'Manrope, sans-serif',
              fontWeight: 700,
              color: 'text.primary',
              fontSize: { xs: '20px', md: '24px' },
            }}
          >
            {getPageTitle()}
          </Typography>
        </Box>

        {/* Action icons (Notifications, Dark/Light Mode, Languages, Profile) */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <IconButton sx={{ color: 'text.secondary', p: 1 }}>
            <NotificationsIcon />
          </IconButton>
          
          <IconButton onClick={toggleTheme} sx={{ color: 'text.secondary', p: 1 }}>
            {isLightMode ? <Brightness4Icon /> : <Brightness7Icon />}
          </IconButton>
          
          <IconButton
            onClick={(event) => setLanguageMenuAnchorElement(event.currentTarget)}
            sx={{ color: 'text.secondary', p: 1 }}
          >
            <TranslateIcon />
          </IconButton>
          
          <Menu
            anchorEl={languageMenuAnchorElement}
            open={isLanguageMenuOpen}
            onClose={() => setLanguageMenuAnchorElement(null)}
            slotProps={{
              paper: {
                sx: {
                  bgcolor: languageMenuBackgroundColor,
                  border: '1px solid',
                  borderColor: 'divider',
                  mt: 1,
                },
              },
            }}
          >
            <MenuItem
              onClick={() => {
                i18n.changeLanguage('ru');
                setLanguageMenuAnchorElement(null);
              }}
              sx={{
                color: 'text.primary',
                fontWeight: isRussianActive ? 'bold' : 'normal',
              }}
            >
              RU
            </MenuItem>
            <MenuItem
              onClick={() => {
                i18n.changeLanguage('tj');
                setLanguageMenuAnchorElement(null);
              }}
              sx={{
                color: 'text.primary',
                fontWeight: isTajikActive ? 'bold' : 'normal',
              }}
            >
              TJ
            </MenuItem>
            <MenuItem
              onClick={() => {
                i18n.changeLanguage('en');
                setLanguageMenuAnchorElement(null);
              }}
              sx={{
                color: 'text.primary',
                fontWeight: isEnglishActive ? 'bold' : 'normal',
              }}
            >
              EN
            </MenuItem>
          </Menu>

          {/* User Avatar Card */}
          <Avatar
            sx={{
              width: 32,
              height: 32,
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              fontWeight: 700,
              fontSize: '14px',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            {getUserAvatarInitials()}
          </Avatar>
        </Box>
      </Box>
    );
  };

  // ----------------------------------------------------
  // Bottom Mobile Navigation Rendering Block
  // ----------------------------------------------------
  const renderMobileBottomNavigation = () => {
    return (
      <Paper
        elevation={10}
        sx={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          bgcolor: 'background.paper',
          borderTop: '1px solid',
          borderColor: 'divider',
          zIndex: 1000,
        }}
      >
        <BottomNavigation
          value={location.pathname}
          onChange={(_, newValue) => handleNavigation(newValue)}
          showLabels
          sx={{
            bgcolor: 'transparent',
            height: 56,
            '& .MuiBottomNavigationAction-root': {
              color: 'text.secondary',
              '&.Mui-selected': {
                color: 'primary.main',
              },
            },
          }}
        >
          <BottomNavigationAction
            label={t('common.dashboard')}
            value="/dashboard"
            icon={<DashboardIcon />}
          />
          <BottomNavigationAction
            label={t('common.debts')}
            value="/debts"
            icon={<PaymentsIcon />}
          />
          <BottomNavigationAction
            label={t('common.contacts')}
            value="/contacts"
            icon={<ContactPageIcon />}
          />
          <BottomNavigationAction
            label={t('common.folders')}
            value="/folders"
            icon={<FolderIcon />}
          />
        </BottomNavigation>
      </Paper>
    );
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Desktop Persistent Sidebar Drawer */}
      {!isMobileScreen && (
        <Box component="nav" sx={{ width: 264, flexShrink: 0 }}>
          <Drawer
            variant="permanent"
            open
            sx={{
              '& .MuiDrawer-paper': {
                width: 264,
                boxSizing: 'border-box',
                border: 'none',
              },
            }}
          >
            {renderDrawerContent()}
          </Drawer>
        </Box>
      )}

      {/* Mobile Drawer */}
      {isMobileScreen && (
        <Drawer
          variant="temporary"
          open={isMobileDrawerOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }} // improves performance on mobile
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': {
              width: 264,
              boxSizing: 'border-box',
              border: 'none',
            },
          }}
        >
          {renderDrawerContent()}
        </Drawer>
      )}

      {/* Main Content Area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          pb: isMobileScreen ? 8 : 0, // Space for bottom nav bar on mobile screens
        }}
      >
        {renderTopHeaderBar()}

        {/* Content Canvas */}
        <Box sx={{ p: { xs: 2, md: 3 }, flexGrow: 1, overflowY: 'auto' }}>
          {children}
        </Box>
      </Box>

      {/* Mobile Bottom Navigation Menu */}
      {isMobileScreen && renderMobileBottomNavigation()}
    </Box>
  );
};

export default MainLayout;

