/**
 * @fileoverview Exemple d'Intégration du Partage dans la Page Documents
 * 
 * Ce fichier montre comment ajouter les fonctionnalités de partage
 * dans la page Documents existante (/ged/documents)
 * 
 * INSTRUCTIONS:
 * 1. Copier les imports nécessaires
 * 2. Ajouter les états pour le modal de partage
 * 3. Ajouter le bouton de partage dans les actions des documents
 * 4. Ajouter le composant EnhancedDocumentShareModal
 */

'use client';

import { useState } from 'react';
import { useSelector } from 'react-redux';
import {
  Box,
  IconButton,
  Tooltip,
  Snackbar,
  Alert,
} from '@mui/material';
import { Share } from '@mui/icons-material';

// ✅ IMPORT À AJOUTER
import { EnhancedDocumentShareModal } from '@/features/documents/components';
import type { Document } from '@/types/document';

export default function DocumentsPageWithShare() {
  // États existants de votre page...
  const [documents, setDocuments] = useState([]);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  
  // ✅ NOUVEAUX ÉTATS POUR LE PARTAGE
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [selectedDocForShare, setSelectedDocForShare] = useState<Document | null>(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error'>('success');

  // ✅ RÉCUPÉRATION DES INFOS D'AUTHENTIFICATION
  const token = useSelector((state: any) => state.auth.token);
  const companyId = useSelector((state: any) => state.auth.user?.companyId);

  // ✅ HANDLER POUR OUVRIR LE MODAL DE PARTAGE
  const handleShareClick = (document: Document) => {
    setSelectedDocForShare(document);
    setShareModalOpen(true);
  };

  // ✅ HANDLER POUR LE SUCCÈS DU PARTAGE
  const handleShareSuccess = () => {
    setSnackbarMessage('✅ Document partagé avec succès');
    setSnackbarSeverity('success');
    setSnackbarOpen(true);
    setShareModalOpen(false);
  };

  // ✅ HANDLER POUR LES ERREURS
  const handleShareError = (error: string) => {
    setSnackbarMessage(`❌ Erreur: ${error}`);
    setSnackbarSeverity('error');
    setSnackbarOpen(true);
  };

  return (
    <Box>
      {/* Votre contenu existant... */}
      
      {/* ============================================ */}
      {/* EXEMPLE 1: BOUTON DANS UNE CARD DE DOCUMENT */}
      {/* ============================================ */}
      <Box sx={{ display: 'grid', gap: 2 }}>
        {documents.map((doc) => (
          <Box key={doc.id} sx={{ border: '1px solid #ddd', p: 2, borderRadius: 2 }}>
            <Typography variant="h6">{doc.fileName}</Typography>
            
            {/* Actions du document */}
            <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
              {/* Boutons existants... */}
              <Tooltip title="Voir">
                <IconButton size="small">
                  <Visibility />
                </IconButton>
              </Tooltip>
              
              {/* ✅ BOUTON DE PARTAGE - CLIQUER ICI */}
              <Tooltip title="Partager ce document">
                <IconButton 
                  size="small" 
                  color="primary"
                  onClick={(e) => {
                    e.stopPropagation(); // Empêche la propagation du clic
                    handleShareClick(doc);
                  }}
                >
                  <Share />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
        ))}
      </Box>

      {/* ============================================ */}
      {/* EXEMPLE 2: BOUTON DANS UN TABLEAU */}
      {/* ============================================ */}
      <TableContainer>
        <Table>
          <TableBody>
            {documents.map((doc) => (
              <TableRow key={doc.id}>
                <TableCell>{doc.fileName}</TableCell>
                <TableCell>{doc.category}</TableCell>
                <TableCell>
                  {/* Actions */}
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    {/* ✅ BOUTON DE PARTAGE */}
                    <Tooltip title="Partager">
                      <IconButton 
                        size="small"
                        onClick={() => handleShareClick(doc)}
                      >
                        <Share />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* ============================================ */}
      {/* EXEMPLE 3: BOUTON DANS LE MENU CONTEXTUEL */}
      {/* ============================================ */}
      <Menu
        anchorEl={contextMenuAnchor}
        open={Boolean(contextMenuAnchor)}
        onClose={handleCloseContextMenu}
      >
        <MenuItem onClick={() => handleViewDocument(selectedDoc)}>
          <ListItemIcon><Visibility /></ListItemIcon>
          <ListItemText>Voir</ListItemText>
        </MenuItem>
        
        {/* ✅ OPTION DE PARTAGE DANS LE MENU */}
        <MenuItem onClick={() => {
          handleCloseContextMenu();
          handleShareClick(selectedDoc);
        }}>
          <ListItemIcon><Share /></ListItemIcon>
          <ListItemText>Partager</ListItemText>
        </MenuItem>
        
        <MenuItem onClick={() => handleDownload(selectedDoc)}>
          <ListItemIcon><Download /></ListItemIcon>
          <ListItemText>Télécharger</ListItemText>
        </MenuItem>
      </Menu>

      {/* ============================================ */}
      {/* MODAL DE PARTAGE - COMPOSANT PRINCIPAL */}
      {/* ============================================ */}
      {selectedDocForShare && (
        <EnhancedDocumentShareModal
          open={shareModalOpen}
          onClose={() => {
            setShareModalOpen(false);
            setSelectedDocForShare(null);
          }}
          document={selectedDocForShare}
          companyId={companyId}
          token={token}
          onShareSuccess={handleShareSuccess}
        />
      )}

      {/* ============================================ */}
      {/* NOTIFICATION DE SUCCÈS/ERREUR */}
      {/* ============================================ */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          severity={snackbarSeverity} 
          onClose={() => setSnackbarOpen(false)}
          variant="filled"
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}

/**
 * ============================================
 * EXEMPLE 4: INTÉGRATION AVEC DocumentsTable
 * ============================================
 * 
 * Si vous utilisez le composant DocumentsTable existant,
 * ajoutez une colonne d'actions personnalisée:
 */

function DocumentsPageWithTable() {
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);
  
  const token = useSelector((state: any) => state.auth.token);
  const companyId = useSelector((state: any) => state.auth.user?.companyId);

  // Fonction pour rendre les actions personnalisées
  const renderActions = (document: Document) => (
    <Box sx={{ display: 'flex', gap: 0.5 }}>
      <Tooltip title="Voir">
        <IconButton size="small" onClick={() => handleView(document)}>
          <Visibility />
        </IconButton>
      </Tooltip>
      
      {/* ✅ BOUTON DE PARTAGE */}
      <Tooltip title="Partager">
        <IconButton 
          size="small" 
          color="primary"
          onClick={() => {
            setSelectedDoc(document);
            setShareModalOpen(true);
          }}
        >
          <Share />
        </IconButton>
      </Tooltip>
      
      <Tooltip title="Télécharger">
        <IconButton size="small" onClick={() => handleDownload(document)}>
          <Download />
        </IconButton>
      </Tooltip>
    </Box>
  );

  return (
    <Box>
      <DocumentsTable
        documents={documents}
        renderActions={renderActions}
      />

      {selectedDoc && (
        <EnhancedDocumentShareModal
          open={shareModalOpen}
          onClose={() => setShareModalOpen(false)}
          document={selectedDoc}
          companyId={companyId}
          token={token}
          onShareSuccess={() => {
            console.log('Document partagé avec succès');
            setShareModalOpen(false);
          }}
        />
      )}
    </Box>
  );
}

/**
 * ============================================
 * EXEMPLE 5: BOUTON DANS LA BARRE D'OUTILS
 * ============================================
 * 
 * Ajoutez un bouton de partage rapide dans la toolbar
 * pour partager plusieurs documents sélectionnés
 */

function DocumentsPageWithBulkShare() {
  const [selectedDocs, setSelectedDocs] = useState<Document[]>([]);
  const [bulkShareModalOpen, setBulkShareModalOpen] = useState(false);
  
  const handleBulkShare = () => {
    if (selectedDocs.length === 0) {
      alert('Veuillez sélectionner au moins un document');
      return;
    }
    setBulkShareModalOpen(true);
  };

  return (
    <Box>
      {/* Toolbar */}
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <Button
          variant="outlined"
          startIcon={<Share />}
          onClick={handleBulkShare}
          disabled={selectedDocs.length === 0}
        >
          Partager ({selectedDocs.length})
        </Button>
      </Box>

      {/* Liste avec sélection multiple */}
      {documents.map((doc) => (
        <Box key={doc.id}>
          <Checkbox
            checked={selectedDocs.includes(doc)}
            onChange={(e) => {
              if (e.target.checked) {
                setSelectedDocs([...selectedDocs, doc]);
              } else {
                setSelectedDocs(selectedDocs.filter(d => d.id !== doc.id));
              }
            }}
          />
          {doc.fileName}
        </Box>
      ))}

      {/* Modal pour partager plusieurs documents */}
      {selectedDocs.length > 0 && (
        <Dialog open={bulkShareModalOpen} onClose={() => setBulkShareModalOpen(false)}>
          <DialogTitle>
            Partager {selectedDocs.length} document{selectedDocs.length > 1 ? 's' : ''}
          </DialogTitle>
          <DialogContent>
            {/* Liste des documents à partager */}
            {selectedDocs.map(doc => (
              <Typography key={doc.id}>{doc.fileName}</Typography>
            ))}
            
            {/* Sélection de l'équipe/utilisateur */}
            {/* Utiliser le même système que EnhancedDocumentShareModal */}
          </DialogContent>
        </Dialog>
      )}
    </Box>
  );
}

/**
 * ============================================
 * RÉSUMÉ DES POINTS D'INTÉGRATION
 * ============================================
 * 
 * 1. ✅ Importer EnhancedDocumentShareModal
 * 2. ✅ Ajouter les états (shareModalOpen, selectedDoc)
 * 3. ✅ Récupérer token et companyId depuis Redux
 * 4. ✅ Ajouter le bouton Share avec onClick={handleShareClick}
 * 5. ✅ Ajouter le composant EnhancedDocumentShareModal
 * 6. ✅ Ajouter les notifications de succès/erreur
 * 
 * EMPLACEMENTS POSSIBLES DU BOUTON:
 * - Dans les cards de documents (vue grille)
 * - Dans les lignes du tableau (vue liste)
 * - Dans le menu contextuel (clic droit)
 * - Dans la toolbar (partage multiple)
 * - Dans la modal de détails du document
 */
