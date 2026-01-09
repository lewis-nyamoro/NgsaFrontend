'use client';

import { Box, Paper, Typography, Avatar, alpha } from '@mui/material';
import { 
  Campaign, 
  TrendingUp, 
  Support, 
  Handshake, 
  People, 
  Assignment,
  AccountBalance,
  Savings,
  Computer,
  Folder,
  Groups,
  Gavel,
  Email,
  Tv,
  Dashboard,
  SmartToy
} from '@mui/icons-material';
import { aiCapabilities, communicationChannels } from './data';

const iconMap: Record<string, React.ReactNode> = {
  Campaign: <Campaign />,
  TrendingUp: <TrendingUp />,
  Support: <Support />,
  Handshake: <Handshake />,
  People: <People />,
  Assignment: <Assignment />,
  AccountBalance: <AccountBalance />,
  Savings: <Savings />,
  Computer: <Computer />,
  Folder: <Folder />,
  Groups: <Groups />,
  Gavel: <Gavel />,
  Email: <Email />,
  WhatsApp: <Campaign />,
  Tv: <Tv />,
  Dashboard: <Dashboard />,
};

export function AICapabilitiesSection() {
  return (
    <Box sx={{ mb: 4 }}>
      {/* Hero Section */}
      <Paper 
        sx={{ 
          p: 4, 
          mb: 3, 
          background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
          color: 'white',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background decoration */}
        <Box 
          sx={{ 
            position: 'absolute', 
            top: -50, 
            right: -50, 
            width: 200, 
            height: 200, 
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(51,133,240,0.3) 0%, transparent 70%)',
          }} 
        />
        <Box 
          sx={{ 
            position: 'absolute', 
            bottom: -30, 
            left: '30%', 
            width: 150, 
            height: 150, 
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(166,65,250,0.2) 0%, transparent 70%)',
          }} 
        />

        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
            <Avatar 
              sx={{ 
                width: 64, 
                height: 64, 
                bgcolor: alpha('#3385F0', 0.2),
                border: '2px solid',
                borderColor: alpha('#3385F0', 0.5),
              }}
            >
              <SmartToy sx={{ fontSize: 32, color: '#3385F0' }} />
            </Avatar>
            <Box>
              <Typography variant="h4" fontWeight={700}>
                Votre IA NYAMORO
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.8 }}>
                Gestion autonome et intelligente de votre entreprise
              </Typography>
            </Box>
          </Box>

          <Typography variant="body1" sx={{ mb: 3, lineHeight: 1.8, maxWidth: 900 }}>
            Parce que vous êtes Humain, vous ne pouvez pas être partout à la fois, et contrôler avec 
            perfection le rendement franc et honnête de chacun de vos collaborateurs. 
            <strong> L'IA s'occupe de tout cela, pour vous.</strong> Vous n'aurez rien d'autre à faire 
            que d'observer votre tableau de bord, apprécier votre entreprise tourner toute seule, 
            voir vos revenus augmenter, ou donner à l'IA des orientations stratégiques en quelques clics.
          </Typography>
        </Box>
      </Paper>

      {/* Capabilities Grid */}
      <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
        Ce que l'IA NYAMORO fait pour vous
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(4, 1fr)' }, gap: 2, mb: 4 }}>
        {aiCapabilities.map((cap, index) => (
          <Paper 
            key={index}
            sx={{ 
              p: 2, 
              height: '100%',
              transition: 'all 0.2s',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: 3,
              }
            }}
          >
            <Box 
              sx={{ 
                width: 40, 
                height: 40, 
                borderRadius: 2, 
                bgcolor: alpha('#3385F0', 0.1),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#3385F0',
                mb: 1.5,
              }}
            >
              {iconMap[cap.icon]}
            </Box>
            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 0.5 }}>
              {cap.title}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {cap.description}
            </Typography>
          </Paper>
        ))}
      </Box>

      {/* Communication Channels */}
      <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
        Canaux de communication
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        L'IA NYAMORO interagit avec vous, vos collaborateurs, vos clients, vos partenaires et vos prestataires
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' }, gap: 2 }}>
        {communicationChannels.map((channel, index) => (
          <Paper 
            key={index}
            sx={{ 
              p: 2.5, 
              textAlign: 'center',
              border: '1px solid',
              borderColor: 'divider',
              '&:hover': {
                borderColor: '#3385F0',
                bgcolor: alpha('#3385F0', 0.02),
              }
            }}
          >
            <Avatar 
              sx={{ 
                width: 48, 
                height: 48, 
                bgcolor: alpha('#3385F0', 0.1),
                color: '#3385F0',
                mx: 'auto',
                mb: 1.5,
              }}
            >
              {iconMap[channel.icon]}
            </Avatar>
            <Typography variant="subtitle2" fontWeight={600}>
              {channel.title}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {channel.description}
            </Typography>
          </Paper>
        ))}
      </Box>
    </Box>
  );
}
