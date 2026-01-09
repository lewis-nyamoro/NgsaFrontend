/**
 * @fileoverview Task Stats Card Component
 * Display task statistics with chart
 */

'use client';

import { Paper, Box, Typography, Stack } from '@mui/material';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { statusConfig, TaskStatus } from '../types';

// ============================================
// TYPES
// ============================================

export interface TaskStatData {
  status: TaskStatus;
  count: number;
}

export interface TaskStatsCardProps {
  data: TaskStatData[];
  title?: string;
}

// ============================================
// COMPONENT
// ============================================

export function TaskStatsCard({ data, title = 'Répartition des tâches' }: TaskStatsCardProps) {
  const chartData = data.map((item) => ({
    name: statusConfig[item.status].label,
    value: item.count,
    color: statusConfig[item.status].color,
  }));

  const total = data.reduce((acc, item) => acc + item.count, 0);

  return (
    <Paper sx={{ p: 3, height: '100%' }}>
      <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
        {title}
      </Typography>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
        {/* Chart */}
        <Box sx={{ width: 120, height: 120 }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={35}
                outerRadius={55}
                paddingAngle={2}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </Box>

        {/* Legend */}
        <Stack spacing={1} flex={1}>
          {chartData.map((item) => (
            <Box
              key={item.name}
              sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box
                  sx={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    bgcolor: item.color,
                  }}
                />
                <Typography variant="body2" color="text.secondary">
                  {item.name}
                </Typography>
              </Box>
              <Typography variant="body2" fontWeight={600}>
                {item.value}
              </Typography>
            </Box>
          ))}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              pt: 1,
              borderTop: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Typography variant="body2" fontWeight={600}>
              Total
            </Typography>
            <Typography variant="body2" fontWeight={600}>
              {total}
            </Typography>
          </Box>
        </Stack>
      </Box>
    </Paper>
  );
}
