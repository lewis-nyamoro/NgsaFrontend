import { API_CONFIG } from '@/core/constants';
import { API_ENDPOINTS } from '@/core/api';

const streams = new Map<string, EventSource>();

const normalizeBatchId = (batchId: string) => {
  const normalized = String(batchId ?? '').trim().replace(/^\/+|\/+$/g, '');
  if (!normalized) {
    throw new Error('batchId manquant: impossible d’ouvrir le stream SSE du batch');
  }
  return encodeURIComponent(normalized);
};

export type BatchStreamMessage = Record<string, any>;

export interface SubscribeOptions {
  onBatch: (payload: BatchStreamMessage) => void;
  onError?: (error: any) => void;
}

export const batchTrackingManager = {
  subscribe(batchId: string, options: SubscribeOptions) {
    const safeBatchId = normalizeBatchId(batchId);
    const existing = streams.get(batchId);
    if (existing) {
      existing.close();
      streams.delete(batchId);
    }

    const url = `${API_CONFIG.baseUrl}${API_ENDPOINTS.uploads.batchStream(safeBatchId)}`;
    const es = new EventSource(url);

    es.onopen = () => {
      // Connection established (backend may not send immediate events)
      // Connection state is handled in the hook, but we expose the signal via onBatch events.
    };

    const onBatch = (event: MessageEvent) => {
      try {
        const payload = JSON.parse(event.data);
        options.onBatch(payload);
      } catch (e) {
        options.onError?.(e);
      }
    };

    const onError = (e: any) => {
      options.onError?.(e);
    };

    es.addEventListener('batch', onBatch as any);
    es.onerror = onError;

    streams.set(batchId, es);

    return {
      close: () => {
        es.removeEventListener('batch', onBatch as any);
        es.close();
        streams.delete(batchId);
      },
    };
  },

  close(batchId: string) {
    const es = streams.get(batchId);
    if (es) {
      es.close();
      streams.delete(batchId);
    }
  },

  closeAll() {
    streams.forEach((es) => es.close());
    streams.clear();
  },
};
