/**
 * @fileoverview Exemple d'utilisation des badges sur les tabs de documents
 * 
 * Démontre comment intégrer les badges de nouveaux documents sur les tabs
 * pour indiquer la présence de documents partagés ou reçus par équipe
 */

'use client';

import React, { useState } from 'react';
import { Tabs, Tab, Box } from '@mui/material';
import { NewDocumentsBadge } from './NewDocumentsBadge';
import { useNewDocuments } from '../hooks/useNewDocuments';
import { Document } from '../types';

// ============================================
// TYPES
// ============================================

interface DocumentsTabsExampleProps {
  /** ID de l'utilisateur actuel */
  currentUserId: string;
  /** Tous les documents (pour calculer les compteurs) */
  allDocuments: Document[];
  /** Documents de l'utilisateur */
  myDocuments: Document[];
  /** Documents partagés directement avec l'utilisateur */
  sharedDocuments: Document[];
  /** Documents partagés avec l'équipe */
  teamDocuments: Document[];
}

// ============================================
// COMPOSANT
// ============================================

export function DocumentsTabsExample({
  currentUserId,
  allDocuments,
  myDocuments,
  sharedDocuments,
  teamDocuments,
}: DocumentsTabsExampleProps) {
  const [currentTab, setCurrentTab] = useState(0);
  
  // Hook pour gérer les nouveaux documents
  const { getCountByShareType } = useNewDocuments(currentUserId);
  
  // Compteurs de nouveaux documents par type
  const newSharedCount = getCountByShareType('direct');
  const newTeamCount = getCountByShareType('team');

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
    // Le marquage "vu" se fait automatiquement dans DocumentsDataGrid
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Tabs 
        value={currentTab} 
        onChange={handleTabChange}
        sx={{
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        {/* Tab: Mes documents */}
        <Tab 
          label={`Mes documents (${myDocuments.length})`}
          sx={{ textTransform: 'none', fontWeight: 500 }}
        />
        
        {/* Tab: Partagés avec moi - AVEC BADGE */}
        <Tab 
          label={
            <NewDocumentsBadge count={newSharedCount}>
              Partagés avec moi ({sharedDocuments.length})
            </NewDocumentsBadge>
          }
          sx={{ textTransform: 'none', fontWeight: 500 }}
        />
        
        {/* Tab: Reçus par équipe - AVEC BADGE */}
        <Tab 
          label={
            <NewDocumentsBadge count={newTeamCount}>
              Reçus par équipe ({teamDocuments.length})
            </NewDocumentsBadge>
          }
          sx={{ textTransform: 'none', fontWeight: 500 }}
        />
      </Tabs>

      {/* Contenu des tabs */}
      <Box sx={{ p: 3 }}>
        {currentTab === 0 && (
          <div>
            {/* Afficher myDocuments avec DocumentsDataGrid */}
            <p>Mes documents: {myDocuments.length}</p>
          </div>
        )}
        
        {currentTab === 1 && (
          <div>
            {/* Afficher sharedDocuments avec DocumentsDataGrid */}
            <p>Partagés avec moi: {sharedDocuments.length}</p>
            {newSharedCount > 0 && (
              <p style={{ color: '#10b981', fontWeight: 600 }}>
                🆕 {newSharedCount} nouveau{newSharedCount > 1 ? 'x' : ''} document{newSharedCount > 1 ? 's' : ''}
              </p>
            )}
          </div>
        )}
        
        {currentTab === 2 && (
          <div>
            {/* Afficher teamDocuments avec DocumentsDataGrid */}
            <p>Reçus par équipe: {teamDocuments.length}</p>
            {newTeamCount > 0 && (
              <p style={{ color: '#10b981', fontWeight: 600 }}>
                🆕 {newTeamCount} nouveau{newTeamCount > 1 ? 'x' : ''} document{newTeamCount > 1 ? 's' : ''}
              </p>
            )}
          </div>
        )}
      </Box>
    </Box>
  );
}

export default DocumentsTabsExample;
