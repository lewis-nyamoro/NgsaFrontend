'use client';

import { Card, CardContent, Typography, Box, IconButton } from '@mui/material';
import { MoreVert } from '@mui/icons-material';

export default function ChartCard({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box>
            <Typography variant="h6" fontWeight="bold">
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
          <Box>
            {action ?? (
              <IconButton size="small">
                <MoreVert />
              </IconButton>
            )}
          </Box>
        </Box>
        {children}
      </CardContent>
    </Card>
  );
}
