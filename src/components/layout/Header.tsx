/**
 * @fileoverview Header Component
 * Top navigation bar with user menu and notifications
 */

"use client";

import { useState } from "react";
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Box,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  ListItemIcon,
  ListItemText,
} from "@mui/material";
import { Menu as MenuIcon, Settings, Logout } from "@mui/icons-material";
import { useRouter } from "next/navigation";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { logout } from "@/store/slices/authSlice";
import { ROUTES } from "@/core/constants";
import DisplayModeToggle from "@/components/common/DisplayModeToggle";
import ThemeSelector from "@/components/common/ThemeSelector";
import { authService } from "@/features/auth";
import { NotificationBadge } from "@/lib/notifications";
import { NavigationButtons } from "@/components/common/navigation/NavigationButtons";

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

  const handleOpenUserMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElUser(event.currentTarget);
    console.log("user there ", user)
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const handleLogout = async () => {
    try {
      // Appel API logout - le token est automatiquement ajouté par l'intercepteur
      await authService.logout();
    } catch (err: unknown) {
      // On ignore l'erreur car on veut déconnecter l'utilisateur quoi qu'il arrive
      console.error("Logout error:", err);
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
        bgcolor: "background.paper",
        borderBottom: "1px solid",
        borderColor: "divider",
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
        <Typography
          variant="h6"
          component="div"
          sx={{ flexGrow: 1, color: "text.primary", ml: 2 }}
        >
          Nyamoro AI
        </Typography>

        {/* Right Section */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          {/* Display Mode Toggle */}
          <DisplayModeToggle />

          {/* Notifications SSE */}
          <NotificationBadge />

          {/* User Menu */}
          <IconButton
            size="large"
            aria-label="account of current user"
            aria-controls="menu-appbar"
            aria-haspopup="true"
            onClick={handleOpenUserMenu}
            color="inherit"
          >
            <Avatar sx={{ width: 32, height: 32, bgcolor: "primary.main" }}>
              {user?.nom?.charAt(0).toUpperCase() || "U"}
            </Avatar>
          </IconButton>

          <Menu
            sx={{ mt: "45px" }}
            id="menu-appbar"
            anchorEl={anchorElUser}
            anchorOrigin={{
              vertical: "top",
              horizontal: "right",
            }}
            keepMounted
            transformOrigin={{
              vertical: "top",
              horizontal: "right",
            }}
            open={Boolean(anchorElUser)}
            onClose={handleCloseUserMenu}
          >
            <Box sx={{ px: 2, py: 1.5, minWidth: 220 }}>
              <Typography variant="subtitle2" fontWeight="bold" noWrap>
                {user?.nom}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                {user?.email}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5, flexWrap: 'wrap' }}>
                <Typography
                  variant="caption"
                  sx={{
                    px: 0.8,
                    py: 0.2,
                    borderRadius: 1,
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                    fontWeight: 600,
                    fontSize: '0.65rem',
                    letterSpacing: 0.3,
                  }}
                >
                  {user?.role}
                </Typography>
                {user?.departmentName && (
                  <Typography
                    variant="caption"
                    sx={{
                      px: 0.8,
                      py: 0.2,
                      borderRadius: 1,
                      bgcolor: 'action.hover',
                      color: 'text.secondary',
                      fontSize: '0.65rem',
                    }}
                  >
                    {user?.departmentName}
                  </Typography>
                )}
              </Box>
              <Typography variant="caption" color="text.disabled" noWrap sx={{ display: 'block', mt: 0.3 }}>
                {user?.companyName}
              </Typography>
            </Box>
            <Divider />
            <ThemeSelector />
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
        </Box>
      </Toolbar>
    </AppBar>
  );
}
