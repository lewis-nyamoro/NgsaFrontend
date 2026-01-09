'use client';

import { ReactNode } from 'react';
import { Box, SxProps, Theme } from '@mui/material';

export interface FormRowProps {
  children: ReactNode;
  columns?: number;
  gap?: number;
  sx?: SxProps<Theme>;
}

export function FormRow({
  children,
  columns = 2,
  gap = 2,
  sx,
}: FormRowProps) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gap,
        ...sx,
      }}
    >
      {children}
    </Box>
  );
}
