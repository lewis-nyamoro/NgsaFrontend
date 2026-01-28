/**
 * @fileoverview Types pour le système de notifications SSE
 */

/** États possibles de la connexion SSE */
export type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'error';

/** Types d'événements SSE supportés */
export type SSEEventType = 'connected' | 'document-shared' | 'heartbeat' | 'error';

/** Données de notification de partage de document */
export interface DocumentShareData {
  type: string;
  documentId: string;
  documentName: string;
  sharedBy: string;
  sharedById: string;
  sharedToTeam: string;
  sharedToTeamId: string;
  permissionLevel: 'READ' | 'WRITE' | 'ADMIN';
  timestamp: string;
  message?: string;
}

/** Notification stockée dans l'état */
export interface Notification {
  id: string;
  type: 'DOCUMENT_SHARED' | 'INFO' | 'WARNING' | 'ERROR';
  title: string;
  message: string;
  data?: DocumentShareData;
  read: boolean;
  createdAt: string;
}

/** Configuration de reconnexion */
export interface ReconnectionConfig {
  maxAttempts: number;
  baseDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
}

/** Événement SSE générique */
export interface SSEEvent<T = unknown> {
  type: SSEEventType;
  data: T;
  timestamp: string;
}

/** Callback pour les événements SSE */
export type SSEEventCallback<T = unknown> = (event: SSEEvent<T>) => void;
