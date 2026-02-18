'use client';

import { ReactNode } from 'react';
import { Button, Box, Avatar, Typography, Divider, Chip, Stack } from '@mui/material';
import { BaseModal } from './BaseModal';

export interface ViewModalField {
  label: string;
  value: string | ReactNode;
  icon?: ReactNode;
  iconBgColor?: string;
  iconColor?: string;
}

export interface ViewModalProps {
  open: boolean;
  onClose: () => void;
  title: string | ReactNode;
  subtitle?: string;
  avatar?: ReactNode;
  fields?: ViewModalField[];
  children?: ReactNode;
  tags?: string[];
  status?: ReactNode;
  actions?: ReactNode;
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}

export function ViewModal({
  open,
  onClose,
  title,
  subtitle,
  avatar,
  fields = [],
  children,
  tags,
  status,
  actions,
  maxWidth = 'sm',
}: ViewModalProps) {
  const titleContent = avatar ? (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      {avatar}
      <Box>
        {typeof title === 'string' ? (
          <Typography variant="h6" fontWeight={600}>
            {title}
          </Typography>
        ) : (
          title
        )}
        {subtitle && (
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </Box>
    </Box>
  ) : (
    title
  );

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title={titleContent}
      maxWidth={maxWidth}
      actions={actions}
    >
      <Box>
        {fields.length > 0 && (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
              gap: 2,
              mb: 3,
            }}
          >
            {fields.map((field, index) => (
              <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                {field.icon && (
                  <Avatar
                    sx={{
                      bgcolor: field.iconBgColor || '#FBF0EE',
                      width: 40,
                      height: 40,
                    }}
                  >
                    <Box sx={{ color: field.iconColor || '#8B3A2F', display: 'flex' }}>
                      {field.icon}
                    </Box>
                  </Avatar>
                )}
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    {field.label}
                  </Typography>
                  {typeof field.value === 'string' ? (
                    <Typography variant="body2" fontWeight={500}>
                      {field.value}
                    </Typography>
                  ) : (
                    field.value
                  )}
                </Box>
              </Box>
            ))}
          </Box>
        )}

        {children}

        {(tags || status) && (
          <>
            <Divider sx={{ my: 2 }} />
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {status}
              {tags?.map((tag) => (
                <Chip key={tag} label={tag} size="small" />
              ))}
            </Stack>
          </>
        )}
      </Box>
    </BaseModal>
  );
}
