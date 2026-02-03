/**
 * @fileoverview Composant de navigation contextuelle pour les pages
 * Affiche un fil d'Ariane (breadcrumb) avec navigation
 */

import React from 'react';
import { Box, Breadcrumbs, Link, Typography, IconButton, Tooltip } from '@mui/material';
import {
  Home as HomeIcon,
  NavigateNext as NavigateNextIcon,
  ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';
import { useRouter } from 'next/navigation';
import { useNavigationHistory } from '@/hooks/useNavigationHistory';

export interface BreadcrumbItem {
  label: string;
  path?: string;
  icon?: React.ReactNode;
}

interface PageNavigationProps {
  breadcrumbs: BreadcrumbItem[];
  showBackButton?: boolean;
  onBack?: () => void;
}

export const PageNavigation: React.FC<PageNavigationProps> = ({
  breadcrumbs,
  showBackButton = true,
  onBack,
}) => {
  const router = useRouter();
  const { canGoBack, goBack } = useNavigationHistory();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      goBack();
    }
  };

  const handleBreadcrumbClick = (path?: string) => {
    if (path) {
      router.push(path);
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        mb: 3,
        px: 3,
        py: 2,
        bgcolor: 'background.paper',
        borderRadius: 1,
        boxShadow: 1,
      }}
    >
      {/* Bouton Retour */}
      {showBackButton && (
        <Tooltip title="Retour" arrow>
          <span>
            <IconButton
              onClick={handleBack}
              disabled={!canGoBack && !onBack}
              size="small"
              sx={{
                color: 'primary.main',
                '&:hover': {
                  bgcolor: 'primary.lighter',
                },
                '&.Mui-disabled': {
                  color: 'action.disabled',
                },
              }}
            >
              <ArrowBackIcon />
            </IconButton>
          </span>
        </Tooltip>
      )}

      {/* Fil d'Ariane */}
      <Breadcrumbs
        separator={<NavigateNextIcon fontSize="small" />}
        aria-label="breadcrumb"
        sx={{ flexGrow: 1 }}
      >
        {breadcrumbs.map((item, index) => {
          const isLast = index === breadcrumbs.length - 1;

          if (isLast) {
            return (
              <Box
                key={index}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                }}
              >
                {item.icon}
                <Typography color="text.primary" fontWeight="medium">
                  {item.label}
                </Typography>
              </Box>
            );
          }

          return (
            <Link
              key={index}
              underline="hover"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                cursor: item.path ? 'pointer' : 'default',
                color: 'text.secondary',
                '&:hover': {
                  color: 'primary.main',
                },
              }}
              onClick={() => handleBreadcrumbClick(item.path)}
            >
              {item.icon}
              <Typography variant="body2">{item.label}</Typography>
            </Link>
          );
        })}
      </Breadcrumbs>
    </Box>
  );
};
