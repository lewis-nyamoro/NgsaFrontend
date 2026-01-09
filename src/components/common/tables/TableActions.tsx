'use client';

import { ReactNode } from 'react';
import { Box, IconButton, Tooltip } from '@mui/material';
import { Visibility, Edit, Delete, MoreVert } from '@mui/icons-material';

export interface TableActionsProps {
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onMore?: (event: React.MouseEvent<HTMLElement>) => void;
  showView?: boolean;
  showEdit?: boolean;
  showDelete?: boolean;
  showMore?: boolean;
  customActions?: ReactNode;
}

export function TableActions({
  onView,
  onEdit,
  onDelete,
  onMore,
  showView = true,
  showEdit = true,
  showDelete = false,
  showMore = true,
  customActions,
}: TableActionsProps) {
  const handleClick = (e: React.MouseEvent, handler?: () => void) => {
    e.stopPropagation();
    handler?.();
  };

  return (
    <Box sx={{ display: 'flex', justifyContent: 'flex-end' }} onClick={(e) => e.stopPropagation()}>
      {customActions}
      
      {showView && onView && (
        <Tooltip title="Voir">
          <IconButton size="small" onClick={(e) => handleClick(e, onView)}>
            <Visibility fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      
      {showEdit && onEdit && (
        <Tooltip title="Modifier">
          <IconButton size="small" onClick={(e) => handleClick(e, onEdit)}>
            <Edit fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      
      {showDelete && onDelete && (
        <Tooltip title="Supprimer">
          <IconButton size="small" onClick={(e) => handleClick(e, onDelete)} color="error">
            <Delete fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      
      {showMore && onMore && (
        <IconButton size="small" onClick={(e) => { e.stopPropagation(); onMore(e); }}>
          <MoreVert fontSize="small" />
        </IconButton>
      )}
    </Box>
  );
}
