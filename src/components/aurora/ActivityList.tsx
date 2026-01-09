'use client';

import { Avatar, Box, Card, CardContent, Typography } from '@mui/material';

export type ActivityItem = { time: string; activity: string; type: 'meeting'|'task'|'mail'|'report' };

export default function ActivityList({ items }: { items: ActivityItem[] }) {
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" fontWeight="bold" gutterBottom>
          🕐 Activités Récentes
        </Typography>
        {items.map((activity, index) => (
          <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 1.5, mb: 1, borderRadius: 1, backgroundColor: index % 2 === 0 ? 'rgba(0,0,0,0.02)' : 'transparent', '&:hover': { backgroundColor: 'rgba(0,0,0,0.05)' } }}>
            <Avatar sx={{ bgcolor: '#667eea', width: 32, height: 32 }}>
              {activity.type === 'meeting' && '👥'}
              {activity.type === 'task' && '✅'}
              {activity.type === 'mail' && '📧'}
              {activity.type === 'report' && '📊'}
            </Avatar>
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="body2" fontWeight={500}>{activity.activity}</Typography>
              <Typography variant="caption" color="text.secondary">{activity.time}</Typography>
            </Box>
          </Box>
        ))}
      </CardContent>
    </Card>
  );
}
