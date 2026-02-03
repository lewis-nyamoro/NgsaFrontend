/**
 * @fileoverview Badges et indicateurs visuels pour les documents
 * 
 * Badges:
 * - Document externe
 * - Informations manquantes
 * - Batch en cours
 * - Non éligible
 * - Nouveau
 */

'use client';

import React from 'react';
import { Chip, Tooltip, alpha } from '@mui/material';
import {
  CloudDownload,
  Warning,
  Sync,
  Block,
  FiberNew,
} from '@mui/icons-material';

// ============================================
// TYPES
// ============================================

export interface DocumentBadgesProps {
  /** Le document est externe */
  isExternal?: boolean;
  /** Informations manquantes */
  hasMissingInfo?: boolean;
  /** Batch en cours */
  isBatchProcessing?: boolean;
  /** Non éligible */
  isNotEligible?: boolean;
  /** Nouveau document */
  isNew?: boolean;
  /** Taille des badges */
  size?: 'small' | 'medium';
}

// ============================================
// COMPOSANT
// ============================================

export function DocumentBadges({
  isExternal = false,
  hasMissingInfo = false,
  isBatchProcessing = false,
  isNotEligible = false,
  isNew = false,
  size = 'small',
}: DocumentBadgesProps) {
  return (
    <>
      {/* Badge: Document externe */}
      {isExternal && (
        <Tooltip title="Document importé depuis une source externe">
          <Chip
            icon={<CloudDownload sx={{ fontSize: '0.9rem !important' }} />}
            label="Externe"
            size={size}
            sx={{
              height: size === 'small' ? 20 : 24,
              fontSize: size === 'small' ? '0.65rem' : '0.75rem',
              bgcolor: alpha('#3b82f6', 0.1),
              color: '#3b82f6',
              fontWeight: 600,
              '& .MuiChip-icon': {
                color: '#3b82f6',
              },
            }}
          />
        </Tooltip>
      )}

      {/* Badge: Informations manquantes */}
      {hasMissingInfo && (
        <Tooltip title="Certaines informations sont manquantes ou incomplètes">
          <Chip
            icon={<Warning sx={{ fontSize: '0.9rem !important' }} />}
            label="Info manquante"
            size={size}
            sx={{
              height: size === 'small' ? 20 : 24,
              fontSize: size === 'small' ? '0.65rem' : '0.75rem',
              bgcolor: alpha('#f59e0b', 0.1),
              color: '#f59e0b',
              fontWeight: 600,
              '& .MuiChip-icon': {
                color: '#f59e0b',
              },
            }}
          />
        </Tooltip>
      )}

      {/* Badge: Batch en cours */}
      {isBatchProcessing && (
        <Tooltip title="Traitement par lot en cours">
          <Chip
            icon={<Sync sx={{ fontSize: '0.9rem !important', animation: 'spin 2s linear infinite' }} />}
            label="En traitement"
            size={size}
            sx={{
              height: size === 'small' ? 20 : 24,
              fontSize: size === 'small' ? '0.65rem' : '0.75rem',
              bgcolor: alpha('#8b5cf6', 0.1),
              color: '#8b5cf6',
              fontWeight: 600,
              '& .MuiChip-icon': {
                color: '#8b5cf6',
              },
              '@keyframes spin': {
                from: { transform: 'rotate(0deg)' },
                to: { transform: 'rotate(360deg)' },
              },
            }}
          />
        </Tooltip>
      )}

      {/* Badge: Non éligible */}
      {isNotEligible && (
        <Tooltip title="Ce document n'est pas éligible pour certaines opérations">
          <Chip
            icon={<Block sx={{ fontSize: '0.9rem !important' }} />}
            label="Non éligible"
            size={size}
            sx={{
              height: size === 'small' ? 20 : 24,
              fontSize: size === 'small' ? '0.65rem' : '0.75rem',
              bgcolor: alpha('#ef4444', 0.1),
              color: '#ef4444',
              fontWeight: 600,
              '& .MuiChip-icon': {
                color: '#ef4444',
              },
            }}
          />
        </Tooltip>
      )}

      {/* Badge: Nouveau */}
      {isNew && (
        <Tooltip title="Document récemment ajouté">
          <Chip
            icon={<FiberNew sx={{ fontSize: '0.9rem !important' }} />}
            label="NOUVEAU"
            size={size}
            sx={{
              height: size === 'small' ? 20 : 24,
              fontSize: size === 'small' ? '0.65rem' : '0.75rem',
              bgcolor: alpha('#10b981', 0.15),
              color: '#10b981',
              fontWeight: 700,
              animation: 'pulse 2s ease-in-out infinite',
              '& .MuiChip-icon': {
                color: '#10b981',
              },
              '@keyframes pulse': {
                '0%, 100%': { opacity: 1 },
                '50%': { opacity: 0.7 },
              },
            }}
          />
        </Tooltip>
      )}
    </>
  );
}

// ============================================
// HELPER: Déterminer les badges à afficher
// ============================================

export interface DocumentBadgeConfig {
  isExternal: boolean;
  hasMissingInfo: boolean;
  isBatchProcessing: boolean;
  isNotEligible: boolean;
  isNew: boolean;
}

export function getDocumentBadges(doc: any): DocumentBadgeConfig {
  return {
    isExternal: doc.sourceType === 'external' || doc.isExternal === true,
    hasMissingInfo: !doc.category || !doc.summary || doc.deadLine === null,
    isBatchProcessing: doc.uploadBatchId && doc.aiProcessingStatus === 'PROCESSING',
    isNotEligible: doc.isEligible === false,
    isNew: false, // Sera déterminé par useNewDocuments
  };
}

export default DocumentBadges;
