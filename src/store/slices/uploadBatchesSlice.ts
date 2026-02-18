import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { BatchDocument, UploadBatchTracking, UploadMultiResponse } from '@/features/uploads/types';

 const normalizeBatchStatus = (value: any): UploadBatchTracking['status'] => {
   const raw = String(value ?? '').trim().toUpperCase();
   if (raw === 'COMPLETED' || raw === 'COMPLETE' || raw === 'DONE' || raw === 'FINISHED' || raw === 'SUCCESS') {
     return 'COMPLETED';
   }
   if (raw === 'AI_PROCESSING' || raw === 'PROCESSING' || raw === 'IN_PROGRESS') {
     return 'AI_PROCESSING';
   }
   return 'UPLOADING';
 };

 const toNumber = (value: any, fallback = 0) => {
   const n = Number(value);
   return Number.isFinite(n) ? n : fallback;
 };

 const normalizeBatchTracking = (
   payload: any,
   previous?: UploadBatchTracking
 ): UploadBatchTracking => {
   const batchId = String(payload?.batchId ?? payload?.id ?? previous?.batchId ?? '');

   const fileCount = toNumber(payload?.fileCount ?? payload?.totalFiles ?? payload?.total ?? previous?.fileCount, 0);
   const completedCount = toNumber(
     payload?.completedCount ?? payload?.completed ?? payload?.successCount ?? previous?.completedCount,
     0
   );
   const failedCount = toNumber(payload?.failedCount ?? payload?.failed ?? payload?.errorCount ?? previous?.failedCount, 0);
   let processingCount = toNumber(
     payload?.processingCount ?? payload?.processing ?? payload?.inProgressCount ?? previous?.processingCount,
     0
   );

   const done = completedCount + failedCount;
   const derivedPending = Math.max(fileCount - (done + processingCount), 0);
   let pendingCount = toNumber(payload?.pendingCount ?? payload?.pending ?? previous?.pendingCount, derivedPending);
   if (pendingCount < 0 || (fileCount > 0 && pendingCount > fileCount)) {
     pendingCount = derivedPending;
   }

   const statusFromPayload = normalizeBatchStatus(payload?.status ?? payload?.batchStatus ?? previous?.status);
   const status: UploadBatchTracking['status'] = fileCount > 0 && done >= fileCount ? 'COMPLETED' : statusFromPayload;

   if (status === 'COMPLETED') {
     pendingCount = 0;
     processingCount = 0;
   }

   return {
     ...(previous || ({} as UploadBatchTracking)),
     ...payload,
     batchId,
     status,
     useAI: Boolean(payload?.useAI ?? previous?.useAI ?? true),
     fileCount,
     uploadedCount: toNumber(payload?.uploadedCount ?? previous?.uploadedCount, 0),
     aiProcessedCount: toNumber(payload?.aiProcessedCount ?? previous?.aiProcessedCount, 0),
     createdAt: payload?.createdAt ?? previous?.createdAt ?? null,
     aiCompletedAt: payload?.aiCompletedAt ?? previous?.aiCompletedAt ?? null,
     pendingCount,
     processingCount,
     completedCount,
     failedCount,
   };
 };

interface UploadBatchesState {
  batchIds: string[];
  batchesById: Record<string, UploadBatchTracking>;
  documentsByBatchId: Record<string, BatchDocument[]>;
  sseConnectedByBatchId: Record<string, boolean>;
  errorsByBatchId: Record<string, string | null>;
  historyBatches: UploadBatchTracking[];
  historyMeta: {
    total: number;
    totalPages: number;
    page: number;
    size: number;
    hasMore: boolean;
  };
}

const initialState: UploadBatchesState = {
  batchIds: [],
  batchesById: {},
  documentsByBatchId: {},
  sseConnectedByBatchId: {},
  errorsByBatchId: {},
  historyBatches: [],
  historyMeta: {
    total: 0,
    totalPages: 0,
    page: 0,
    size: 20,
    hasMore: false,
  },
};

const upsertBatchId = (state: UploadBatchesState, batchId: string) => {
  if (!batchId || !String(batchId).trim()) return;
  const existingIndex = state.batchIds.indexOf(batchId);
  if (existingIndex !== -1) {
    state.batchIds.splice(existingIndex, 1);
  }
  state.batchIds.unshift(batchId);
};

const uploadBatchesSlice = createSlice({
  name: 'uploadBatches',
  initialState,
  reducers: {
    registerBatch: (state, action: PayloadAction<UploadMultiResponse>) => {
      const { batchId, fileCount, uploadedCount, useAI } = action.payload;
      if (!batchId || !String(batchId).trim()) return;
      upsertBatchId(state, batchId);
      state.batchesById[batchId] = {
        batchId,
        status: 'UPLOADING',
        useAI,
        fileCount,
        uploadedCount,
        aiProcessedCount: 0,
        createdAt: null,
        aiCompletedAt: null,
        pendingCount: fileCount,
        processingCount: 0,
        completedCount: 0,
        failedCount: 0,
      };
      state.errorsByBatchId[batchId] = null;
      state.historyBatches =  [];
    },

    upsertBatchStatus: (state, action: PayloadAction<UploadBatchTracking>) => {
      const incoming = action.payload as any;
      if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
        return;
      }
      const incomingId = String(incoming?.batchId ?? incoming?.id ?? '');
      if (!incomingId.trim()) {
        return;
      }
      const previous = (incomingId ? state.batchesById[incomingId] : undefined) as UploadBatchTracking | undefined;
      const normalized = normalizeBatchTracking(incoming, previous);

      upsertBatchId(state, normalized.batchId);
      state.batchesById[normalized.batchId] = normalized;
    },

    setBatchDocuments: (
      state,
      action: PayloadAction<{ batchId: string; documents: BatchDocument[] }>
    ) => {
      const { batchId, documents } = action.payload;
      upsertBatchId(state, batchId);
      state.documentsByBatchId[batchId] = documents;
    },

    setHistoryBatches: (
      state,
      action: PayloadAction<{
        batches: UploadBatchTracking[];
        total: number;
        totalPages: number;
        page: number;
        size: number;
        append?: boolean;
      }>
    ) => {
      const { batches, total, totalPages, page, size, append } = action.payload;
      
      if (append) {
        state.historyBatches = [...state.historyBatches, ...batches];
      } else {
        state.historyBatches = batches;
      }
      
      state.historyMeta = {
        total,
        totalPages,
        page,
        size,
        hasMore: page + 1 < totalPages,
      };
    },

    setBatchError: (state, action: PayloadAction<{ batchId: string; error: string | null }>) => {
      const { batchId, error } = action.payload;
      upsertBatchId(state, batchId);
      state.errorsByBatchId[batchId] = error;
    },

    setSseConnected: (state, action: PayloadAction<{ batchId: string; connected: boolean }>) => {
      const { batchId, connected } = action.payload;
      state.sseConnectedByBatchId[batchId] = connected;
    },

    removeBatch: (state, action: PayloadAction<string>) => {
      const batchId = action.payload;
      state.batchIds = state.batchIds.filter((id) => id !== batchId);
      delete state.batchesById[batchId];
      delete state.documentsByBatchId[batchId];
      delete state.sseConnectedByBatchId[batchId];
      delete state.errorsByBatchId[batchId];
    },

    clearAllBatches: (state) => {
      state.batchIds = [];
      state.batchesById = {};
      state.documentsByBatchId = {};
      state.sseConnectedByBatchId = {};
      state.errorsByBatchId = {};
    },
  },
});

export const {
  registerBatch,
  upsertBatchStatus,
  setBatchDocuments,
  setHistoryBatches,
  setBatchError,
  setSseConnected,
  removeBatch,
  clearAllBatches,
} = uploadBatchesSlice.actions;

export default uploadBatchesSlice.reducer;
