/**
 * Types pour le système de notifications SSE
 */

export type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'error';

export interface ReconnectionConfig {
  maxAttempts: number;
  baseDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
}

export interface ConnectedEvent {
  message: string;
}

export interface HeartbeatEvent {
  type: 'ping';
}

export interface DocumentSharedEvent {
  type: 'DOCUMENT_SHARED';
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

export interface ErrorEvent {
  error: string;
  message: string;
}

export type SSEEvent = ConnectedEvent | HeartbeatEvent | DocumentSharedEvent | ErrorEvent;

export interface SSECallbacks {
  onConnected?: (data: ConnectedEvent) => void;
  onHeartbeat?: (data: HeartbeatEvent) => void;
  onDocumentShared?: (data: DocumentSharedEvent) => void;
  onError?: (data: ErrorEvent) => void;
  onConnectionStateChange?: (state: ConnectionState) => void;
}

export interface Notification {
  id: string;
  type: 'DOCUMENT_SHARED' | 'INFO' | 'WARNING' | 'ERROR';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  data?: DocumentSharedEvent;
  actionUrl?: string;
}
