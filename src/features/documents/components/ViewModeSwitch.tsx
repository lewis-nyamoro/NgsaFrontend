/**
 * Composant pour basculer entre la vue dossiers et documents
 */

import React from 'react';
import { ToggleButtonGroup, ToggleButton, Box, Typography } from '@mui/material';
import {
  Folder as FolderIcon,
  InsertDriveFile as DocumentIcon,
} from '@mui/icons-material';

export type ViewType = 'folders' | 'documents';

interface ViewModeSwitchProps {
  value: ViewType;
  onChange: (value: ViewType) => void;
  foldersCount?: number;
  documentsCount?: number;
}

export const ViewModeSwitch: React.FC<ViewModeSwitchProps> = ({
  value,
  onChange,
  foldersCount,
  documentsCount,
}) => {
  return (
    <ToggleButtonGroup
      value={value}
      exclusive
      onChange={(_, newValue) => {
        if (newValue !== null) {
          onChange(newValue);
        }
      }}
      aria-label="mode d'affichage"
      sx={{
        bgcolor: 'background.paper',
        '& .MuiToggleButton-root': {
          px: 2.5,
          py: 1,
          border: '1px solid',
          borderColor: 'divider',
          '&.Mui-selected': {
            bgcolor: 'primary.main',
            color: 'white',
            '&:hover': {
              bgcolor: 'primary.dark',
            },
          },
        },
      }}
    >
      <ToggleButton value="folders" aria-label="vue dossiers">
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <FolderIcon fontSize="small" />
          <Typography variant="body2" fontWeight={500}>
            Dossiers
          </Typography>
          {foldersCount !== undefined && (
            <Box
              sx={{
                ml: 0.5,
                px: 1,
                py: 0.25,
                borderRadius: 1,
                bgcolor: value === 'folders' ? 'rgba(255,255,255,0.2)' : 'action.hover',
                fontSize: '12px',
                fontWeight: 600,
              }}
            >
              {foldersCount}
            </Box>
          )}
        </Box>
      </ToggleButton>

      <ToggleButton value="documents" aria-label="vue documents">
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <DocumentIcon fontSize="small" />
          <Typography variant="body2" fontWeight={500}>
            Documents
          </Typography>
          {documentsCount !== undefined && (
            <Box
              sx={{
                ml: 0.5,
                px: 1,
                py: 0.25,
                borderRadius: 1,
                bgcolor: value === 'documents' ? 'rgba(255,255,255,0.2)' : 'action.hover',
                fontSize: '12px',
                fontWeight: 600,
              }}
            >
              {documentsCount}
            </Box>
          )}
        </Box>
      </ToggleButton>
    </ToggleButtonGroup>
  );
};

export default ViewModeSwitch;
