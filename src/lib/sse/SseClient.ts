/**
 * Client SSE Singleton pour les notifications en temps réel
 * Utilise EventSource natif avec token en query parameter
 * GET /api/notifications/subscribe?token=xxx
 */

import { 
  ConnectionState, 
  ReconnectionConfig, 
  DocumentSharedEvent,
  ConnectedEvent,
  HeartbeatEvent,
  ErrorEvent as SSEErrorEvent
} from './types';

class SseClient {
  private static instance: SseClient | null = null;
  private eventSource: EventSource | null = null;
  private connectionState: ConnectionState = 'disconnected';
  private reconnectAttempts = 0;
  private reconnectTimeout: NodeJS.Timeout | null = null;
  private heartbeatTimeout: NodeJS.Timeout | null = null;
  private lastHeartbeat: number = Date.now();
  private listeners: Map<string, Set<Function>> = new Map();
  private currentToken: string | null = null;
  private shouldReconnect = true;
  private connectionId = 0; // ID unique pour chaque tentative de connexion
  
  // Exponential backoff: 3s, 6s, 12s, 24s, 48s max
  private readonly config: ReconnectionConfig = {
    maxAttempts: 10,
    baseDelay: 3000,
    maxDelay: 48000,
    backoffMultiplier: 2
  };

  private readonly API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/NyamoroAI/api';
  private readonly HEARTBEAT_TIMEOUT = 45000;

  private constructor() {
    if (typeof window === 'undefined') {
      throw new Error('SseClient can only be instantiated in browser environment');
    }
    
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    window.addEventListener('online', this.handleOnline);
    window.addEventListener('offline', this.handleOffline);
  }

  public static getInstance(): SseClient {
    if (!SseClient.instance) {
      SseClient.instance = new SseClient();
    }
    return SseClient.instance;
  }

  public setToken(token: string): void {
    this.currentToken = token;
  }

  public connect(token?: string): void {
    if (token) {
      this.currentToken = token;
    }

    if (!this.currentToken) {
      return;
    }

    // Ne pas créer de nouvelle connexion si déjà en cours ou connecté
    if (this.connectionState === 'connecting' || this.connectionState === 'connected') {
      return;
    }

    // Ne pas créer de nouvelle connexion si une reconnexion est déjà planifiée
    if (this.connectionState === 'error' && this.reconnectTimeout) {
      return;
    }

    // Annuler toute reconnexion en attente
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    this.cleanup();
    this.shouldReconnect = true;
    this.connectionState = 'connecting';
    this.connectionId++; // Nouvel ID pour cette connexion
    const currentConnectionId = this.connectionId;
    
    this.emit('connectionStateChange', this.connectionState);

    const url = `${this.API_BASE_URL}/notifications/subscribe?token=${encodeURIComponent(this.currentToken)}`;

    try {
      this.eventSource = new EventSource(url);

      this.eventSource.onopen = () => {
        if (currentConnectionId !== this.connectionId) return;
        this.connectionState = 'connected';
        this.reconnectAttempts = 0;
        this.emit('connectionStateChange', this.connectionState);
        this.startHeartbeatMonitor();
      };

      this.eventSource.onerror = (event) => {
        if (currentConnectionId !== this.connectionId) return;
        console.error('[SseClient] Connection error:', {
          readyState: this.eventSource?.readyState,
          url: url.substring(0, 60) + '...',
        });
        this.handleConnectionError();
      };

      this.eventSource.addEventListener('connected', ((event: MessageEvent) => {
        try {
          const data: ConnectedEvent = JSON.parse(event.data);
          this.emit('connected', data);
        } catch { /* ignore */ }
      }) as EventListener);

      this.eventSource.addEventListener('heartbeat', ((event: MessageEvent) => {
        try {
          const data: HeartbeatEvent = JSON.parse(event.data);
          this.lastHeartbeat = Date.now();
          this.emit('heartbeat', data);
        } catch { /* ignore */ }
      }) as EventListener);

      this.eventSource.addEventListener('document-shared', ((event: MessageEvent) => {
        try {
          const data: DocumentSharedEvent = JSON.parse(event.data);
          this.emit('document-shared', data);
        } catch { /* ignore */ }
      }) as EventListener);

      this.eventSource.addEventListener('error', ((event: MessageEvent) => {
        if (event.data) {
          try {
            const data: SSEErrorEvent = JSON.parse(event.data);
            this.emit('error', data);
            if (data.error === 'Unauthorized') {
              this.stopReconnection();
              this.disconnect();
            }
          } catch { /* ignore */ }
        }
      }) as EventListener);

    } catch {
      this.handleConnectionError();
    }
  }

  private handleConnectionError(): void {
    // Ne pas traiter si déjà en erreur ou déconnecté
    if (this.connectionState === 'error' || this.connectionState === 'disconnected') {
      return;
    }
    
    this.connectionState = 'error';
    this.emit('connectionStateChange', this.connectionState);
    
    if (this.reconnectTimeout) {
      return;
    }
    
    if (this.shouldReconnect && this.reconnectAttempts < this.config.maxAttempts) {
      this.scheduleReconnect();
    } else if (this.reconnectAttempts >= this.config.maxAttempts) {
      this.disconnect();
    }
  }

  public disconnect(): void {
    this.shouldReconnect = false;
    this.cleanup();
    this.connectionState = 'disconnected';
    this.emit('connectionStateChange', this.connectionState);
    this.emit('disconnected');
  }

  public isConnected(): boolean {
    return this.connectionState === 'connected' && 
           this.eventSource?.readyState === EventSource.OPEN;
  }

  public getConnectionState(): ConnectionState {
    return this.connectionState;
  }

  public on(event: string, callback: Function): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);

    return () => {
      this.listeners.get(event)?.delete(callback);
    };
  }

  public off(event: string, callback: Function): void {
    this.listeners.get(event)?.delete(callback);
  }

  private emit(event: string, data?: any): void {
    this.listeners.get(event)?.forEach(callback => {
      try {
        callback(data);
      } catch { /* ignore */ }
    });
  }

  private stopReconnection(): void {
    this.shouldReconnect = false;
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    this.reconnectAttempts = this.config.maxAttempts;
  }

  private scheduleReconnect(): void {
    if (!this.shouldReconnect || this.reconnectTimeout) return;

    const delay = Math.min(
      this.config.baseDelay * Math.pow(this.config.backoffMultiplier, this.reconnectAttempts),
      this.config.maxDelay
    );

    this.reconnectAttempts++;

    this.reconnectTimeout = setTimeout(() => {
      this.reconnectTimeout = null;
      if (this.shouldReconnect && this.connectionState !== 'connected') {
        this.connect(this.currentToken || undefined);
      }
    }, delay);
  }

  private startHeartbeatMonitor(): void {
    this.stopHeartbeatMonitor();
    this.lastHeartbeat = Date.now();
    
    this.heartbeatTimeout = setInterval(() => {
      const timeSinceLastHeartbeat = Date.now() - this.lastHeartbeat;
      
      if (timeSinceLastHeartbeat > this.HEARTBEAT_TIMEOUT) {
        this.cleanup();
        this.scheduleReconnect();
      }
    }, 10000);
  }

  private stopHeartbeatMonitor(): void {
    if (this.heartbeatTimeout) {
      clearInterval(this.heartbeatTimeout);
      this.heartbeatTimeout = null;
    }
  }

  private cleanup(): void {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }

    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    this.stopHeartbeatMonitor();
  }

  private handleVisibilityChange = (): void => {
    if (!document.hidden && this.connectionState === 'disconnected' && this.currentToken && this.shouldReconnect) {
      this.reconnectAttempts = 0;
      this.connect(this.currentToken);
    }
  };

  private handleOnline = (): void => {
    if ((this.connectionState === 'disconnected' || this.connectionState === 'error') && this.currentToken) {
      this.reconnectAttempts = 0;
      this.shouldReconnect = true;
      this.connect(this.currentToken);
    }
  };

  private handleOffline = (): void => {
    this.cleanup();
    this.connectionState = 'disconnected';
    this.emit('connectionStateChange', this.connectionState);
  };

  public static destroy(): void {
    if (SseClient.instance) {
      SseClient.instance.disconnect();
      document.removeEventListener('visibilitychange', SseClient.instance.handleVisibilityChange);
      window.removeEventListener('online', SseClient.instance.handleOnline);
      window.removeEventListener('offline', SseClient.instance.handleOffline);
      SseClient.instance = null;
    }
  }
}

export const sseClient = typeof window !== 'undefined' ? SseClient.getInstance() : null;

export default SseClient;
