/**
 * @fileoverview Card Skeleton Loader
 * Skeleton loader for card-based layouts (mobile view)
 */

'use client';

import { Card, CardContent, Skeleton, Box, Stack } from '@mui/material';

interface CardSkeletonProps {
  count?: number;
  fields?: number;
  showActions?: boolean;
}

export function CardSkeleton({ 
  count = 3, 
  fields = 4,
  showActions = true 
}: CardSkeletonProps) {
  return (
    <Stack spacing={2}>
      {Array.from({ length: count }).map((_, index) => (
        <Card key={index}>
          <CardContent>
            {Array.from({ length: fields }).map((_, fieldIndex) => (
              <Box key={fieldIndex} sx={{ mb: 1.5 }}>
                <Skeleton variant="text" width="30%" height={16} />
                <Skeleton variant="text" width="80%" height={20} sx={{ mt: 0.5 }} />
              </Box>
            ))}
            {showActions && (
              <Box sx={{ display: 'flex', gap: 1, mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
                <Skeleton variant="circular" width={32} height={32} />
                <Skeleton variant="circular" width={32} height={32} />
              </Box>
            )}
          </CardContent>
        </Card>
      ))}
    </Stack>
  );
}
