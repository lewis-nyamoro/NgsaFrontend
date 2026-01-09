'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  IconButton,
  Collapse,
  Typography,
  Avatar,
  alpha,
  Tooltip,
} from '@mui/material';
import {
  Dashboard,
  Folder,
  Description,
  Mail,
  Assignment,
  CheckCircle,
  AccountBalance,
  TrendingUp,
  SwapHoriz,
  People,
  PersonAdd,
  EmojiEvents,
  Campaign,
  Lock,
  Build,
  Business,
  Settings,
  ChevronLeft,
  ChevronRight,
  ExpandLess,
  ExpandMore,
  Map,
} from '@mui/icons-material';
import { DRAWER_WIDTH } from '@/lib/constants';
import { useDisplayMode } from '@/hooks/useDisplayMode';

interface MenuItem {
  title: string;
  path: string;
  icon: React.ReactNode;
  color?: string;
  children?: MenuItem[];
  section?: string;
  /** If true, this item is shown in Essential mode */
  essential?: boolean;
}

// Full menu items - essential: true means shown in Essential mode
const menuItems: MenuItem[] = [
  {
    title: 'Dashboard',
    path: '/dashboard',
    icon: <Dashboard />,
    color: '#3385F0',
    essential: true, // Core feature
  },
  {
    title: 'GED',
    path: '/ged',
    icon: <Folder />,
    color: '#F68D2A',
    essential: true, // Core feature
    children: [
      { title: 'Documents', path: '/ged/documents', icon: <Description />, color: '#F68D2A', essential: true },
      { title: 'Courriers', path: '/ged/courriers', icon: <Mail />, color: '#F68D2A' },
    ],
  },
  {
    title: 'Feuilles de Route',
    path: '/roadmaps',
    icon: <Map />,
    color: '#A641FA',
  },
  {
    title: 'Tâches',
    path: '/tasks',
    icon: <CheckCircle />,
    color: '#099F69',
    essential: true, // Core feature
  },
  {
    title: 'Finances',
    path: '/finances',
    icon: <AccountBalance />,
    color: '#0DA6D6',
    essential: true, // Core feature
    children: [
      { title: 'Vue Générale', path: '/finances', icon: <TrendingUp />, color: '#0DA6D6', essential: true },
      { title: 'Caisses', path: '/finances/caisses', icon: <AccountBalance />, color: '#0DA6D6' },
      { title: 'Mouvements', path: '/finances/mouvements', icon: <SwapHoriz />, color: '#0DA6D6' },
    ],
  },
  {
    title: 'Ressources Humaines',
    path: '/hr',
    icon: <People />,
    color: '#D02241',
    children: [
      { title: 'Employés', path: '/hr/employees', icon: <People />, color: '#D02241' },
      { title: 'Recrutement', path: '/hr/recruitment', icon: <PersonAdd />, color: '#D02241' },
      { title: 'Points & Primes', path: '/hr/points', icon: <EmojiEvents />, color: '#D02241' },
    ],
  },
  {
    title: 'Marketing',
    path: '/marketing',
    icon: <Campaign />,
    color: '#F68D2A',
    section: 'Outils',
  },
  {
    title: 'Mots de Passe',
    path: '/passwords',
    icon: <Lock />,
    color: '#77878F',
  },
  {
    title: 'Utilitaires',
    path: '/utilities',
    icon: <Build />,
    color: '#77878F',
  },
  {
    title: 'My Business',
    path: '/my-business',
    icon: <Business />,
    color: '#3385F0',
    section: 'Configuration',
  },
  {
    title: 'Paramètres',
    path: '/settings',
    icon: <Settings />,
    color: '#77878F',
    essential: true, // Always needed
  },
];

interface SidebarProps {
  open: boolean;
  onToggle: () => void;
}

export default function Sidebar({ open, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { isEssential } = useDisplayMode();
  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  // Filter menu items based on display mode
  const filteredMenuItems = isEssential
    ? menuItems
        .filter((item) => item.essential)
        .map((item) => ({
          ...item,
          // Also filter children in essential mode
          children: item.children?.filter((child) => child.essential),
          // Remove section headers in essential mode for cleaner look
          section: undefined,
        }))
    : menuItems;

  // Auto-expand parent menu when child is active
  useEffect(() => {
    menuItems.forEach((item) => {
      if (item.children) {
        const isChildActive = item.children.some(
          (child) => pathname === child.path || pathname?.startsWith(child.path + '/')
        );
        if (isChildActive && !expandedItems.includes(item.path)) {
          setExpandedItems((prev) => [...prev, item.path]);
        }
      }
    });
  }, [pathname]);

  const handleToggleExpand = (path: string) => {
    setExpandedItems((prev) =>
      prev.includes(path) ? prev.filter((item) => item !== path) : [...prev, path]
    );
  };

  const handleNavigate = (path: string) => {
    router.push(path);
  };

  const renderMenuItem = (item: MenuItem, depth = 0) => {
    const isActive = pathname === item.path;
    const isParentActive = pathname?.startsWith(item.path + '/') || pathname === item.path;
    const isExpanded = expandedItems.includes(item.path);
    const hasChildren = item.children && item.children.length > 0;
    const color = item.color || '#3385F0';

    return (
      <Box key={item.path}>
        {/* Section header */}
        {item.section && open && (
          <Typography
            variant="caption"
            sx={{
              px: 3,
              py: 1.5,
              display: 'block',
              color: 'text.secondary',
              fontWeight: 700,
              textTransform: 'uppercase',
              fontSize: '0.65rem',
              letterSpacing: '0.5px',
              mt: 2,
            }}
          >
            {item.section}
          </Typography>
        )}

        <ListItem disablePadding sx={{ display: 'block', px: 1.5, py: 0.25 }}>
          <ListItemButton
            onClick={() => {
              if (hasChildren) {
                handleToggleExpand(item.path);
              } else {
                handleNavigate(item.path);
              }
            }}
            sx={{
              minHeight: 44,
              justifyContent: open ? 'initial' : 'center',
              px: 1.5,
              py: 1,
              borderRadius: 2,
              transition: 'all 0.2s ease',
              bgcolor: isActive ? alpha(color, 0.12) : 'transparent',
              '&:hover': {
                bgcolor: isActive ? alpha(color, 0.16) : alpha(color, 0.06),
              },
              ...(depth > 0 && {
                ml: open ? 4 : 0,
                minHeight: 38,
              }),
            }}
          >
            <Box
              sx={{
                minWidth: 0,
                mr: open ? 1.5 : 'auto',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 32,
                height: 32,
                borderRadius: 1.5,
                bgcolor: isActive || isParentActive ? color : alpha(color, 0.1),
                color: isActive || isParentActive ? 'white' : color,
                transition: 'all 0.2s ease',
                boxShadow: isActive ? `0 4px 12px ${alpha(color, 0.4)}` : 'none',
                '& .MuiSvgIcon-root': {
                  fontSize: depth > 0 ? 16 : 18,
                },
              }}
            >
              {item.icon}
            </Box>
            {open && (
              <>
                <ListItemText
                  primary={item.title}
                  sx={{
                    '& .MuiTypography-root': {
                      fontSize: depth > 0 ? '0.8rem' : '0.875rem',
                      fontWeight: isActive ? 600 : 500,
                      color: isActive ? color : 'text.primary',
                    },
                  }}
                />
                {hasChildren && (
                  <Box
                    sx={{
                      color: 'text.secondary',
                      transition: 'transform 0.2s',
                      transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                    }}
                  >
                    <ExpandMore sx={{ fontSize: 18 }} />
                  </Box>
                )}
              </>
            )}
          </ListItemButton>
        </ListItem>

        {hasChildren && (
          <Collapse in={isExpanded && open} timeout="auto" unmountOnExit>
            <List component="div" disablePadding sx={{ py: 0.5 }}>
              {item.children!.map((child) => renderMenuItem(child, depth + 1))}
            </List>
          </Collapse>
        )}
      </Box>
    );
  };

  return (
    <Drawer
      variant="permanent"
      open={open}
      sx={{
        width: open ? DRAWER_WIDTH.full : DRAWER_WIDTH.collapsed,
        flexShrink: 0,
        whiteSpace: 'nowrap',
        boxSizing: 'border-box',
        '& .MuiDrawer-paper': {
          width: open ? DRAWER_WIDTH.full : DRAWER_WIDTH.collapsed,
          transition: (theme) =>
            theme.transitions.create('width', {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.enteringScreen,
            }),
          overflowX: 'hidden',
          bgcolor: 'background.paper',
          borderRight: '1px solid',
          borderColor: 'divider',
          boxShadow: '4px 0 24px rgba(0,0,0,0.04)',
        },
      }}
    >
      {/* Logo Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: open ? 'space-between' : 'center',
          px: open ? 2 : 1,
          py: 2,
          minHeight: 64,
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        {open && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar
              sx={{
                width: 36,
                height: 36,
                bgcolor: 'primary.main',
                fontSize: '1rem',
                fontWeight: 700,
                background: 'linear-gradient(135deg, #3385F0 0%, #A641FA 100%)',
              }}
            >
              N
            </Avatar>
            <Box>
              <Typography variant="subtitle2" fontWeight={700} sx={{ lineHeight: 1.2 }}>
                NGSA
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
                Enterprise Suite
              </Typography>
            </Box>
          </Box>
        )}
        <IconButton
          onClick={onToggle}
          size="small"
          sx={{
            bgcolor: 'grey.100',
            '&:hover': { bgcolor: 'grey.200' },
          }}
        >
          {open ? <ChevronLeft fontSize="small" /> : <ChevronRight fontSize="small" />}
        </IconButton>
      </Box>

      {/* Navigation */}
      <Box sx={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', py: 1 }}>
        {/* Essential mode indicator */}
        {isEssential && open && (
          <Box
            sx={{
              mx: 2,
              mb: 1,
              px: 1.5,
              py: 0.75,
              borderRadius: 1.5,
              bgcolor: alpha('#099F69', 0.1),
              border: '1px solid',
              borderColor: alpha('#099F69', 0.2),
            }}
          >
            <Typography
              variant="caption"
              sx={{
                color: '#099F69',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
              }}
            >
              ✓ Mode Essentiel
            </Typography>
          </Box>
        )}
        <List sx={{ px: 0 }}>
          {filteredMenuItems.map((item) => renderMenuItem(item))}
        </List>
      </Box>

      {/* Footer - Hidden in Essential mode */}
      {open && !isEssential && (
        <Box
          sx={{
            p: 2,
            borderTop: '1px solid',
            borderColor: 'divider',
            bgcolor: alpha('#3385F0', 0.04),
          }}
        >
          <Box
            sx={{
              p: 2,
              borderRadius: 2,
              background: 'linear-gradient(135deg, #3385F0 0%, #A641FA 100%)',
              color: 'white',
              textAlign: 'center',
            }}
          >
            <Typography variant="caption" sx={{ opacity: 0.9, display: 'block' }}>
              Version Pro
            </Typography>
            <Typography variant="subtitle2" fontWeight={600}>
              NGSA v2.0
            </Typography>
          </Box>
        </Box>
      )}
    </Drawer>
  );
}
