/**
 * @fileoverview Hook personnalisé pour gérer les actions sur les documents
 * Centralise toute la logique métier liée aux opérations sur les documents
 */

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Document } from '@/features/documents';
import { documentService } from '@/features/documents';

interface UseDocumentHandlersProps {
  onViewDocument: (doc: Document) => void;
  onEditDocument: (doc: Document) => void;
  onDeleteDocument: (doc: Document) => void;
  onShareDocument: (doc: Document) => void;
  onMoveDocument: (doc: Document) => void;
  refetchDocuments?: () => void;
}

export const useDocumentHandlers = ({
  onViewDocument,
  onEditDocument,
  onDeleteDocument,
  onShareDocument,
  onMoveDocument,
  refetchDocuments,
}: UseDocumentHandlersProps) => {
  const router = useRouter();

  /**
   * Télécharger un document
   */
  const handleDownload = useCallback(async (document: Document) => {
    try {
      const blob = await documentService.downloadDocument(document.id);
      const url = window.URL.createObjectURL(blob);
      const link = window.document.createElement('a');
      link.href = url;
      link.download = document.fileName;
      window.document.body.appendChild(link);
      link.click();
      window.document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Erreur lors du téléchargement:', error);
      throw error;
    }
  }, []);

  /**
   * Copier le lien d'un document
   */
  const handleCopyLink = useCallback((document: Document) => {
    const link = `${window.location.origin}/ged/documents/${document.id}`;
    navigator.clipboard.writeText(link);
  }, []);

  /**
   * Naviguer vers la page de détails d'un document
   */
  const handleNavigateToDocument = useCallback((documentId: string) => {
    router.push(`/ged/documents/${documentId}`);
  }, [router]);

  return {
    handleDownload,
    handleCopyLink,
    handleNavigateToDocument,
    handleView: onViewDocument,
    handleEdit: onEditDocument,
    handleDelete: onDeleteDocument,
    handleShare: onShareDocument,
    handleMove: onMoveDocument,
  };
};
