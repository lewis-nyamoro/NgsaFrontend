'use client';

import { ReactNode } from 'react';
import {
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
  SxProps,
  Theme,
} from '@mui/material';

export interface ActionMenuItem {
  id: string;
  label: string;
  icon?: ReactNode;
  onClick: () => void;
  color?: string;
  dividerAfter?: boolean;
  dividerBefore?: boolean;
  disabled?: boolean;
}

export interface ActionMenuProps {
  anchorEl: HTMLElement | null;
  open: boolean;
  onClose: () => void;
  items: ActionMenuItem[];
  minWidth?: number;
  sx?: SxProps<Theme>;
}

export function ActionMenu({
  anchorEl,
  open,
  onClose,
  items,
  minWidth = 180,
  sx,
}: ActionMenuProps) {
  const handleItemClick = (item: ActionMenuItem) => {
    item.onClick();
    onClose();
  };

  return (
    <Menu
      anchorEl={anchorEl}
      open={open}
      onClose={onClose}
      PaperProps={{ sx: { minWidth, ...sx } }}
    >
      {items.map((item, index) => (
        <div key={item.id}>
          {item.dividerBefore && <Divider />}
          <MenuItem
            onClick={() => handleItemClick(item)}
            disabled={item.disabled}
            sx={{ color: item.color }}
          >
            {item.icon && (
              <ListItemIcon sx={{ color: item.color }}>
                {item.icon}
              </ListItemIcon>
            )}
            <ListItemText>{item.label}</ListItemText>
          </MenuItem>
          {item.dividerAfter && <Divider />}
        </div>
      ))}
    </Menu>
  );
}
