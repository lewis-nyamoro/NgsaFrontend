import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { documentsService } from '@/services/documentsService';
import type { DocumentUploadData } from '@/services/documentsService';
import { fakeDocuments, mockApiResponse } from '@/lib/fakeData';

// Mode développement avec fake data
const USE_FAKE_DATA = true;

export const useDocuments = (params?: { 
  category?: string; 
  momentFort?: string;
  plan?: string;
  filename?: string;
}) => {
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['documents', params],
    queryFn: () => USE_FAKE_DATA ? mockApiResponse(fakeDocuments) : documentsService.getList(params),
  });

  const uploadMutation = useMutation({
    mutationFn: ({ data, onProgress }: { data: DocumentUploadData; onProgress?: (progress: number) => void }) =>
      documentsService.upload(data, onProgress),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<DocumentUploadData> }) =>
      documentsService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => documentsService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });

  const shareMutation = useMutation({
    mutationFn: ({ id, options }: { id: string; options: { expiresIn?: number; password?: string } }) =>
      documentsService.share(id, options),
  });

  return {
    documents: data?.data || [],
    total: data?.total || 0,
    isLoading,
    error,
    uploadDocument: uploadMutation.mutate,
    updateDocument: updateMutation.mutate,
    deleteDocument: deleteMutation.mutate,
    shareDocument: shareMutation.mutate,
    isUploading: uploadMutation.isPending,
    uploadProgress: uploadMutation.data,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    shareLink: shareMutation.data,
  };
};

export const useDocument = (id: string) => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['document', id],
    queryFn: () => documentsService.getById(id),
    enabled: !!id,
  });

  return {
    document: data,
    isLoading,
    error,
  };
};

export const useDocumentUpload = () => {
  const [uploadProgress, setUploadProgress] = useState(0);
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: (data: DocumentUploadData) =>
      documentsService.upload(data, setUploadProgress),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      setUploadProgress(0);
    },
    onError: () => {
      setUploadProgress(0);
    },
  });

  return {
    upload: uploadMutation.mutate,
    isUploading: uploadMutation.isPending,
    uploadProgress,
    error: uploadMutation.error,
  };
};
