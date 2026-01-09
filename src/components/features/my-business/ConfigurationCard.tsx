'use client';

import { Box, Paper, Typography, IconButton, Chip, LinearProgress, alpha, Tooltip } from '@mui/material';
import { 
  CheckCircle, 
  RadioButtonUnchecked, 
  PlayArrow,
  Language,
  Share,
  Business,
  Inventory,
  AccountBalance,
  CreditCard,
  Savings,
  Payment,
  People,
  MenuBook,
  EmojiEvents,
  PhoneAndroid,
  Description,
  Gavel,
  Cloud,
  Calculate,
  Security,
  Tv,
  ArrowForward
} from '@mui/icons-material';
import { ConfigurationStep } from './types';

interface ConfigurationCardProps {
  step: ConfigurationStep;
  onClick: () => void;
}

const iconMap: Record<string, React.ReactNode> = {
  Language: <Language />,
  Share: <Share />,
  Business: <Business />,
  Inventory: <Inventory />,
  AccountBalance: <AccountBalance />,
  CreditCard: <CreditCard />,
  Savings: <Savings />,
  Payment: <Payment />,
  People: <People />,
  MenuBook: <MenuBook />,
  EmojiEvents: <EmojiEvents />,
  PhoneAndroid: <PhoneAndroid />,
  Description: <Description />,
  Gavel: <Gavel />,
  Cloud: <Cloud />,
  Calculate: <Calculate />,
  Security: <Security />,
  Tv: <Tv />,
};

const categoryColors: Record<string, string> = {
  marketing: '#F68D2A',
  finance: '#099F69',
  hr: '#3385F0',
  legal: '#A641FA',
  tech: '#0DA6D6',
};

const statusConfig = {
  pending: { label: 'À configurer', color: 'default' as const },
  in_progress: { label: 'En cours', color: 'warning' as const },
  completed: { label: 'Terminé', color: 'success' as const },
  skipped: { label: 'Ignoré', color: 'default' as const },
};

export function ConfigurationCard({ step, onClick }: ConfigurationCardProps) {
  const color = categoryColors[step.category];
  const status = statusConfig[step.status];
  const Icon = iconMap[step.icon] || <RadioButtonUnchecked />;

  return (
    <Paper
      onClick={onClick}
      sx={{
        p: 2.5,
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        border: '1px solid',
        borderColor: step.status === 'completed' ? alpha(color, 0.3) : 'divider',
        bgcolor: step.status === 'completed' ? alpha(color, 0.04) : 'background.paper',
        '&:hover': {
          borderColor: color,
          transform: 'translateY(-2px)',
          boxShadow: `0 4px 20px ${alpha(color, 0.15)}`,
        },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
        {/* Icon */}
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: alpha(color, 0.1),
            color: color,
            flexShrink: 0,
          }}
        >
          {step.status === 'completed' ? <CheckCircle /> : Icon}
        </Box>

        {/* Content */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            <Typography variant="subtitle2" fontWeight={600} noWrap>
              {step.title}
            </Typography>
            {step.required && (
              <Tooltip title="Configuration requise">
                <Chip 
                  label="Requis" 
                  size="small" 
                  sx={{ 
                    height: 18, 
                    fontSize: '0.65rem',
                    bgcolor: alpha('#D02241', 0.1),
                    color: '#D02241',
                  }} 
                />
              </Tooltip>
            )}
          </Box>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
            {step.description}
          </Typography>

          {/* Progress */}
          {step.status === 'in_progress' && (
            <Box sx={{ mb: 1 }}>
              <LinearProgress 
                variant="determinate" 
                value={step.progress} 
                sx={{ 
                  height: 4, 
                  borderRadius: 2,
                  bgcolor: alpha(color, 0.2),
                  '& .MuiLinearProgress-bar': { bgcolor: color }
                }} 
              />
            </Box>
          )}

          {/* Status */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Chip 
              label={status.label} 
              size="small" 
              color={status.color}
              sx={{ height: 22, fontSize: '0.7rem' }}
            />
            <IconButton 
              size="small" 
              sx={{ 
                color: color,
                bgcolor: alpha(color, 0.1),
                '&:hover': { bgcolor: alpha(color, 0.2) }
              }}
            >
              {step.status === 'completed' ? <CheckCircle fontSize="small" /> : <ArrowForward fontSize="small" />}
            </IconButton>
          </Box>
        </Box>
      </Box>
    </Paper>
  );
}
