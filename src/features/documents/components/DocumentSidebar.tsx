/**
 * @fileoverview Document Sidebar Component
 * Sidebar with storage stats and categories
 */

'use client';

import {
  Box,
  Paper,
  Typography,
  Avatar,
  Chip,
  Stack,
  Button,
  LinearProgress,
} from '@mui/material';
import { CloudUpload, Folder, ArrowForward } from '@mui/icons-material';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

// ============================================
// TYPES
// ============================================

export interface StorageData {
  name: string;
  value: number;
  color: string;
  label?: string;
}

export interface CategoryData {
  name: string;
  count: number;
  color: string;
}

export interface DocumentSidebarProps {
  storageData: StorageData[];
  categoryData: CategoryData[];
  usedStorage: string;
  totalStorage: string;
  usagePercent: number;
  onUploadClick?: () => void;
  onCategoryClick?: (category: string) => void;
  onViewAllCategories?: () => void;
}

// ============================================
// COMPONENT
// ============================================

export function DocumentSidebar({
  storageData,
  categoryData,
  usedStorage,
  totalStorage,
  usagePercent,
  onUploadClick,
  onCategoryClick,
  onViewAllCategories,
}: DocumentSidebarProps) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Quick Upload */}
      <Paper
        sx={{
          p: 3,
          border: '2px dashed',
          borderColor: 'primary.light',
          bgcolor: 'primary.light',
          textAlign: 'center',
          cursor: 'pointer',
          transition: 'all 0.2s',
          '&:hover': {
            borderColor: 'primary.main',
            bgcolor: 'primary.main',
            '& .MuiTypography-root, & .MuiSvgIcon-root': {
              color: 'white',
            },
          },
        }}
        onClick={onUploadClick}
      >
        <CloudUpload sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
        <Typography variant="subtitle1" fontWeight={600} color="primary.main">
          Glissez vos fichiers ici
        </Typography>
        <Typography variant="body2" color="text.secondary">
          ou cliquez pour parcourir
        </Typography>
      </Paper>

            {/* Categories */}
      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" fontWeight={600}>
            Catégories
          </Typography>
          <Button size="small" endIcon={<ArrowForward />} onClick={onViewAllCategories}>
            Voir tout
          </Button>
        </Box>
        <Stack spacing={1.5}>
          {categoryData.map((cat) => (
            <Box
              key={cat.name}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                p: 1.5,
                borderRadius: 1,
                bgcolor: 'grey.50',
                cursor: 'pointer',
                '&:hover': { bgcolor: 'grey.100' },
              }}
              onClick={() => onCategoryClick?.(cat.name)}
            >
              <Avatar sx={{ width: 32, height: 32, bgcolor: `${cat.color}15`, color: cat.color }}>
                <Folder sx={{ fontSize: 18 }} />
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography variant="body2" fontWeight={500}>
                  {cat.name}
                </Typography>
              </Box>
              <Chip label={cat.count} size="small" sx={{ height: 20, fontSize: '0.7rem' }} />
            </Box>
          ))}
        </Stack>
      </Paper>

      {/* Storage Stats */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
          Espace de stockage
        </Typography>
        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography variant="body2" color="text.secondary">
              {totalStorage === '—'
                ? `${usedStorage} utilisé`
                : `${usedStorage} / ${totalStorage}`}
            </Typography>
            {totalStorage !== '—' && (
              <Typography variant="body2" fontWeight={600}>
                {usagePercent}%
              </Typography>
            )}
          </Box>
          <LinearProgress
            variant={totalStorage === '—' ? 'indeterminate' : 'determinate'}
            value={usagePercent}
            sx={{ height: 8, borderRadius: 4, bgcolor: 'grey.200' }}
          />
        </Box>
        <ResponsiveContainer width="100%" height={150}>
          <PieChart>
            <Pie
              data={storageData}
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={60}
              paddingAngle={4}
              dataKey="value"
            >
              {storageData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <Stack spacing={1}>
          {storageData.map((item) => (
            <Box key={item.name} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: item.color }} />
                <Typography variant="body2">{item.name}</Typography>
              </Box>
              <Box sx={{ textAlign: 'right' }}>
                {item.label && (
                  <Typography variant="caption" color="text.secondary" display="block" lineHeight={1}>
                    {item.label}
                  </Typography>
                )}
                <Typography variant="body2" fontWeight={600}>{item.value}%</Typography>
              </Box>
            </Box>
          ))}
        </Stack>
      </Paper>
    </Box>
  );
}
