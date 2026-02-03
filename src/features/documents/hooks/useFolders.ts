/**
 * Hook personnalisé pour la gestion des dossiers
 * Utilise Redux store pour le cache et améliorer l'UX
 */

import { useEffect, useCallback } from 'react';
import { Folder, CreateFolderRequest, UpdateFolderRequest } from '@/types/folder';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  fetchFolders,
  syncFolders,
  fetchFolderDocuments,
  createFolder as createFolderAction,
  updateFolder as updateFolderAction,
  deleteFolder as deleteFolderAction,
  addDocumentToFolder as addDocToFolderAction,
  removeDocumentFromFolder as removeDocFromFolderAction,
  navigateToFolder as navigateAction,
  selectFolders,
  selectAllFolders,
  selectCurrentFolder,
  selectBreadcrumbs,
  selectFoldersLoading,
  selectFoldersError,
  selectFolderDocuments,
  selectIsFoldersCacheValid,
  selectIsFolderDocumentsCacheValid,
  selectChildrenByParent,
  invalidateFolderDocumentsCache,
  removeDocumentFromFolderLocal,
} from '@/store/slices/foldersSlice';
import folderService from '@/services/folderService';

interface UseFoldersOptions {
  autoLoad?: boolean;
  parentId?: string | null;
}

interface UseFoldersReturn {
  folders: Folder[];
  allFolders: Folder[];
  documents: any[];
  isLoading: boolean;
  error: string | null;
  currentFolder: Folder | null;
  breadcrumbs: Folder[];
  refetch: () => Promise<void>;
  createFolder: (data: CreateFolderRequest) => Promise<Folder>;
  updateFolder: (folderId: string, data: UpdateFolderRequest) => Promise<Folder>;
  deleteFolder: (folderId: string) => Promise<void>;
  navigateToFolder: (folderId: string | null) => Promise<void>;
  getChildFolders: (folderId: string) => Promise<Folder[]>;
  addDocumentToFolder: (documentId: string, folderId: string) => Promise<void>;
  removeDocumentFromFolder: (documentId: string, folderId: string) => Promise<void>;
  moveDocumentToFolder: (documentId: string, sourceFolderId: string | null, targetFolderId: string) => Promise<void>;
  moveDocumentsToFolder: (documentIds: string[], targetFolderId: string | null) => Promise<void>;
}

export const useFolders = (options: UseFoldersOptions = {}): UseFoldersReturn => {
  const { autoLoad = true } = options;
  const dispatch = useAppDispatch();

  // Sélecteurs Redux
  const folders = useAppSelector(selectFolders);
  const allFolders = useAppSelector(selectAllFolders);
  const currentFolder = useAppSelector(selectCurrentFolder);
  const breadcrumbs = useAppSelector(selectBreadcrumbs);
  const isLoading = useAppSelector(selectFoldersLoading);
  const error = useAppSelector(selectFoldersError);
  const isCacheValid = useAppSelector(selectIsFoldersCacheValid);
  
  // Documents du dossier actuel depuis le cache
  const currentFolderDocs = useAppSelector(
    currentFolder ? selectFolderDocuments(currentFolder.id) : () => []
  );
  const isDocsCacheValid = useAppSelector(
    currentFolder ? selectIsFolderDocumentsCacheValid(currentFolder.id) : () => false
  );

  // Charger les dossiers (avec cache intelligent)
  const loadFolders = useCallback(async () => {
    // Si le cache est valide, sync en arrière-plan
    if (isCacheValid) {
      dispatch(syncFolders());
    } else {
      await dispatch(fetchFolders());
    }
  }, [dispatch, isCacheValid]);

  // Récupérer les sous-dossiers depuis le cache Redux
  const getChildFolders = useCallback(async (folderId: string): Promise<Folder[]> => {
    // D'abord essayer depuis le cache
    const cached = allFolders.filter(f => f.parent?.id === folderId);
    if (cached.length > 0 || isCacheValid) {
      return cached;
    }
    // Sinon charger depuis l'API
    const response = await folderService.getAllFolders();
    return response.data.filter((f: Folder) => f.parent?.id === folderId);
  }, [allFolders, isCacheValid]);

  // Naviguer vers un dossier (utilise le cache quand possible)
  const navigateToFolder = useCallback(async (folderId: string | null) => {
    if (folderId === null) {
      // Retour à la racine
      dispatch(navigateAction(null));
      if (!isCacheValid) {
        await dispatch(fetchFolders());
      }
      return;
    }

    // Mettre à jour la navigation immédiatement depuis le cache
    dispatch(navigateAction(folderId));

    // Toujours charger les documents du dossier à l'ouverture
    dispatch(fetchFolderDocuments(folderId));

    // Sync les dossiers en arrière-plan si nécessaire
    if (!isCacheValid) {
      dispatch(syncFolders());
    }
  }, [dispatch, isCacheValid]);

  // Créer un dossier
  const createFolder = useCallback(async (data: CreateFolderRequest): Promise<Folder> => {
    const result = await dispatch(createFolderAction({
      name: data.name,
      parentId: data.parentId,
      description: data.description,
    })).unwrap();
    return result;
  }, [dispatch]);

  // Mettre à jour un dossier
  const updateFolder = useCallback(async (folderId: string, data: UpdateFolderRequest): Promise<Folder> => {
    const result = await dispatch(updateFolderAction({ id: folderId, data })).unwrap();
    return result;
  }, [dispatch]);

  // Supprimer un dossier
  const deleteFolder = useCallback(async (folderId: string): Promise<void> => {
    await dispatch(deleteFolderAction(folderId)).unwrap();
  }, [dispatch]);

  // Charger automatiquement au montage (avec cache intelligent)
  useEffect(() => {
    if (autoLoad) {
      if (isCacheValid) {
        // Cache valide : sync silencieux en arrière-plan
        dispatch(syncFolders());
      } else {
        // Pas de cache : charger normalement
        dispatch(fetchFolders());
      }
    }
  }, [autoLoad, dispatch, isCacheValid]);

  // ============================================
  // GESTION DES DOCUMENTS DANS LES DOSSIERS
  // ============================================

  // Ajouter un document à un dossier
  const addDocumentToFolder = useCallback(async (documentId: string, folderId: string): Promise<void> => {
    console.log('[useFolders] addDocumentToFolder called:', { documentId, folderId });
    try {
      const result = await dispatch(addDocToFolderAction({ documentId, folderId })).unwrap();
      console.log('[useFolders] addDocumentToFolder success:', result);
      
      // Invalider le cache et recharger les documents
      dispatch(invalidateFolderDocumentsCache(folderId));
      if (currentFolder?.id === folderId) {
        dispatch(fetchFolderDocuments(folderId));
      }
    } catch (error) {
      console.error('[useFolders] addDocumentToFolder error:', error);
      throw error;
    }
  }, [dispatch, currentFolder]);

  // Retirer un document d'un dossier
  const removeDocumentFromFolder = useCallback(async (documentId: string, folderId: string): Promise<void> => {
    // Mise à jour optimiste locale
    dispatch(removeDocumentFromFolderLocal({ documentId, folderId }));
    // Appel API
    await dispatch(removeDocFromFolderAction({ documentId, folderId })).unwrap();
  }, [dispatch]);

  // Déplacer un document d'un dossier vers un autre
  const moveDocumentToFolder = useCallback(async (
    documentId: string, 
    sourceFolderId: string | null, 
    targetFolderId: string
  ): Promise<void> => {
    // Retirer de l'ancien dossier si nécessaire
    if (sourceFolderId) {
      dispatch(removeDocumentFromFolderLocal({ documentId, folderId: sourceFolderId }));
      await folderService.removeDocumentFromFolder({ documentId, folderId: sourceFolderId }).catch(() => {});
    }
    // Ajouter au nouveau dossier
    await dispatch(addDocToFolderAction({ documentId, folderId: targetFolderId })).unwrap();
    // Recharger si on est dans le dossier cible
    if (currentFolder?.id === targetFolderId) {
      dispatch(fetchFolderDocuments(targetFolderId));
    }
  }, [dispatch, currentFolder]);

  // Déplacer plusieurs documents vers un dossier
  const moveDocumentsToFolder = useCallback(async (
    documentIds: string[], 
    targetFolderId: string | null
  ): Promise<void> => {
    if (targetFolderId === null) {
      // Retirer tous les documents du dossier actuel
      if (currentFolder) {
        for (const docId of documentIds) {
          dispatch(removeDocumentFromFolderLocal({ documentId: docId, folderId: currentFolder.id }));
        }
        await Promise.all(
          documentIds.map(docId => 
            folderService.removeDocumentFromFolder({ documentId: docId, folderId: currentFolder.id })
          )
        );
      }
    } else {
      // Ajouter tous les documents au dossier cible
      for (const docId of documentIds) {
        await dispatch(addDocToFolderAction({ documentId: docId, folderId: targetFolderId })).unwrap();
      }
      
      // Retirer du dossier actuel si différent
      if (currentFolder && currentFolder.id !== targetFolderId) {
        for (const docId of documentIds) {
          dispatch(removeDocumentFromFolderLocal({ documentId: docId, folderId: currentFolder.id }));
          await folderService.removeDocumentFromFolder({ documentId: docId, folderId: currentFolder.id }).catch(() => {});
        }
      }
      
      // Recharger les documents du dossier cible
      dispatch(fetchFolderDocuments(targetFolderId));
    }
    
    // Recharger les documents du dossier actuel
    if (currentFolder) {
      dispatch(fetchFolderDocuments(currentFolder.id));
    }
  }, [dispatch, currentFolder]);

  return {
    folders,
    allFolders,
    documents: currentFolderDocs,
    isLoading,
    error,
    currentFolder,
    breadcrumbs,
    refetch: loadFolders,
    createFolder,
    updateFolder,
    deleteFolder,
    navigateToFolder,
    getChildFolders,
    addDocumentToFolder,
    removeDocumentFromFolder,
    moveDocumentToFolder,
    moveDocumentsToFolder,
  };
};

export default useFolders;
