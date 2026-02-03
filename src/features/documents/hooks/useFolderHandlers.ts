/**
 * @fileoverview Hook personnalisé pour gérer les actions sur les dossiers
 * Centralise toute la logique métier liée aux opérations sur les dossiers
 */

import { useCallback } from 'react';
import { Folder } from '@/types/folder';
import { useFolders } from './useFolders';

interface UseFolderHandlersProps {
  onCreateFolder: () => void;
  onEditFolder: (folder: Folder) => void;
  onDeleteFolder: (folder: Folder) => void;
  onCreateSubFolder: (parentFolder: Folder) => void;
}

export const useFolderHandlers = ({
  onCreateFolder,
  onEditFolder,
  onDeleteFolder,
  onCreateSubFolder,
}: UseFolderHandlersProps) => {
  const { navigateToFolder, addDocumentToFolder, removeDocumentFromFolder } = useFolders();

  /**
   * Naviguer vers un dossier
   */
  const handleFolderClick = useCallback(async (folder: Folder) => {
    await navigateToFolder(folder.id);
  }, [navigateToFolder]);

  /**
   * Naviguer vers le dossier parent ou la racine
   */
  const handleNavigateBack = useCallback(async (currentFolder: Folder | null) => {
    if (currentFolder?.parent?.id) {
      await navigateToFolder(currentFolder.parent.id);
    } else {
      await navigateToFolder(null);
    }
  }, [navigateToFolder]);

  /**
   * Ajouter un document à un dossier
   */
  const handleAddDocumentToFolder = useCallback(async (
    documentId: string,
    folderId: string
  ) => {
    await addDocumentToFolder(documentId, folderId);
  }, [addDocumentToFolder]);

  /**
   * Retirer un document d'un dossier
   */
  const handleRemoveDocumentFromFolder = useCallback(async (
    documentId: string,
    folderId: string
  ) => {
    await removeDocumentFromFolder(documentId, folderId);
  }, [removeDocumentFromFolder]);

  return {
    handleFolderClick,
    handleNavigateBack,
    handleAddDocumentToFolder,
    handleRemoveDocumentFromFolder,
    handleCreate: onCreateFolder,
    handleEdit: onEditFolder,
    handleDelete: onDeleteFolder,
    handleCreateSub: onCreateSubFolder,
  };
};
