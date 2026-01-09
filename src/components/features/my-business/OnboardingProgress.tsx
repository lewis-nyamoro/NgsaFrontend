'use client';

import { Box, Paper, Typography, LinearProgress, Chip, Avatar, alpha } from '@mui/material';
import { 
  CheckCircle, 
  Campaign, 
  AccountBalance, 
  People, 
  Gavel, 
  Computer,
  TrendingUp
} from '@mui/icons-material';
import { OnboardingProgress as ProgressType } from './types';

interface OnboardingProgressProps {
  progress: ProgressType;
  businessName: string;
  businessType: string;
}

const categories = [
  { key: 'marketing', label: 'Marketing', icon: <Campaign />, color: '#F68D2A' },
  { key: 'finance', label: 'Finance', icon: <AccountBalance />, color: '#099F69' },
  { key: 'hr', label: 'RH', icon: <People />, color: '#3385F0' },
  { key: 'legal', label: 'Juridique', icon: <Gavel />, color: '#A641FA' },
  { key: 'tech', label: 'Technique', icon: <Computer />, color: '#0DA6D6' },
];

export function OnboardingProgress({ progress, businessName, businessType }: OnboardingProgressProps) {
  const isComplete = progress.overall === 100;

  return (
    <Paper sx={{ p: 3, mb: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar 
            sx={{ 
              width: 56, 
              height: 56, 
              bgcolor: isComplete ? '#099F69' : '#3385F0',
              fontSize: '1.5rem'
            }}
          >
            {isComplete ? <CheckCircle /> : <TrendingUp />}
          </Avatar>
          <Box>
            <Typography variant="h5" fontWeight={700}>{businessName}</Typography>
            <Typography variant="body2" color="text.secondary">
              {businessType} • Configuration {isComplete ? 'terminée' : 'en cours'}
            </Typography>
          </Box>
        </Box>
        <Chip 
          label={`${progress.overall}% complété`}
          color={isComplete ? 'success' : 'primary'}
          sx={{ fontWeight: 600, fontSize: '0.9rem', py: 2, px: 1 }}
        />
      </Box>

      {/* Overall Progress */}
      <Box sx={{ mb: 3 }}>
        <LinearProgress 
          variant="determinate" 
          value={progress.overall} 
          sx={{ 
            height: 12, 
            borderRadius: 6,
            bgcolor: 'grey.200',
            '& .MuiLinearProgress-bar': {
              borderRadius: 6,
              background: isComplete 
                ? 'linear-gradient(90deg, #099F69 0%, #0DA6D6 100%)'
                : 'linear-gradient(90deg, #3385F0 0%, #A641FA 100%)',
            }
          }} 
        />
      </Box>

      {/* Category Progress */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(5, 1fr)' }, gap: 2 }}>
        {categories.map((cat) => {
          const value = progress[cat.key as keyof ProgressType];
          return (
            <Box 
              key={cat.key}
              sx={{ 
                p: 2, 
                borderRadius: 2, 
                bgcolor: alpha(cat.color, 0.08),
                border: '1px solid',
                borderColor: alpha(cat.color, 0.2),
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <Box sx={{ color: cat.color }}>{cat.icon}</Box>
                <Typography variant="body2" fontWeight={600}>{cat.label}</Typography>
              </Box>
              <LinearProgress 
                variant="determinate" 
                value={value} 
                sx={{ 
                  height: 6, 
                  borderRadius: 3,
                  bgcolor: alpha(cat.color, 0.2),
                  '& .MuiLinearProgress-bar': {
                    borderRadius: 3,
                    bgcolor: cat.color,
                  }
                }} 
              />
              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                {value}%
              </Typography>
            </Box>
          );
        })}
      </Box>
    </Paper>
  );
}
