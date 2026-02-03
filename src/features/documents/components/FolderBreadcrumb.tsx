/**
 * Composant Fil d'Ariane pour la navigation dans les dossiers
 */

import React from 'react';
import { Breadcrumbs, Link, Typography, Box, Chip } from '@mui/material';
import {
  NavigateNext,
  Folder as FolderIcon,
  Home as HomeIcon,
} from '@mui/icons-material';
import { Folder } from '@/types/folder';

interface FolderBreadcrumbProps {
  breadcrumbs: Folder[];
  onNavigate: (folderId: string | null) => void;
  showHome?: boolean;
}

export const FolderBreadcrumb: React.FC<FolderBreadcrumbProps> = ({
  breadcrumbs,
  onNavigate,
  showHome = true,
}) => {
  return (
    <Box
      sx={{
        py: 1.5,
        px: 2,
        bgcolor: 'background.paper',
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Breadcrumbs
        separator={<NavigateNext fontSize="small" sx={{ color: 'text.secondary' }} />}
        aria-label="navigation fil d'ariane"
        sx={{
          '& .MuiBreadcrumbs-separator': {
            mx: 0.5,
          },
        }}
      >
        {/* Lien vers la racine */}
        {showHome && (
          <Link
            component="button"
            onClick={() => onNavigate(null)}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              color: 'text.primary',
              textDecoration: 'none',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 500,
              transition: 'all 0.2s',
              '&:hover': {
                color: 'primary.main',
                textDecoration: 'none',
              },
            }}
          >
            <HomeIcon sx={{ fontSize: 18 }} />
            Tous les dossiers
          </Link>
        )}

        {/* Dossiers intermédiaires */}
        {breadcrumbs.map((folder, index) => {
          const isLast = index === breadcrumbs.length - 1;

          if (isLast) {
            // Dernier élément (dossier actuel) - non cliquable
            return (
              <Box
                key={folder.id}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                }}
              >
                <FolderIcon sx={{ fontSize: 18, color: 'primary.main' }} />
                <Typography
                  sx={{
                    fontSize: '14px',
                    fontWeight: 600,
                    color: 'primary.main',
                  }}
                >
                  {folder.name}
                </Typography>
                {folder.department && (
                  <Chip
                    label={folder.department.code}
                    size="small"
                    sx={{
                      ml: 1,
                      height: 20,
                      fontSize: '11px',
                      bgcolor: 'primary.light',
                      color: 'primary.dark',
                    }}
                  />
                )}
              </Box>
            );
          }

          // Éléments intermédiaires - cliquables
          return (
            <Link
              key={folder.id}
              component="button"
              onClick={() => onNavigate(folder.id)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                color: 'text.secondary',
                textDecoration: 'none',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 500,
                transition: 'all 0.2s',
                '&:hover': {
                  color: 'primary.main',
                  textDecoration: 'none',
                },
              }}
            >
              <FolderIcon sx={{ fontSize: 18 }} />
              {folder.name}
            </Link>
          );
        })}
      </Breadcrumbs>
    </Box>
  );
};

export default FolderBreadcrumb;
