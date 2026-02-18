'use client';

import { Box, Typography, alpha } from '@mui/material';
import { Check as CheckIcon } from '@mui/icons-material';
import { useAppTheme } from '@/theme/ThemeContext';
import { themeOptions, ThemeId } from '@/theme/themes';

// ============================================
// COMPONENT
// ============================================

export default function ThemeSelector() {
  const { themeId, setThemeId } = useAppTheme();

  return (
    <Box sx={{ px: 2, py: 1.5 }}>
      <Typography
        variant="caption"
        sx={{
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          color: 'text.secondary',
          mb: 1,
          display: 'block',
        }}
      >
        Thème
      </Typography>
      <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
        {themeOptions.map((option) => {
          const isActive = themeId === option.id;
          return (
            <Box
              key={option.id}
              onClick={() => setThemeId(option.id as ThemeId)}
              title={`${option.label} — ${option.description}`}
              sx={{
                position: 'relative',
                width: 36,
                height: 36,
                borderRadius: '50%',
                cursor: 'pointer',
                border: '2px solid',
                borderColor: isActive ? option.preview.primary : 'divider',
                overflow: 'hidden',
                transition: 'all 0.2s ease',
                boxShadow: isActive
                  ? `0 0 0 2px ${alpha(option.preview.primary, 0.3)}`
                  : 'none',
                '&:hover': {
                  transform: 'scale(1.1)',
                  borderColor: option.preview.primary,
                },
              }}
            >
              {/* Top half — primary color */}
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '50%',
                  bgcolor: option.preview.primary,
                }}
              />
              {/* Bottom half — split between secondary and background */}
              <Box
                sx={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  width: '50%',
                  height: '50%',
                  bgcolor: option.preview.secondary,
                }}
              />
              <Box
                sx={{
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  width: '50%',
                  height: '50%',
                  bgcolor: option.preview.background,
                }}
              />
              {/* Active check */}
              {isActive && (
                <Box
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: alpha('#000', 0.25),
                  }}
                >
                  <CheckIcon sx={{ fontSize: 16, color: '#fff', filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.5))' }} />
                </Box>
              )}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
