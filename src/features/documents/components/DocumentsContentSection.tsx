/**
 * @fileoverview Section de contenu principale pour la page Documents
 * Gère l'affichage conditionnel des dossiers et documents selon le mode
 */

import React from 'react';
import { Box, Tabs, Tab } from '@mui/material';
import {
  FolderListView,
  FolderContentView,
  DocumentsTable,
  DocumentGridView,
  TeamSharedDocumentsView,
  ViewType,
} from '@/features/documents/components';
import { Document } from '@/features/documents';
import { Folder } from '@/types/folder';
import { Document as APIDocument } from '@/types/document';

interface DocumentsContentSectionProps {
  // View mode
  contentViewType: ViewType;
  viewMode: 'list' | 'grid';
  activeTab: number;
  onTabChange: (tab: number) => void;
  isEssential: boolean;

  // Folders data
  folders: Folder[];
  folderDocuments: any[];
  isFoldersLoading: boolean;
  currentFolder: Folder | null;

  // Documents data
  documents: Document[];
  isLoading: boolean;
  page: number;
  rowsPerPage: number;
  sortBy: 'fileName' | 'createdAt' | 'fileSize' | 'updatedAt';
  sortDirection: 'ASC' | 'DESC';
  meta?: { total: number; page: number; limit: number };

  // Team share data
  token: string | null;
  companyId: string | null;

  // Folder handlers
  onFolderClick: (folder: Folder) => void;
  onFolderEdit: (folder: Folder) => void;
  onFolderDelete: (folder: Folder) => void;
  onCreateSubFolder: (folder: Folder) => void;
  onFolderDrop: (doc: any, folder: Folder) => void;

  // Document handlers
  onDocumentClick: (doc: any) => void;
  onDocumentDownload: (doc: any) => void;
  onDocumentShare: (doc: any) => void;
  onDocumentDelete: (doc: any) => void;
  onDocumentMove: (doc: any) => void;
  onDocumentAddToFolder: (doc: any) => void;
  onDocumentRemoveFromFolder: (doc: any) => void;

  // Table handlers
  onPageChange: (page: number) => void;
  onRowsPerPageChange: (rows: number) => void;
  onSortChange: (field: string) => void;
  selectedDocs: string[];
  onSelectDoc: (id: string) => void;
  onSelectAll: () => void;
}

export const DocumentsContentSection: React.FC<DocumentsContentSectionProps> = ({
  contentViewType,
  viewMode,
  activeTab,
  onTabChange,
  isEssential,
  folders,
  folderDocuments,
  isFoldersLoading,
  currentFolder,
  documents,
  isLoading,
  page,
  rowsPerPage,
  sortBy,
  sortDirection,
  meta,
  token,
  companyId,
  onFolderClick,
  onFolderEdit,
  onFolderDelete,
  onCreateSubFolder,
  onFolderDrop,
  onDocumentClick,
  onDocumentDownload,
  onDocumentShare,
  onDocumentDelete,
  onDocumentMove,
  onDocumentAddToFolder,
  onDocumentRemoveFromFolder,
  onPageChange,
  onRowsPerPageChange,
  onSortChange,
  selectedDocs,
  onSelectDoc,
  onSelectAll,
}) => {
  return (
    <>
      {/* Affichage conditionnel : Dossiers ou Documents */}
      {contentViewType === 'folders' ? (
        /* Vue Dossiers + Documents (List ou Grid selon viewMode) */
        viewMode === 'grid' ? (
          <FolderContentView
            folders={folders}
            documents={folderDocuments}
            isLoading={isFoldersLoading}
            onFolderClick={onFolderClick}
            onDocumentClick={onDocumentClick}
            onFolderEdit={onFolderEdit}
            onFolderDelete={onFolderDelete}
            onCreateSubFolder={onCreateSubFolder}
            onDocumentDownload={onDocumentDownload}
            onDocumentShare={onDocumentShare}
            onDocumentDelete={onDocumentDelete}
            onDocumentMove={onDocumentMove}
            onDocumentAddToFolder={onDocumentAddToFolder}
            onDocumentRemoveFromFolder={onDocumentRemoveFromFolder}
            onFolderDrop={onFolderDrop}
          />
        ) : (
          <FolderListView
            folders={folders}
            documents={folderDocuments}
            isLoading={isFoldersLoading}
            currentFolderId={currentFolder?.id}
            onFolderClick={onFolderClick}
            onDocumentClick={onDocumentClick}
            onFolderEdit={onFolderEdit}
            onFolderDelete={onFolderDelete}
            onCreateSubFolder={onCreateSubFolder}
            onDocumentDownload={onDocumentDownload}
            onDocumentShare={onDocumentShare}
            onDocumentDelete={onDocumentDelete}
            onDocumentMove={onDocumentMove}
            onDocumentAddToFolder={onDocumentAddToFolder}
            onDocumentRemoveFromFolder={onDocumentRemoveFromFolder}
            onFolderDrop={onFolderDrop}
          />
        )
      ) : (
        /* Vue Documents */
        <>
          {/* Tabs - Hidden in Essential mode */}
          {!isEssential && (
            <Box
              sx={{
                px: 2,
                borderBottom: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Tabs value={activeTab} onChange={(_, v) => onTabChange(v)}>
                <Tab label="Tous" />
                <Tab label="Récents" />
                <Tab label="Favoris" />
                <Tab label="Partagés" />
                <Tab label="Reçus par équipe" />
              </Tabs>
            </Box>
          )}

          {/* Vue des partages d'équipes */}
          {activeTab === 4 && token && companyId && (
            <Box sx={{ p: 2 }}>
              <TeamSharedDocumentsView
                companyId={companyId}
                token={token}
                onDocumentClick={(doc) => {
                  const apiDoc: APIDocument = doc as any;
                  onDocumentClick(apiDoc as any);
                }}
              />
            </Box>
          )}

          {/* Table ou Grid - Hidden when Team Shares tab is active */}
          {activeTab !== 4 && (
            viewMode === 'grid' ? (
              <DocumentGridView
                documents={documents}
                isLoading={isLoading}
                onDocumentClick={onDocumentClick}
                onDownload={onDocumentDownload}
                onShare={onDocumentShare}
                onDelete={onDocumentDelete}
              />
            ) : (
              <DocumentsTable
                documents={documents}
                isLoading={isLoading}
                page={page}
                rowsPerPage={rowsPerPage}
                totalCount={meta?.total || 0}
                onPageChange={onPageChange}
                onRowsPerPageChange={onRowsPerPageChange}
                onDocumentClick={onDocumentClick}
                sortBy={sortBy}
                sortDirection={sortDirection}
                onSortChange={onSortChange}
                selectedDocuments={selectedDocs}
                onSelectDocument={onSelectDoc}
                onSelectAll={onSelectAll}
              />
            )
          )}
        </>
      )}
    </>
  );
};
