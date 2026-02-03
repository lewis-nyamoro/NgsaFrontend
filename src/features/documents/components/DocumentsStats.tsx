/**
 * @fileoverview Composant Stats pour la page Documents
 * Affiche les statistiques des documents (total, favoris, partagés, etc.)
 */

import React from 'react';
import { Box, Paper, Avatar, Typography } from '@mui/material';
import { motion } from 'framer-motion';
import { StaggerContainer, StaggerItem } from '@/components/animations/StaggerContainer';
import { StatCardSkeleton } from '@/components/common/loaders/StatCardSkeleton';

export interface StatItem {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
}

interface DocumentsStatsProps {
  stats: StatItem[];
  isLoading?: boolean;
}

export const DocumentsStats: React.FC<DocumentsStatsProps> = ({
  stats,
  isLoading = false,
}) => {
  return (
    <StaggerContainer staggerDelay={0.1} delayChildren={0.2}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, 1fr)',
            md: 'repeat(4, 1fr)',
          },
          gap: 2,
          mb: 3,
        }}
      >
        {isLoading
          ? Array.from({ length: 4 }).map((_, index) => (
              <StatCardSkeleton key={index} />
            ))
          : stats.map((stat) => (
              <StaggerItem key={stat.label}>
                <motion.div
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Paper
                    sx={{
                      p: 2.5,
                      cursor: 'pointer',
                      transition: 'box-shadow 0.2s ease-out',
                      '&:hover': {
                        boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
                      },
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                      }}
                    >
                      <Avatar
                        sx={{
                          bgcolor: `${stat.color}15`,
                          color: stat.color,
                        }}
                      >
                        {stat.icon}
                      </Avatar>
                      <Box>
                        <Typography variant="h5" fontWeight={600}>
                          {stat.value}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {stat.label}
                        </Typography>
                      </Box>
                    </Box>
                  </Paper>
                </motion.div>
              </StaggerItem>
            ))}
      </Box>
    </StaggerContainer>
  );
};
