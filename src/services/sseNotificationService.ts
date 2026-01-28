/**
 * @fileoverview Service SSE pour les notifications en temps réel
 * 
 * Ce service gère la connexion Server-Sent Events (SSE) pour recevoir
 * les notifications push du backend. Fonctionnalités:
 * - Reconnexion automatique avec backoff exponentiel
 * - Monitoring heartbeat pour détecter les connexions mortes
 * - Support du mode arrière-plan (onglet caché)
 * 
 * @endpoint GET /api/notifications/subscribe?token=xxx
 * @events connected, document-shared, heartbeat, error
 */

import { fetchEventSource, EventStreamContentType } from '@microsoft/fetch-event-source';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/NyamoroAI/api';

export type SSEEventType = 'connected' | 'document-shared' | 'error' | 'heartbeat';

/**
 * Structure des données de notification de partage
 * Correspond au ShareNotificationDto du backend
 */
export interface ShareNotificationData {
  type: string;
  documentId: string;
  documentName: string;
  sharedBy: string;
  sharedById: string;
  sharedToTeam: string;
  sharedToTeamId: string;
  permissionLevel: string;
  timestamp: string;
  message?: string;
}

export interface SSENotificationEvent {
  type: SSEEventType;
  data: ShareNotificationData | string;
  timestamp: string;
}

type SSEEventCallback = (event: SSENotificationEvent) => void;

class FatalError extends Error {}
class RetriableError extends Error {}

class SSENotificationService {
  private abortController: AbortController | null = null;
  private listeners: Map<SSEEventType, Set<SSEEventCallback>> = new Map();
  private reconnectAttempts = 0;
  private readonly maxReconnectAttempts = 10;
  private readonly reconnectDelay = 3000;
  private isConnected = false;
  private currentToken: string | null = null;
  private isReconnecting = false; // Flag pour éviter les reconnexions multiples
  private reconnectTimeout: NodeJS.Timeout | null = null;
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private lastEventTime: number = Date.now();

  /**
   * Connecte au stream SSE de notifications avec header Authorization
   * @param token - JWT token pour l'authentification
   * @param force - Force la reconnexion même si déjà connecté
   */
  async connect(token?: string, force: boolean = false): Promise<void> {
    if (this.abortController && !force) {
      return;
    }

    if (force && this.abortController) {
      this.abortController.abort();
      this.abortController = null;
      this.isConnected = false;
    }

    const authToken = token || this.currentToken;
    if (!authToken) {
      return;
    }

    this.currentToken = authToken;
    this.abortController = new AbortController();
    const url = `${API_BASE_URL}/notifications/subscribe?token=${encodeURIComponent(authToken)}`;

    try {
      await fetchEventSource(url, {
        method: 'GET',
        headers: {
          'Accept': 'text/event-stream',
        },
        signal: this.abortController.signal,
        
        // Garder la connexion ouverte même quand l'onglet est caché
        openWhenHidden: true,
        
        async onopen(response) {
          if (response.ok && response.headers.get('content-type')?.includes(EventStreamContentType)) {
            return;
          } else if (response.status === 401 || response.status === 403) {
            throw new FatalError('Unauthorized');
          } else {
            throw new RetriableError('Connection failed');
          }
        },

        onmessage: (event) => {
          this.handleMessage(event);
        },

        onclose: () => {
          this.isConnected = false;
          this.abortController = null;
          this.scheduleReconnect();
        },

        onerror: (err) => {
          this.isConnected = false;
          if (err instanceof FatalError) {
            this.abortController = null;
            this.emit('error', {
              type: 'error',
              data: 'Authentication failed',
              timestamp: new Date().toISOString(),
            });
            throw err;
          }
        },
      });
    } catch {
      // Erreur fatale - arrêt de la connexion
    }
  }

  /** Démarre le monitoring heartbeat (45s timeout) */
  private startHeartbeat(): void {
    this.stopHeartbeat();
    this.heartbeatInterval = setInterval(() => {
      const timeSinceLastEvent = Date.now() - this.lastEventTime;
      if (timeSinceLastEvent > 45000) {
        this.forceReconnect(this.currentToken || undefined);
      }
    }, 30000);
  }

  /** Arrête le monitoring heartbeat */
  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  /** Traite les messages SSE reçus */
  private handleMessage(event: { event?: string; data: string }): void {
    this.lastEventTime = Date.now();
    const eventType = event.event || 'message';

    switch (eventType) {
      case 'connected':
        this.isConnected = true;
        this.reconnectAttempts = 0;
        this.isReconnecting = false;
        this.startHeartbeat();
        this.emit('connected', {
          type: 'connected',
          data: event.data,
          timestamp: new Date().toISOString(),
        });
        break;

      case 'document-shared':
        try {
          const data: ShareNotificationData = JSON.parse(event.data);
          this.emit('document-shared', {
            type: 'document-shared',
            data,
            timestamp: new Date().toISOString(),
          });
        } catch {
          // Erreur de parsing ignorée
        }
        break;

      case 'heartbeat':
        this.emit('heartbeat', {
          type: 'heartbeat',
          data: event.data || 'ping',
          timestamp: new Date().toISOString(),
        });
        break;
    }
  }

  /** Programme une tentative de reconnexion avec backoff exponentiel */
  private scheduleReconnect(): void {
    if (this.isReconnecting || !this.currentToken) return;
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      this.emit('error', {
        type: 'error',
        data: 'Max reconnection attempts reached',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    this.isReconnecting = true;
    this.reconnectAttempts++;
    const delay = Math.min(this.reconnectDelay * this.reconnectAttempts, 30000);

    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
    }

    this.reconnectTimeout = setTimeout(async () => {
      this.isReconnecting = false;
      this.abortController = null;
      await this.connect(this.currentToken!);
    }, delay);
  }

  /** Met à jour le token d'authentification */
  setToken(token: string): void {
    this.currentToken = token;
  }

  /** Force une reconnexion au stream SSE */
  async forceReconnect(token?: string): Promise<void> {
    return this.connect(token, true);
  }

  /** Déconnecte du stream SSE */
  disconnect(): void {
    this.stopHeartbeat();
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    this.isReconnecting = false;
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
      this.isConnected = false;
    }
  }

  /** Ajoute un listener pour un type d'événement */
  on(eventType: SSEEventType, callback: SSEEventCallback): () => void {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }
    this.listeners.get(eventType)!.add(callback);
    return () => this.off(eventType, callback);
  }

  /** Supprime un listener */
  off(eventType: SSEEventType, callback: SSEEventCallback): void {
    this.listeners.get(eventType)?.delete(callback);
  }

  /** Émet un événement à tous les listeners */
  private emit(eventType: SSEEventType, event: SSENotificationEvent): void {
    this.listeners.get(eventType)?.forEach((callback) => {
      try {
        callback(event);
      } catch {
        // Erreur dans le callback ignorée
      }
    });
  }

  /** Vérifie si la connexion SSE est active */
  getIsConnected(): boolean {
    return this.isConnected;
  }

  /** Réinitialise le compteur de reconnexion */
  resetReconnectAttempts(): void {
    this.reconnectAttempts = 0;
  }
}

// Singleton instance
export const sseNotificationService = new SSENotificationService();
