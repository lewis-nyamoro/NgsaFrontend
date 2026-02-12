/**
 * @fileoverview Shared Documents Slice
 * Store Redux pour les documents partagés (avec moi) et reçus via équipes
 */

import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "@/store";
import type { PaginationMeta, Document } from "@/features/documents/types";

export interface SharedDocumentsBucket {
  documents: Document[];
  meta: PaginationMeta;
  isLoading: boolean;
  error: string | null;
}

export interface SharedDocumentsState {
  userShared: SharedDocumentsBucket & { unreadCountUserDocument: number };
  teamShared: SharedDocumentsBucket & { unreadCountTeamsDocument: number };
}

type TeamSharedIdentity = {
  id: string;
  sharedViaTeamId?: string;
  sharedAt?: string;
};

const defaultMeta: PaginationMeta = {
  total: 0,
  page: 0,
  limit: 20,
  totalPages: 1,
  hasNext: false,
  hasPrevious: false,
};

const initialState: SharedDocumentsState = {
  userShared: {
    documents: [],
    meta: defaultMeta,
    unreadCountUserDocument: 0,
    isLoading: false,
    error: null,
  },
  teamShared: {
    documents: [],
    meta: defaultMeta,
    unreadCountTeamsDocument: 0,
    isLoading: false,
    error: null,
  },
};

const sharedDocumentsSlice = createSlice({
  name: "sharedDocuments",
  initialState,
  reducers: {
    setUserSharedLoading: (state, action: PayloadAction<boolean>) => {
      state.userShared.isLoading = action.payload;
    },
    setTeamSharedLoading: (state, action: PayloadAction<boolean>) => {
      state.teamShared.isLoading = action.payload;
    },

    setUserSharedError: (state, action: PayloadAction<string | null>) => {
      state.userShared.error = action.payload;
    },
    setTeamSharedError: (state, action: PayloadAction<string | null>) => {
      state.teamShared.error = action.payload;
    },

    setUserSharedDocuments: (
      state,
      action: PayloadAction<{
        documents: Document[];
        meta: PaginationMeta;
        unreadCountUserDocument: number;
      }>,
    ) => {
      state.userShared.documents = action.payload.documents;
      state.userShared.meta = action.payload.meta;
      state.userShared.unreadCountUserDocument = action.payload.unreadCountUserDocument;
      state.userShared.error = null;
    },

    setTeamSharedDocuments: (
      state,
      action: PayloadAction<{
        documents: Document[];
        meta: PaginationMeta;
        unreadCountTeamsDocument: number;
      }>,
    ) => {
      state.teamShared.documents = action.payload.documents;
      state.teamShared.meta = action.payload.meta;
      state.teamShared.unreadCountTeamsDocument = action.payload.unreadCountTeamsDocument;
      state.teamShared.error = null;
    },

    markUserSharedDocumentAsRead: (state, action: PayloadAction<{ id: string }>) => {
      const doc = state.userShared.documents.find((d) => d.id === action.payload.id);
      if (!doc) return;

      const wasUnread = doc.isRead === false;
      doc.isRead = true;
      doc.isNew = false;

      if (wasUnread) {
        state.userShared.unreadCountUserDocument = Math.max(
          0,
          state.userShared.unreadCountUserDocument - 1,
        );
      }
    },

    markTeamSharedDocumentAsRead: (state, action: PayloadAction<TeamSharedIdentity>) => {
      const doc = state.teamShared.documents.find((d: any) => {
        if (d.id !== action.payload.id) return false;

        // If we have a team/date identity, prefer matching it to avoid collisions
        if (action.payload.sharedViaTeamId != null) {
          if ((d as any)?.sharedViaTeam?.id !== action.payload.sharedViaTeamId) return false;
        }
        if (action.payload.sharedAt != null) {
          if ((d as any)?.sharedAt !== action.payload.sharedAt) return false;
        }
        return true;
      }) as any;

      if (!doc) return;

      const wasUnread = doc.isRead === false;
      doc.isRead = true;
      doc.isNew = false;

      if (wasUnread) {
        state.teamShared.unreadCountTeamsDocument = Math.max(
          0,
          state.teamShared.unreadCountTeamsDocument - 1,
        );
      }
    },

    clearSharedDocuments: () => initialState,
  },
});

export const {
  setUserSharedLoading,
  setTeamSharedLoading,
  setUserSharedError,
  setTeamSharedError,
  setUserSharedDocuments,
  setTeamSharedDocuments,
  markUserSharedDocumentAsRead,
  markTeamSharedDocumentAsRead,
  clearSharedDocuments,
} = sharedDocumentsSlice.actions;

// Selectors
export const selectUserSharedDocuments = (state: RootState) =>
  state.sharedDocuments.userShared.documents;
export const selectUserSharedMeta = (state: RootState) =>
  state.sharedDocuments.userShared.meta;
export const selectUnreadUserSharedCount = (state: RootState) =>
  state.sharedDocuments.userShared.unreadCountUserDocument;

export const selectTeamSharedDocuments = (state: RootState) =>
  state.sharedDocuments.teamShared.documents;
export const selectTeamSharedMeta = (state: RootState) =>
  state.sharedDocuments.teamShared.meta;
export const selectUnreadTeamSharedCount = (state: RootState) =>
  state.sharedDocuments.teamShared.unreadCountTeamsDocument;

export default sharedDocumentsSlice.reducer;
