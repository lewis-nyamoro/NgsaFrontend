/**
 * @fileoverview Drop Zone Component
 * Reusable file upload drop zone
 */

'use client';

import { Box, Paper, Typography } from '@mui/material';
import { CloudUpload } from '@mui/icons-material';
import { useRef, useState, DragEvent } from 'react';

// ============================================
// TYPES
// ============================================

export interface DropZoneProps {
  onFilesSelected: (files: FileList) => void;
  accept?: string;
  multiple?: boolean;
  title?: string;
  subtitle?: string;
  compact?: boolean;
  disabled?: boolean;
}

// ============================================
// COMPONENT
// ============================================

export function DropZone({
  onFilesSelected,
  accept = '*',
  multiple = true,
  title = 'Glissez vos fichiers ici',
  subtitle = 'ou cliquez pour parcourir',
  compact = false,
  disabled = false,
}: DropZoneProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (!disabled && e.dataTransfer.files.length > 0) {
      onFilesSelected(e.dataTransfer.files);
    }
  };

  const handleClick = () => {
    if (!disabled) fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesSelected(e.target.files);
      e.target.value = ''; // Reset input
    }
  };

  return (
    <Paper
      sx={{
        p: compact ? 2 : 3,
        border: '2px dashed',
        borderColor: isDragging ? 'primary.main' : 'primary.light',
        bgcolor: isDragging ? 'primary.light' : 'transparent',
        textAlign: 'center',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        transition: 'all 0.2s',
        '&:hover': !disabled ? {
          borderColor: 'primary.main',
          bgcolor: 'primary.light',
          '& .MuiTypography-root, & .MuiSvgIcon-root': {
            color: 'primary.main',
          },
        } : {},
      }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
    >
      <CloudUpload
        sx={{
          fontSize: compact ? 32 : 48,
          color: isDragging ? 'primary.main' : 'primary.light',
          mb: 1,
        }}
      />
      <Typography
        variant={compact ? 'body2' : 'subtitle1'}
        fontWeight={600}
        color={isDragging ? 'primary.main' : 'primary.light'}
      >
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {subtitle}
      </Typography>
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        hidden
        onChange={handleFileChange}
      />
    </Paper>
  );
}
