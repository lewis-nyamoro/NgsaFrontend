'use client';

import { ReactNode } from 'react';
import { Box, SxProps, Theme } from '@mui/material';

export interface PageContainerProps {
  children: ReactNode;
  maxWidth?: number | string;
  sx?: SxProps<Theme>;
}

export function PageContainer({
  children,
  maxWidth = 1600,
  sx,
}: PageContainerProps) {
  return (
    <Box
      sx={{
        p: { xs: 2, md: 3 },
        maxWidth,
        mx: 'auto',
        ...sx,
      }}
    >
      {children}
    </Box>
  );
}
