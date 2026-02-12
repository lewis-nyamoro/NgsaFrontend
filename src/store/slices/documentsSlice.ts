/**
 * @fileoverview Documents Slice
 * Store Redux pour les documents avec cache et synchronisation en arrière-plan
 */

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { documentService } from '@/features/documents/services/documentService';
import { Document } from '@/types/document';
import { DocumentsQueryParams, PaginationMeta } from '@/features/documents/types';

// ============================================
// TYPES
// ============================================

interface DocumentsState {
  // Données
  documents: Document[];
  documentsByFolder: Record<string, Document[]>; // Cache par dossier
  documentById: Record<string, Document>; // Cache par ID pour accès rapide
  
  // Pagination
  meta: PaginationMeta;
  
  // États de chargement
  isLoading: boolean;
  isLoadingMore: boolean;
  isSyncing: boolean; // Sync en arrière-plan
  
  // Erreurs
  error: string | null;
  
  // Cache management
  lastFetch: number | null; // Timestamp du dernier fetch
  lastFetchByFolder: Record<string, number>; // Timestamp par dossier
  cacheValidityMs: number; // Durée de validité du cache (5 min par défaut)
  
  // Filtres actuels (pour savoir si on doit refetch)
  currentParams: DocumentsQueryParams | null;
}

const initialState: DocumentsState = {
  documents: [],
  documentsByFolder: {},
  documentById: {},
  meta: {
    total: 0,
    page: 0,
    limit: 20,
    totalPages: 1,
    hasNext: false,
    hasPrevious: false,
  },
  isLoading: false,
  isLoadingMore: false,
  isSyncing: false,
  error: null,
  lastFetch: null,
  lastFetchByFolder: {},
  cacheValidityMs: 5 * 60 * 1000, // 5 minutes
  currentParams: null,
};

// ============================================
// HELPERS
// ============================================

const extractDocuments = (data: unknown): Document[] => {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (typeof data === 'object' && data !== null) {
    if ('content' in data && Array.isArray((data as { content: unknown }).content)) {
      return (data as { content: Document[] }).content;
    }
    if ('data' in data && Array.isArray((data as { data: unknown }).data)) {
      return (data as { data: Document[] }).data;
    }
  }
  return [];
};

const extractMeta = (data: unknown): PaginationMeta => {
  const defaultMeta: PaginationMeta = {
    total: 0,
    page: 0,
    limit: 20,
    totalPages: 1,
    hasNext: false,
    hasPrevious: false,
  };

  if (!data || typeof data !== 'object') return defaultMeta;
  
  const d = data as Record<string, unknown>;
  return {
    total: typeof d.totalElements === 'number' ? d.totalElements : (typeof d.total === 'number' ? d.total : 0),
    page: typeof d.number === 'number' ? d.number : (typeof d.page === 'number' ? d.page : 0),
    limit: typeof d.size === 'number' ? d.size : (typeof d.limit === 'number' ? d.limit : 20),
    totalPages: typeof d.totalPages === 'number' ? d.totalPages : 1,
    hasNext: typeof d.hasNext === 'boolean' ? d.hasNext : false,
    hasPrevious: typeof d.hasPrevious === 'boolean' ? d.hasPrevious : false,
  };
};

// ============================================
// ASYNC THUNKS
// ============================================

// Fetch documents (avec gestion du cache)
export const fetchDocuments = createAsyncThunk(
  'documents/fetchDocuments',
  async (params: DocumentsQueryParams | undefined, { getState, rejectWithValue }) => {
    try {
      const response = await documentService.getDocuments(params);
      return {
        documents: extractDocuments(response),
        meta: extractMeta(response),
        params,
      };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Erreur lors du chargement des documents');
    }
  }
);

// Sync documents en arrière-plan (silencieux, sans loading visible)
export const syncDocuments = createAsyncThunk(
  'documents/syncDocuments',
  async (params: DocumentsQueryParams | undefined, { rejectWithValue }) => {
    try {
      const response = await documentService.getDocuments(params);
      return {
        documents: extractDocuments(response),
        meta: extractMeta(response),
        params,
      };
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

// Fetch document par ID
export const fetchDocumentById = createAsyncThunk(
  'documents/fetchDocumentById',
  async (id: string, { getState, rejectWithValue }) => {
    try {
      const response = await documentService.getDocumentById(id);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Erreur lors du chargement du document');
    }
  }
);

// Delete document (optimistic update)
export const deleteDocument = createAsyncThunk(
  'documents/deleteDocument',
  async (id: string, { rejectWithValue }) => {
    try {
      await documentService.deleteDocument(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Erreur lors de la suppression');
    }
  }
);

// Toggle favorite (optimistic update)
export const toggleFavorite = createAsyncThunk(
  'documents/toggleFavorite',
  async (id: string, { rejectWithValue }) => {
    try {
      await documentService.toggleFavorite(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Erreur lors de la modification');
    }
  }
);

// ============================================
// SLICE
// ============================================

const documentsSlice = createSlice({
  name: 'documents',
  initialState,
  reducers: {
    // Mise à jour optimiste d'un document
    updateDocumentOptimistic: (state, action: PayloadAction<Partial<Document> & { id: string }>) => {
      const { id, ...updates } = action.payload;
      
      // Mise à jour dans la liste principale
      const index = state.documents.findIndex(d => d.id === id);
      if (index !== -1) {
        state.documents[index] = { ...state.documents[index], ...updates };
      }
      
      // Mise à jour dans le cache par ID
      if (state.documentById[id]) {
        state.documentById[id] = { ...state.documentById[id], ...updates };
      }
      
      // Mise à jour dans les caches par dossier
      Object.keys(state.documentsByFolder).forEach(folderId => {
        const folderDocs = state.documentsByFolder[folderId];
        const docIndex = folderDocs.findIndex(d => d.id === id);
        if (docIndex !== -1) {
          folderDocs[docIndex] = { ...folderDocs[docIndex], ...updates };
        }
      });
    },
    
    // Suppression optimiste
    removeDocumentOptimistic: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      state.documents = state.documents.filter(d => d.id !== id);
      delete state.documentById[id];
      
      Object.keys(state.documentsByFolder).forEach(folderId => {
        state.documentsByFolder[folderId] = state.documentsByFolder[folderId].filter(d => d.id !== id);
      });
      
      if (state.meta.total > 0) {
        state.meta.total -= 1;
      }
    },
    
    // Ajout d'un document (après upload)
    addDocument: (state, action: PayloadAction<Document>) => {
      state.documents.unshift(action.payload);
      state.documentById[action.payload.id] = action.payload;
      state.meta.total += 1;
    },
    
    // Mise à jour du cache pour un dossier
    setDocumentsForFolder: (state, action: PayloadAction<{ folderId: string; documents: Document[] }>) => {
      const { folderId, documents } = action.payload;
      state.documentsByFolder[folderId] = documents;
      state.lastFetchByFolder[folderId] = Date.now();
      
      // Mettre aussi à jour le cache par ID
      documents.forEach(doc => {
        state.documentById[doc.id] = doc;
      });
    },
    
    // Invalider le cache
    invalidateCache: (state) => {
      state.lastFetch = null;
      state.lastFetchByFolder = {};
    },
    
    // Invalider le cache d'un dossier spécifique
    invalidateFolderCache: (state, action: PayloadAction<string>) => {
      delete state.lastFetchByFolder[action.payload];
      delete state.documentsByFolder[action.payload];
    },
    
    // Reset erreur
    clearError: (state) => {
      state.error = null;
    },
    
    // Déplacer un document vers un dossier (mise à jour locale)
    moveDocumentToFolderLocal: (state, action: PayloadAction<{ documentId: string; fromFolderId: string | null; toFolderId: string }>) => {
      const { documentId, fromFolderId, toFolderId } = action.payload;
      const doc = state.documentById[documentId];
      
      if (doc) {
        // Retirer de l'ancien dossier
        if (fromFolderId && state.documentsByFolder[fromFolderId]) {
          state.documentsByFolder[fromFolderId] = state.documentsByFolder[fromFolderId].filter(d => d.id !== documentId);
        }
        
        // Ajouter au nouveau dossier
        if (!state.documentsByFolder[toFolderId]) {
          state.documentsByFolder[toFolderId] = [];
        }
        if (!state.documentsByFolder[toFolderId].find(d => d.id === documentId)) {
          state.documentsByFolder[toFolderId].push(doc);
        }
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch documents
    builder
      .addCase(fetchDocuments.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDocuments.fulfilled, (state, action) => {
        state.isLoading = false;
        state.documents = action.payload.documents;
        state.meta = action.payload.meta;
        state.lastFetch = Date.now();
        state.currentParams = action.payload.params || null;
        
        // Mettre à jour le cache par ID
        action.payload.documents.forEach(doc => {
          state.documentById[doc.id] = doc;
        });
      })
      .addCase(fetchDocuments.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
    
    // Sync documents (arrière-plan)
    builder
      .addCase(syncDocuments.pending, (state) => {
        state.isSyncing = true;
      })
      .addCase(syncDocuments.fulfilled, (state, action) => {
        state.isSyncing = false;
        state.documents = action.payload.documents;
        state.meta = action.payload.meta;
        state.lastFetch = Date.now();
        
        action.payload.documents.forEach(doc => {
          state.documentById[doc.id] = doc;
        });
      })
      .addCase(syncDocuments.rejected, (state) => {
        state.isSyncing = false;
        // Pas d'erreur affichée pour sync en background
      });
    
    // Fetch by ID
    builder
      .addCase(fetchDocumentById.fulfilled, (state, action) => {
        if (action.payload) {
          state.documentById[action.payload.id] = action.payload;
        }
      });
    
    // Delete document
    builder
      .addCase(deleteDocument.fulfilled, (state, action) => {
        const id = action.payload;
        state.documents = state.documents.filter(d => d.id !== id);
        delete state.documentById[id];
        
        Object.keys(state.documentsByFolder).forEach(folderId => {
          state.documentsByFolder[folderId] = state.documentsByFolder[folderId].filter(d => d.id !== id);
        });
        
        if (state.meta.total > 0) {
          state.meta.total -= 1;
        }
      });
    
    // Toggle favorite
    builder
      .addCase(toggleFavorite.fulfilled, (state, action) => {
        const id = action.payload;
        const doc = state.documentById[id];
        if (doc) {
          doc.isFavorite = !doc.isFavorite;
        }
        
        const index = state.documents.findIndex(d => d.id === id);
        if (index !== -1) {
          state.documents[index].isFavorite = !state.documents[index].isFavorite;
        }
      });
  },
});

export const {
  updateDocumentOptimistic,
  removeDocumentOptimistic,
  addDocument,
  setDocumentsForFolder,
  invalidateCache,
  invalidateFolderCache,
  clearError,
  moveDocumentToFolderLocal,
} = documentsSlice.actions;

export default documentsSlice.reducer;

// ============================================
// SELECTORS
// ============================================

export const selectDocuments = (state: { documents: DocumentsState }) => state.documents.documents;
export const selectDocumentsMeta = (state: { documents: DocumentsState }) => state.documents.meta;
export const selectDocumentsLoading = (state: { documents: DocumentsState }) => state.documents.isLoading;
export const selectDocumentsSyncing = (state: { documents: DocumentsState }) => state.documents.isSyncing;
export const selectDocumentsError = (state: { documents: DocumentsState }) => state.documents.error;

export const selectDocumentById = (id: string) => (state: { documents: DocumentsState }) => 
  state.documents.documentById[id];

export const selectDocumentsByFolder = (folderId: string) => (state: { documents: DocumentsState }) => 
  state.documents.documentsByFolder[folderId] || [];

export const selectIsCacheValid = (state: { documents: DocumentsState }) => {
  const { lastFetch, cacheValidityMs } = state.documents;
  if (!lastFetch) return false;
  return Date.now() - lastFetch < cacheValidityMs;
};

export const selectIsFolderCacheValid = (folderId: string) => (state: { documents: DocumentsState }) => {
  const { lastFetchByFolder, cacheValidityMs } = state.documents;
  const lastFetch = lastFetchByFolder[folderId];
  if (!lastFetch) return false;
  return Date.now() - lastFetch < cacheValidityMs;
};
