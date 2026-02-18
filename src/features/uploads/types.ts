export type AiProcessingStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export type UploadBatchStatus = 'UPLOADING' | 'AI_PROCESSING' | 'COMPLETED';

export interface BatchDocument {
  id: string;
  fileName: string;
  category?: string | null;
  summary?: string | null;
  pertinence?: string | null;
  uploadBatchId?: string | null;
  aiProcessingStatus: AiProcessingStatus;
  error?: string | null;
}

export interface UploadBatchTracking {
  batchId: string;
  status: UploadBatchStatus;
  useAI: boolean;

  fileCount: number;
  uploadedCount: number;
  aiProcessedCount: number;

  createdAt?: string | null;
  aiCompletedAt?: string | null;

  pendingCount: number;
  processingCount: number;
  completedCount: number;
  failedCount: number;
}

export interface UploadSingleRequest {
  file: File;
  category?: string;
  isMomentFort?: boolean;
  deadLine?: string;
  isRoutine?: boolean;
  planId?: string;
  useAI?: boolean;
  sourceType: string;
  summary?: string;
  pertinence?: string;
  departmentId?: string;
}

export interface UploadMultiRequest {
  files: File[];
  planId?: string;
  sourceType: string;
  isPublicForDepartment?: boolean;
  isPublicForAllDepartment?: boolean;
  departmentId?: string;
}

export interface UploadMultiResponse {
  batchId: string;
  fileCount: number;
  uploadedCount: number;
  useAI: true;
}

export interface UploadDocumentResponse {
  id: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  mimeType: string;
  fileUrl: string;
  category?: string;
  summary?: string;
  pertinence?: string;
  createdAt: string;
}

export interface BatchHistoryResponse {
  batches: UploadBatchTracking[];
  total: number;
  totalPages: number;
  page: number;
  size: number;
  count: number;
}


