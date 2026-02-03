/**
 * @fileoverview Header Component
 * Top navigation bar with user menu and notifications
 */

'use client';

import { useState } from 'react';
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Box,
  Avatar,
  Menu,
  MenuItem,
  Badge,
  Divider,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Notifications,
  Settings,
  Logout,
  AccountCircle,
} from '@mui/icons-material';
import { useRouter } from 'next/navigation';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { logout } from '@/store/slices/authSlice';
import { ROUTES } from '@/core/constants';
import DisplayModeToggle from '@/components/common/DisplayModeToggle';
import { authService } from '@/features/auth';
import { NotificationBadge } from '@/lib/notifications';
import { NavigationButtons } from '@/components/common/navigation/NavigationButtons';

// ============================================
// TYPES
// ============================================

interface HeaderProps {
  onMenuClick: () => void;
}

// ============================================
// COMPONENT
// ============================================

export default function Header({ onMenuClick }: HeaderProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const [anchorElUser, setAnchorElUser] = useState<null | HTMLElement>(null);
  const [anchorElNotif, setAnchorElNotif] = useState<null | HTMLElement>(null);
  

  const handleOpenUserMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElUser(event.currentTarget);
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const handleOpenNotifMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElNotif(event.currentTarget);
  };

  const handleCloseNotifMenu = () => {
    setAnchorElNotif(null);
  };

  const handleLogout = async () => {
    try {
      // Appel API logout - le token est automatiquement ajouté par l'intercepteur
      await authService.logout();
    } catch (err: unknown) {
      // On ignore l'erreur car on veut déconnecter l'utilisateur quoi qu'il arrive
      console.error('Logout error:', err);
    } finally {
      // Toujours nettoyer le state Redux et rediriger
      dispatch(logout());
      router.push(ROUTES.login);
    }
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: 'background.paper',
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Toolbar>
        {/* Menu Button */}
        <IconButton
          edge="start"
          color="inherit"
          aria-label="menu"
          onClick={onMenuClick}
          sx={{ mr: 2 }}
        >
          <MenuIcon />
        </IconButton>

        {/* Navigation Buttons */}
        <NavigationButtons variant="compact" />

        {/* Title */}
        <Typography variant="h6" component="div" sx={{ flexGrow: 1, color: 'text.primary', ml: 2 }}>
          Nyamoro AI
        </Typography>

        {/* Right Section */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {/* Display Mode Toggle */}
          <DisplayModeToggle />

          {/* Notifications SSE */}
          <NotificationBadge onClick={handleOpenNotifMenu} />

          {/* User Menu */}
          <IconButton
            size="large"
            aria-label="account of current user"
            aria-controls="menu-appbar"
            aria-haspopup="true"
            onClick={handleOpenUserMenu}
            color="inherit"
          >
            <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
              {user?.nom?.charAt(0).toUpperCase() || 'U'}
            </Avatar>
          </IconButton>

          <Menu
            sx={{ mt: '45px' }}
            id="menu-appbar"
            anchorEl={anchorElUser}
            anchorOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            keepMounted
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            open={Boolean(anchorElUser)}
            onClose={handleCloseUserMenu}
          >
            <Box sx={{ px: 2, py: 1 }}>
              <Typography variant="subtitle1" fontWeight="bold">
                {user?.nom}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {user?.role} • {user?.companyName}
              </Typography>
            </Box>
            <Divider />
            <MenuItem onClick={handleCloseUserMenu}>
              <ListItemIcon>
                <Settings fontSize="small" />
              </ListItemIcon>
              <ListItemText>Paramètres</ListItemText>
            </MenuItem>
            <MenuItem onClick={handleLogout}>
              <ListItemIcon>
                <Logout fontSize="small" />
              </ListItemIcon>
              <ListItemText>Déconnexion</ListItemText>
            </MenuItem>
          </Menu>

          {/* Notifications Menu */}
          <Menu
            sx={{ mt: '45px' }}
            id="menu-notifications"
            anchorEl={anchorElNotif}
            anchorOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            keepMounted
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            open={Boolean(anchorElNotif)}
            onClose={handleCloseNotifMenu}
          >
            <Box sx={{ px: 2, py: 1, minWidth: 300 }}>
              <Typography variant="subtitle1" fontWeight="bold">
                Notifications
              </Typography>
            </Box>
            <Divider />
            <MenuItem onClick={handleCloseNotifMenu}>
              <Typography variant="body2">Nouvelle tâche assignée</Typography>
            </MenuItem>
            <MenuItem onClick={handleCloseNotifMenu}>
              <Typography variant="body2">Document partagé avec vous</Typography>
            </MenuItem>
            <MenuItem onClick={handleCloseNotifMenu}>
              <Typography variant="body2">Réunion dans 30 minutes</Typography>
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
