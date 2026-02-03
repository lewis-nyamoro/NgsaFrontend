/**
 * @fileoverview Conteneur simplifié pour les modales de la page Documents
 * Réduit la complexité du composant parent en regroupant les modales
 * Note: Ce composant est un wrapper simple qui passe les props telles quelles
 */

import React from 'react';
import {
  DocumentViewModal,
  DocumentUploadModal,
  DocumentShareModal,
  DocumentEditModal,
  EnhancedDocumentShareModal,
  FolderFormModal,
  MoveToFolderModal,
  DocumentToMove,
} from '@/features/documents/components';
import { Document } from '@/features/documents';
import { ConfirmDialog } from '@/components/common';
import { Folder } from '@/types/folder';
import { Document as APIDocument } from '@/types/document';

interface DocumentsModalsContainerProps {
  // View Modal
  viewModalOpen: boolean;
  onViewModalClose: () => void;
  selectedDoc: Document | null;
  onViewDownload: (doc: Document) => void;
  onViewEdit: (doc: Document) => void;
  onViewShare: (doc: Document) => void;

  // Upload Modal
  uploadModalOpen: boolean;
  onUploadModalClose: () => void;
  uploadFiles: File[];
  currentFolder: Folder | null;

  // Share Modal
  shareModalOpen: boolean;
  onShareModalClose: () => void;

  // Enhanced Share Modal
  enhancedShareModalOpen: boolean;
  onEnhancedShareModalClose: () => void;
  selectedDocForTeamShare: APIDocument | null;
  token: string | null;
  companyId: string | null;

  // Edit Modal
  editModalOpen: boolean;
  onEditModalClose: () => void;

  // Folder Form Modal
  folderFormModalOpen: boolean;
  onFolderFormModalClose: () => void;
  selectedFolder: Folder | null;
  parentFolderForCreation: Folder | null;

  // Move Modal
  moveModalOpen: boolean;
  onMoveModalClose: () => void;
  documentsToMove: DocumentToMove[];
  onMoveConfirm: (targetFolderId: string | null, docs: DocumentToMove[]) => Promise<void>;

  // Delete Modal
  deleteModalOpen: boolean;
  onDeleteModalClose: () => void;
  onDeleteConfirm: () => Promise<void>;
  folderToDelete: Folder | null;
}

export const DocumentsModalsContainer: React.FC<DocumentsModalsContainerProps> = (props) => {
  return (
    <>
      {/* View Modal */}
      <DocumentViewModal
        open={props.viewModalOpen}
        onClose={props.onViewModalClose}
        document={props.selectedDoc}
        onDownload={(doc) => {
          props.onViewDownload(doc);
          props.onViewModalClose();
        }}
        onEdit={(doc) => {
          props.onViewEdit(doc);
          props.onViewModalClose();
        }}
        onShare={(doc) => {
          props.onViewShare(doc);
          props.onViewModalClose();
        }}
      />

      {/* Upload Modal */}
      <DocumentUploadModal
        open={props.uploadModalOpen}
        onClose={props.onUploadModalClose}
        initialFiles={props.uploadFiles}
        defaultFolderId={props.currentFolder?.id}
      />

      {/* Share Modal */}
      <DocumentShareModal
        open={props.shareModalOpen}
        onClose={props.onShareModalClose}
        document={props.selectedDoc}
      />

      {/* Enhanced Share Modal */}
      {props.selectedDocForTeamShare && props.token && props.companyId && (
        <EnhancedDocumentShareModal
          open={props.enhancedShareModalOpen}
          onClose={props.onEnhancedShareModalClose}
          document={props.selectedDocForTeamShare}
          token={props.token}
          companyId={props.companyId}
        />
      )}

      {/* Edit Modal */}
      <DocumentEditModal
        open={props.editModalOpen}
        onClose={props.onEditModalClose}
        document={props.selectedDoc}
      />

      {/* Folder Form Modal */}
      <FolderFormModal
        open={props.folderFormModalOpen}
        onClose={props.onFolderFormModalClose}
        folder={props.selectedFolder}
        parentFolder={props.parentFolderForCreation}
      />

      {/* Move To Folder Modal */}
      <MoveToFolderModal
        open={props.moveModalOpen}
        onClose={props.onMoveModalClose}
        documents={props.documentsToMove}
        currentFolderId={props.currentFolder?.id || null}
        onConfirm={props.onMoveConfirm}
        mode="move"
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={props.deleteModalOpen}
        title={
          props.folderToDelete
            ? `Supprimer le dossier "${props.folderToDelete.name}" ?`
            : props.selectedDoc
            ? `Supprimer "${props.selectedDoc.fileName}" ?`
            : 'Supprimer ?'
        }
        message={
          props.folderToDelete
            ? 'Cette action supprimera le dossier et tous ses sous-dossiers. Les documents ne seront pas supprimés.'
            : 'Cette action est irréversible.'
        }
        onConfirm={props.onDeleteConfirm}
        onCancel={props.onDeleteModalClose}
      />
    </>
  );
};
