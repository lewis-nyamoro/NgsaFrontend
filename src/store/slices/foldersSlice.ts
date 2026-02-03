/**
 * @fileoverview Folders Slice
 * Store Redux pour les dossiers avec cache et synchronisation en arrière-plan
 */

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import folderService from '@/services/folderService';
import { Folder } from '@/types/folder';

// ============================================
// TYPES
// ============================================

interface FoldersState {
  // Données
  folders: Folder[];
  allFolders: Folder[]; // Tous les dossiers (flat list)
  folderById: Record<string, Folder>; // Cache par ID
  childrenByParent: Record<string, Folder[]>; // Enfants par parent ID
  
  // Navigation
  currentFolder: Folder | null;
  breadcrumbs: Folder[];
  
  // Documents par dossier (cache)
  documentsByFolder: Record<string, any[]>;
  
  // États de chargement
  isLoading: boolean;
  isSyncing: boolean;
  isLoadingDocuments: boolean;
  
  // Erreurs
  error: string | null;
  
  // Cache management
  lastFetch: number | null;
  lastDocumentsFetch: Record<string, number>;
  cacheValidityMs: number;
}

const initialState: FoldersState = {
  folders: [],
  allFolders: [],
  folderById: {},
  childrenByParent: {},
  currentFolder: null,
  breadcrumbs: [],
  documentsByFolder: {},
  isLoading: false,
  isSyncing: false,
  isLoadingDocuments: false,
  error: null,
  lastFetch: null,
  lastDocumentsFetch: {},
  cacheValidityMs: 5 * 60 * 1000, // 5 minutes
};

// ============================================
// HELPERS
// ============================================

// Construire les breadcrumbs à partir d'un dossier
const buildBreadcrumbs = (folder: Folder, allFolders: Folder[]): Folder[] => {
  const breadcrumbs: Folder[] = [];
  let current: Folder | undefined = folder;
  
  while (current) {
    breadcrumbs.unshift(current);
    if (current.parent?.id) {
      current = allFolders.find(f => f.id === current!.parent?.id);
    } else {
      break;
    }
  }
  
  return breadcrumbs;
};

// Organiser les dossiers par parent
const organizeByParent = (folders: Folder[]): Record<string, Folder[]> => {
  const result: Record<string, Folder[]> = { root: [] };
  
  folders.forEach(folder => {
    const parentKey = folder.parent?.id || 'root';
    if (!result[parentKey]) {
      result[parentKey] = [];
    }
    result[parentKey].push(folder);
  });
  
  // Trier chaque groupe par nom
  Object.keys(result).forEach(key => {
    result[key].sort((a, b) => a.name.localeCompare(b.name));
  });
  
  return result;
};

// ============================================
// ASYNC THUNKS
// ============================================

// Fetch tous les dossiers
export const fetchFolders = createAsyncThunk(
  'folders/fetchFolders',
  async (_, { rejectWithValue }) => {
    try {
      const response = await folderService.getAllFolders();
      return response.data || [];
    } catch (error: any) {
      return rejectWithValue(error.message || 'Erreur lors du chargement des dossiers');
    }
  }
);

// Sync dossiers en arrière-plan
export const syncFolders = createAsyncThunk(
  'folders/syncFolders',
  async (_, { rejectWithValue }) => {
    try {
      const response = await folderService.getAllFolders();
      return response.data || [];
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

// Fetch documents d'un dossier
export const fetchFolderDocuments = createAsyncThunk(
  'folders/fetchFolderDocuments',
  async (folderId: string, { rejectWithValue }) => {
    try {
      const response = await folderService.getDocumentsByFolder(folderId);
      return { folderId, documents: response.data || [] };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Erreur lors du chargement des documents');
    }
  }
);

// Créer un dossier
export const createFolder = createAsyncThunk(
  'folders/createFolder',
  async (data: { name: string; parentId?: string; description?: string }, { rejectWithValue }) => {
    try {
      const response = await folderService.createFolder({
        name: data.name,
        parentId: data.parentId,
        description: data.description,
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Erreur lors de la création du dossier');
    }
  }
);

// Mettre à jour un dossier
export const updateFolder = createAsyncThunk(
  'folders/updateFolder',
  async ({ id, data }: { id: string; data: { name?: string; description?: string } }, { rejectWithValue }) => {
    try {
      const response = await folderService.updateFolder(id, data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Erreur lors de la mise à jour du dossier');
    }
  }
);

// Supprimer un dossier
export const deleteFolder = createAsyncThunk(
  'folders/deleteFolder',
  async (id: string, { rejectWithValue }) => {
    try {
      await folderService.deleteFolder(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Erreur lors de la suppression du dossier');
    }
  }
);

// Ajouter un document à un dossier
export const addDocumentToFolder = createAsyncThunk(
  'folders/addDocumentToFolder',
  async ({ documentId, folderId }: { documentId: string; folderId: string }, { rejectWithValue }) => {
    try {
      console.log('[foldersSlice] addDocumentToFolder API call:', { documentId, folderId });
      const response = await folderService.addDocumentToFolder({ documentId, folderId });
      console.log('[foldersSlice] addDocumentToFolder API response:', response);
      return { documentId, folderId };
    } catch (error: any) {
      console.error('[foldersSlice] addDocumentToFolder API error:', error);
      return rejectWithValue(error.message || 'Erreur lors de l\'ajout du document');
    }
  }
);

// Retirer un document d'un dossier
export const removeDocumentFromFolder = createAsyncThunk(
  'folders/removeDocumentFromFolder',
  async ({ documentId, folderId }: { documentId: string; folderId: string }, { rejectWithValue }) => {
    try {
      await folderService.removeDocumentFromFolder({ documentId, folderId });
      return { documentId, folderId };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Erreur lors du retrait du document');
    }
  }
);

// ============================================
// SLICE
// ============================================

const foldersSlice = createSlice({
  name: 'folders',
  initialState,
  reducers: {
    // Naviguer vers un dossier (met à jour currentFolder et breadcrumbs depuis le cache)
    navigateToFolder: (state, action: PayloadAction<string | null>) => {
      const folderId = action.payload;
      
      if (folderId === null) {
        // Retour à la racine
        state.currentFolder = null;
        state.breadcrumbs = [];
        state.folders = state.childrenByParent['root'] || [];
      } else {
        const folder = state.folderById[folderId];
        if (folder) {
          state.currentFolder = folder;
          state.breadcrumbs = buildBreadcrumbs(folder, state.allFolders);
          state.folders = state.childrenByParent[folderId] || [];
        }
      }
    },
    
    // Mise à jour optimiste d'un dossier
    updateFolderOptimistic: (state, action: PayloadAction<Partial<Folder> & { id: string }>) => {
      const { id, ...updates } = action.payload;
      
      if (state.folderById[id]) {
        state.folderById[id] = { ...state.folderById[id], ...updates };
      }
      
      const index = state.allFolders.findIndex(f => f.id === id);
      if (index !== -1) {
        state.allFolders[index] = { ...state.allFolders[index], ...updates };
      }
      
      const folderIndex = state.folders.findIndex(f => f.id === id);
      if (folderIndex !== -1) {
        state.folders[folderIndex] = { ...state.folders[folderIndex], ...updates };
      }
    },
    
    // Ajout optimiste d'un dossier
    addFolderOptimistic: (state, action: PayloadAction<Folder>) => {
      const folder = action.payload;
      state.allFolders.push(folder);
      state.folderById[folder.id] = folder;
      
      const parentKey = folder.parent?.id || 'root';
      if (!state.childrenByParent[parentKey]) {
        state.childrenByParent[parentKey] = [];
      }
      state.childrenByParent[parentKey].push(folder);
      
      // Si on est dans le dossier parent, ajouter à folders
      if (state.currentFolder?.id === folder.parent?.id || (!state.currentFolder && !folder.parent)) {
        state.folders.push(folder);
        state.folders.sort((a, b) => a.name.localeCompare(b.name));
      }
    },
    
    // Suppression optimiste d'un dossier
    removeFolderOptimistic: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      const folder = state.folderById[id];
      
      if (folder) {
        const parentKey = folder.parent?.id || 'root';
        state.childrenByParent[parentKey] = (state.childrenByParent[parentKey] || []).filter(f => f.id !== id);
      }
      
      state.allFolders = state.allFolders.filter(f => f.id !== id);
      state.folders = state.folders.filter(f => f.id !== id);
      delete state.folderById[id];
      delete state.documentsByFolder[id];
    },
    
    // Mettre à jour les documents d'un dossier localement
    setFolderDocuments: (state, action: PayloadAction<{ folderId: string; documents: any[] }>) => {
      const { folderId, documents } = action.payload;
      state.documentsByFolder[folderId] = documents;
      state.lastDocumentsFetch[folderId] = Date.now();
    },
    
    // Retirer un document du cache d'un dossier
    removeDocumentFromFolderLocal: (state, action: PayloadAction<{ documentId: string; folderId: string }>) => {
      const { documentId, folderId } = action.payload;
      if (state.documentsByFolder[folderId]) {
        state.documentsByFolder[folderId] = state.documentsByFolder[folderId].filter(d => d.id !== documentId);
      }
    },
    
    // Invalider le cache
    invalidateCache: (state) => {
      state.lastFetch = null;
      state.lastDocumentsFetch = {};
    },
    
    // Invalider le cache documents d'un dossier
    invalidateFolderDocumentsCache: (state, action: PayloadAction<string>) => {
      delete state.lastDocumentsFetch[action.payload];
    },
    
    // Clear error
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch folders
    builder
      .addCase(fetchFolders.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchFolders.fulfilled, (state, action) => {
        state.isLoading = false;
        state.allFolders = action.payload;
        state.lastFetch = Date.now();
        
        // Construire les caches
        state.folderById = {};
        action.payload.forEach((folder: Folder) => {
          state.folderById[folder.id] = folder;
        });
        
        state.childrenByParent = organizeByParent(action.payload);
        
        // Mettre à jour folders selon le dossier courant
        if (state.currentFolder) {
          state.folders = state.childrenByParent[state.currentFolder.id] || [];
        } else {
          state.folders = state.childrenByParent['root'] || [];
        }
      })
      .addCase(fetchFolders.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
    
    // Sync folders (arrière-plan)
    builder
      .addCase(syncFolders.pending, (state) => {
        state.isSyncing = true;
      })
      .addCase(syncFolders.fulfilled, (state, action) => {
        state.isSyncing = false;
        state.allFolders = action.payload;
        state.lastFetch = Date.now();
        
        state.folderById = {};
        action.payload.forEach((folder: Folder) => {
          state.folderById[folder.id] = folder;
        });
        
        state.childrenByParent = organizeByParent(action.payload);
        
        if (state.currentFolder) {
          state.folders = state.childrenByParent[state.currentFolder.id] || [];
        } else {
          state.folders = state.childrenByParent['root'] || [];
        }
      })
      .addCase(syncFolders.rejected, (state) => {
        state.isSyncing = false;
      });
    
    // Fetch folder documents
    builder
      .addCase(fetchFolderDocuments.pending, (state) => {
        state.isLoadingDocuments = true;
      })
      .addCase(fetchFolderDocuments.fulfilled, (state, action) => {
        state.isLoadingDocuments = false;
        const { folderId, documents } = action.payload;
        state.documentsByFolder[folderId] = documents;
        state.lastDocumentsFetch[folderId] = Date.now();
      })
      .addCase(fetchFolderDocuments.rejected, (state, action) => {
        state.isLoadingDocuments = false;
        state.error = action.payload as string;
      });
    
    // Create folder
    builder
      .addCase(createFolder.fulfilled, (state, action) => {
        const folder = action.payload;
        if (folder) {
          state.allFolders.push(folder);
          state.folderById[folder.id] = folder;
          
          const parentKey = folder.parent?.id || 'root';
          if (!state.childrenByParent[parentKey]) {
            state.childrenByParent[parentKey] = [];
          }
          state.childrenByParent[parentKey].push(folder);
          state.childrenByParent[parentKey].sort((a, b) => a.name.localeCompare(b.name));
          
          if (state.currentFolder?.id === folder.parent?.id || (!state.currentFolder && !folder.parent)) {
            state.folders.push(folder);
            state.folders.sort((a, b) => a.name.localeCompare(b.name));
          }
        }
      });
    
    // Update folder
    builder
      .addCase(updateFolder.fulfilled, (state, action) => {
        const folder = action.payload;
        if (folder) {
          state.folderById[folder.id] = folder;
          
          const index = state.allFolders.findIndex(f => f.id === folder.id);
          if (index !== -1) {
            state.allFolders[index] = folder;
          }
          
          const folderIndex = state.folders.findIndex(f => f.id === folder.id);
          if (folderIndex !== -1) {
            state.folders[folderIndex] = folder;
          }
        }
      });
    
    // Delete folder
    builder
      .addCase(deleteFolder.fulfilled, (state, action) => {
        const id = action.payload;
        const folder = state.folderById[id];
        
        if (folder) {
          const parentKey = folder.parent?.id || 'root';
          state.childrenByParent[parentKey] = (state.childrenByParent[parentKey] || []).filter(f => f.id !== id);
        }
        
        state.allFolders = state.allFolders.filter(f => f.id !== id);
        state.folders = state.folders.filter(f => f.id !== id);
        delete state.folderById[id];
        delete state.documentsByFolder[id];
      });
    
    // Add document to folder
    builder
      .addCase(addDocumentToFolder.fulfilled, (state, action) => {
        // Invalider le cache des documents de ce dossier
        delete state.lastDocumentsFetch[action.payload.folderId];
      });
    
    // Remove document from folder
    builder
      .addCase(removeDocumentFromFolder.fulfilled, (state, action) => {
        const { documentId, folderId } = action.payload;
        if (state.documentsByFolder[folderId]) {
          state.documentsByFolder[folderId] = state.documentsByFolder[folderId].filter(d => d.id !== documentId);
        }
      });
  },
});

export const {
  navigateToFolder,
  updateFolderOptimistic,
  addFolderOptimistic,
  removeFolderOptimistic,
  setFolderDocuments,
  removeDocumentFromFolderLocal,
  invalidateCache,
  invalidateFolderDocumentsCache,
  clearError,
} = foldersSlice.actions;

export default foldersSlice.reducer;

// ============================================
// SELECTORS
// ============================================

export const selectFolders = (state: { folders: FoldersState }) => state.folders.folders;
export const selectAllFolders = (state: { folders: FoldersState }) => state.folders.allFolders;
export const selectCurrentFolder = (state: { folders: FoldersState }) => state.folders.currentFolder;
export const selectBreadcrumbs = (state: { folders: FoldersState }) => state.folders.breadcrumbs;
export const selectFoldersLoading = (state: { folders: FoldersState }) => state.folders.isLoading;
export const selectFoldersSyncing = (state: { folders: FoldersState }) => state.folders.isSyncing;
export const selectFoldersError = (state: { folders: FoldersState }) => state.folders.error;

export const selectFolderById = (id: string) => (state: { folders: FoldersState }) => 
  state.folders.folderById[id];

export const selectChildrenByParent = (parentId: string | null) => (state: { folders: FoldersState }) => 
  state.folders.childrenByParent[parentId || 'root'] || [];

export const selectFolderDocuments = (folderId: string) => (state: { folders: FoldersState }) => 
  state.folders.documentsByFolder[folderId] || [];

export const selectIsFoldersCacheValid = (state: { folders: FoldersState }) => {
  const { lastFetch, cacheValidityMs } = state.folders;
  if (!lastFetch) return false;
  return Date.now() - lastFetch < cacheValidityMs;
};

export const selectIsFolderDocumentsCacheValid = (folderId: string) => (state: { folders: FoldersState }) => {
  const { lastDocumentsFetch, cacheValidityMs } = state.folders;
  const lastFetch = lastDocumentsFetch[folderId];
  if (!lastFetch) return false;
  return Date.now() - lastFetch < cacheValidityMs;
};
