'use client';

import { ReactNode, useState } from 'react';
import { IconButton, Box } from '@mui/material';
import { MoreVert } from '@mui/icons-material';
import { ActionMenu, ActionMenuItem } from './ActionMenu';

export interface ContextMenuProps {
  items: ActionMenuItem[];
  icon?: ReactNode;
  size?: 'small' | 'medium' | 'large';
}

export function ContextMenu({
  items,
  icon = <MoreVert fontSize="small" />,
  size = 'small',
}: ContextMenuProps) {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const handleOpen = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <Box onClick={(e) => e.stopPropagation()}>
      <IconButton size={size} onClick={handleOpen}>
        {icon}
      </IconButton>
      <ActionMenu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        items={items}
      />
    </Box>
  );
}
