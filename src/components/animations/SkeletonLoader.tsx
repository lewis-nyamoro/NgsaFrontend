'use client';

import { motion } from 'framer-motion';
import { Box, Paper } from '@mui/material';

interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  borderRadius?: number | string;
  className?: string;
}

export function Skeleton({
  width = '100%',
  height = 20,
  borderRadius = 4,
  className,
}: SkeletonProps) {
  return (
    <motion.div
      animate={{
        opacity: [0.5, 0.8, 0.5],
      }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      className={className}
      style={{
        width,
        height,
        borderRadius,
        backgroundColor: '#E5E7EB',
      }}
    />
  );
}

export function TextSkeleton({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }} className={className}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          width={i === lines - 1 ? '60%' : '100%'}
          height={16}
        />
      ))}
    </Box>
  );
}

export function CardSkeleton({ height = 200 }: { height?: number }) {
  return (
    <Paper sx={{ p: 3, height }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Skeleton width={48} height={48} borderRadius="50%" />
          <Box sx={{ flex: 1 }}>
            <Skeleton width="50%" height={20} />
            <Box sx={{ mt: 1 }}>
              <Skeleton width="30%" height={14} />
            </Box>
          </Box>
        </Box>
        <Skeleton height={60} />
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Skeleton width={80} height={32} borderRadius={16} />
          <Skeleton width={80} height={32} borderRadius={16} />
        </Box>
      </Box>
    </Paper>
  );
}

export function TableRowSkeleton({ columns = 5 }: { columns?: number }) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        p: 2,
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      {Array.from({ length: columns }).map((_, i) => (
        <Skeleton
          key={i}
          width={i === 0 ? 200 : 100}
          height={24}
        />
      ))}
    </Box>
  );
}

export function TableSkeleton({ rows = 5, columns = 5 }: { rows?: number; columns?: number }) {
  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          p: 2,
          borderBottom: '2px solid',
          borderColor: 'divider',
          bgcolor: 'grey.50',
        }}
      >
        {Array.from({ length: columns }).map((_, i) => (
          <Skeleton
            key={i}
            width={i === 0 ? 150 : 80}
            height={16}
          />
        ))}
      </Box>
      {Array.from({ length: rows }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: i * 0.05 }}
        >
          <TableRowSkeleton columns={columns} />
        </motion.div>
      ))}
    </Box>
  );
}

export function GridSkeleton({ 
  items = 6, 
  columns = 3,
  itemHeight = 200,
}: { 
  items?: number; 
  columns?: number;
  itemHeight?: number;
}) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          sm: `repeat(${Math.min(columns, 2)}, 1fr)`,
          md: `repeat(${columns}, 1fr)`,
        },
        gap: 3,
      }}
    >
      {Array.from({ length: items }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.08 }}
        >
          <CardSkeleton height={itemHeight} />
        </motion.div>
      ))}
    </Box>
  );
}

export function StatCardSkeleton() {
  return (
    <Paper sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
        <Skeleton width={48} height={48} borderRadius={12} />
        <Skeleton width={60} height={24} borderRadius={12} />
      </Box>
      <Skeleton width="40%" height={32} />
      <Box sx={{ mt: 1 }}>
        <Skeleton width="60%" height={16} />
      </Box>
    </Paper>
  );
}

export function StatsGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          sm: 'repeat(2, 1fr)',
          lg: `repeat(${count}, 1fr)`,
        },
        gap: 3,
      }}
    >
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
        >
          <StatCardSkeleton />
        </motion.div>
      ))}
    </Box>
  );
}

export function ListSkeleton({ items = 5 }: { items?: number }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {Array.from({ length: items }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.08 }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2 }}>
            <Skeleton width={40} height={40} borderRadius="50%" />
            <Box sx={{ flex: 1 }}>
              <Skeleton width="70%" height={18} />
              <Box sx={{ mt: 1 }}>
                <Skeleton width="40%" height={14} />
              </Box>
            </Box>
            <Skeleton width={24} height={24} borderRadius={4} />
          </Box>
        </motion.div>
      ))}
    </Box>
  );
}

export function ChartSkeleton({ height = 300 }: { height?: number }) {
  return (
    <Paper sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Box>
          <Skeleton width={150} height={24} />
          <Box sx={{ mt: 1 }}>
            <Skeleton width={100} height={16} />
          </Box>
        </Box>
        <Skeleton width={100} height={36} borderRadius={8} />
      </Box>
      <Skeleton height={height} borderRadius={8} />
    </Paper>
  );
}
