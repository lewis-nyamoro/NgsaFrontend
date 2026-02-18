/**
 * @fileoverview Client SSE singleton pour les notifications temps réel
 * 
 * Utilise @microsoft/fetch-event-source pour un contrôle avancé:
 * - Reconnexion automatique avec backoff exponentiel
 * - Support des onglets cachés (openWhenHidden)
 * - Monitoring heartbeat pour détecter les connexions mortes
 * - Gestion propre du cycle de vie
 */

import { fetchEventSource, EventStreamContentType } from '@microsoft/fetch-event-source';
import { 
  ConnectionState, 
  SSEEventType, 
  DocumentShareData,
  ReconnectionConfig,
  SSEEvent,
  SSEEventCallback 
} from './types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/NyamoroAI/api';
const HEARTBEAT_TIMEOUT = 45000;
const HEARTBEAT_CHECK_INTERVAL = 15000;

class FatalError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FatalError';
  }
}

class SSEClient {
  private static instance: SSEClient | null = null;
  
  private abortController: AbortController | null = null;
  private connectionState: ConnectionState = 'disconnected';
  private currentToken: string | null = null;
  private listeners: Map<string, Set<SSEEventCallback>> = new Map();
  
  private reconnectAttempts = 0;
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
  private heartbeatInterval: ReturnType<typeof setInterval> | null = null;
  private lastEventTime = 0;
  private shouldReconnect = true;

  private readonly config: ReconnectionConfig = {
    maxAttempts: 10,
    baseDelay: 3000,
    maxDelay: 48000,
    backoffMultiplier: 2,
  };

  private constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', this.handleOnline);
      window.addEventListener('offline', this.handleOffline);
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
    }
  }

  static getInstance(): SSEClient {
    if (!SSEClient.instance) {
      SSEClient.instance = new SSEClient();
    }
    return SSEClient.instance;
  }

  /**
   * Connecte au stream SSE
   * @param token - JWT token (optionnel si déjà défini)
   */
  async connect(token?: string): Promise<void> {
    if (token) {
      this.currentToken = token;
    }

    if (!this.currentToken) {
      return;
    }

    // Éviter les connexions multiples
    if (this.connectionState === 'connecting' || this.connectionState === 'connected') {
      return;
    }

    // Éviter de reconnecter si une reconnexion est déjà programmée
    if (this.connectionState === 'error' && this.reconnectTimeout) {
      return;
    }

    this.cleanup();
    this.shouldReconnect = true;
    this.setConnectionState('connecting');

    const url = `${API_BASE_URL}/notifications/subscribe?token=${encodeURIComponent(this.currentToken)}`;

    try {
      await fetchEventSource(url, {
        method: 'GET',
        headers: { 'Accept': 'text/event-stream' },
        signal: this.abortController?.signal,
        openWhenHidden: true,

        onopen: async (response) => {
          if (response.ok && response.headers.get('content-type')?.includes(EventStreamContentType)) {
            return;
          }
          if (response.status === 401 || response.status === 403) {
            throw new FatalError('Unauthorized');
          }
          throw new Error(`Connection failed: ${response.status}`);
        },

        onmessage: (event) => {
          this.handleMessage(event);
        },

        onclose: () => {
          if (this.shouldReconnect) {
            this.setConnectionState('disconnected');
            this.scheduleReconnect();
          }
        },

        onerror: (err) => {
          if (err instanceof FatalError) {
            this.shouldReconnect = false;
            this.setConnectionState('error');
            this.emit('error', { error: 'Unauthorized', fatal: true });
            throw err;
          }
          this.setConnectionState('error');
        },
      });
    } catch (err) {
      if (err instanceof FatalError) {
        this.disconnect();
      }
    }
  }

  /**
   * Traite les messages SSE reçus
   */
  private handleMessage(event: { event?: string; data: string }): void {
    this.lastEventTime = Date.now();
    const eventType = (event.event || 'message') as SSEEventType;

    switch (eventType) {
      case 'connected':
        this.setConnectionState('connected');
        this.reconnectAttempts = 0;
        this.startHeartbeatMonitor();
        this.emit('connected', { message: 'Connected to SSE' });
        break;

      case 'document-shared':
        try {
          const data: DocumentShareData = JSON.parse(event.data);
          this.emit('document-shared', data);
        } catch { /* ignore parsing errors */ }
        break;

      case 'document-upload':
        try {
          const data: DocumentShareData = JSON.parse(event.data);
          this.emit('document-upload', data);
        } catch { /* ignore parsing errors */ }
        break;    
      
      case 'document-updated':
        try {
          const data: DocumentShareData = JSON.parse(event.data);
          this.emit('document-updated', data);
        } catch { /* ignore parsing errors */ }
        break;    
         

      case 'heartbeat':
        this.emit('heartbeat', { timestamp: new Date().toISOString() });
        break;

      case 'error':
        try {
          const errorData = JSON.parse(event.data);
          if (errorData.error === 'Unauthorized') {
            this.shouldReconnect = false;
            this.disconnect();
          }
          this.emit('error', errorData);
        } catch { /* ignore */ }
        break;

      default:
        break;
    }
  }

  /**
   * Démarre le monitoring heartbeat
   */
  private startHeartbeatMonitor(): void {
    this.stopHeartbeatMonitor();
    this.lastEventTime = Date.now();

    this.heartbeatInterval = setInterval(() => {
      if (Date.now() - this.lastEventTime > HEARTBEAT_TIMEOUT) {
        this.forceReconnect();
      }
    }, HEARTBEAT_CHECK_INTERVAL);
  }

  private stopHeartbeatMonitor(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  /**
   * Programme une reconnexion avec backoff exponentiel
   */
  private scheduleReconnect(): void {
    if (!this.shouldReconnect || this.reconnectTimeout) {
      return;
    }

    if (this.reconnectAttempts >= this.config.maxAttempts) {
      this.emit('error', { error: 'Max reconnection attempts reached', fatal: true });
      return;
    }

    const delay = Math.min(
      this.config.baseDelay * Math.pow(this.config.backoffMultiplier, this.reconnectAttempts),
      this.config.maxDelay
    );

    this.reconnectAttempts++;

    this.reconnectTimeout = setTimeout(() => {
      this.reconnectTimeout = null;
      if (this.shouldReconnect) {
        this.connect();
      }
    }, delay);
  }

  /**
   * Force une reconnexion immédiate
   */
  async forceReconnect(): Promise<void> {
    this.cleanup();
    this.reconnectAttempts = 0;
    await this.connect();
  }

  /**
   * Déconnecte du stream SSE
   */
  disconnect(): void {
    this.shouldReconnect = false;
    this.cleanup();
    this.setConnectionState('disconnected');
    this.emit('disconnected', {});
  }

  /**
   * Nettoie les ressources
   */
  private cleanup(): void {
    this.stopHeartbeatMonitor();

    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    if (this.abortController) {
      this.abortController.abort();
    }
    this.abortController = new AbortController();
  }

  private setConnectionState(state: ConnectionState): void {
    if (this.connectionState !== state) {
      this.connectionState = state;
      this.emit('connectionStateChange', { state });
    }
  }

  /** Définit le token d'authentification */
  setToken(token: string): void {
    this.currentToken = token;
  }

  /** Retourne l'état de connexion actuel */
  getConnectionState(): ConnectionState {
    return this.connectionState;
  }

  /** Vérifie si connecté */
  isConnected(): boolean {
    return this.connectionState === 'connected';
  }

  /**
   * Ajoute un listener pour un événement
   */
  on<T = unknown>(event: string, callback: SSEEventCallback<T>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback as SSEEventCallback);
    return () => this.off(event, callback);
  }

  /**
   * Supprime un listener
   */
  off<T = unknown>(event: string, callback: SSEEventCallback<T>): void {
    this.listeners.get(event)?.delete(callback as SSEEventCallback);
  }

  /**
   * Émet un événement à tous les listeners
   */
  private emit<T = unknown>(event: string, data: T): void {
    const sseEvent: SSEEvent<T> = {
      type: event as SSEEventType,
      data,
      timestamp: new Date().toISOString(),
    };

    this.listeners.get(event)?.forEach((callback) => {
      try {
        callback(sseEvent);
      } catch { /* ignore callback errors */ }
    });
  }

  private handleOnline = (): void => {
    if (this.connectionState !== 'connected' && this.currentToken) {
      this.shouldReconnect = true;
      this.reconnectAttempts = 0;
      this.connect();
    }
  };

  private handleOffline = (): void => {
    this.cleanup();
    this.setConnectionState('disconnected');
  };

  private handleVisibilityChange = (): void => {
    if (!document.hidden && this.connectionState === 'disconnected' && this.currentToken) {
      this.shouldReconnect = true;
      this.reconnectAttempts = 0;
      this.connect();
    }
  };

  /**
   * Détruit l'instance singleton
   */
  static destroy(): void {
    if (SSEClient.instance) {
      SSEClient.instance.disconnect();
      if (typeof window !== 'undefined') {
        window.removeEventListener('online', SSEClient.instance.handleOnline);
        window.removeEventListener('offline', SSEClient.instance.handleOffline);
        document.removeEventListener('visibilitychange', SSEClient.instance.handleVisibilityChange);
      }
      SSEClient.instance = null;
    }
  }
}

export const sseClient = typeof window !== 'undefined' ? SSEClient.getInstance() : null;
export default SSEClient;
