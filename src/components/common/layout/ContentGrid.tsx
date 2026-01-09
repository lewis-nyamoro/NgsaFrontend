'use client';

import { ReactNode } from 'react';
import { Box, SxProps, Theme } from '@mui/material';

export interface ContentGridProps {
  children: ReactNode;
  sidebar?: ReactNode;
  sidebarWidth?: number | string;
  sidebarPosition?: 'left' | 'right';
  gap?: number;
  sx?: SxProps<Theme>;
}

export function ContentGrid({
  children,
  sidebar,
  sidebarWidth = 320,
  sidebarPosition = 'right',
  gap = 3,
  sx,
}: ContentGridProps) {
  if (!sidebar) {
    return <Box sx={sx}>{children}</Box>;
  }

  const mainContent = (
    <Box sx={{ flex: 1, minWidth: 0 }}>{children}</Box>
  );

  const sidebarContent = (
    <Box
      sx={{
        width: { xs: '100%', lg: sidebarWidth },
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        gap,
      }}
    >
      {sidebar}
    </Box>
  );

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', lg: sidebarPosition === 'right' ? `1fr ${sidebarWidth}px` : `${sidebarWidth}px 1fr` },
        gap,
        ...sx,
      }}
    >
      {sidebarPosition === 'left' ? (
        <>
          {sidebarContent}
          {mainContent}
        </>
      ) : (
        <>
          {mainContent}
          {sidebarContent}
        </>
      )}
    </Box>
  );
}
