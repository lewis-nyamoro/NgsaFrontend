'use client';

import { useQuery } from '@tanstack/react-query';
import { formatFileSize, StorageInfo } from '../types';

const QUERY_KEY = ['local', 'disk-storage-info'];

async function fetchLocalDiskInfo(): Promise<StorageInfo> {
  const res = await fetch('/api/storage/info');
  if (!res.ok) throw new Error('Lecture disque échouée');
  const data = await res.json();
  return {
    usedBytes: data.usedBytes ?? 0,
    totalBytes: data.diskTotalBytes ?? 0,
    usedFormatted: data.usedFormatted ?? '—',
    totalFormatted: data.totalFormatted ?? '—',
    usagePercent: data.usagePercent ?? 0,
    byType: data.byType ?? [],
  };
}

/**
 * Récupère les informations de stockage réelles du disque local du serveur
 * via la Route Handler Next.js /api/storage/info.
 * En cas d'erreur, retourne un fallback basé sur `fallbackUsedBytes`
 * (somme des tailles de fichiers documents).
 */
export function useStorageInfo(fallbackUsedBytes = 0) {
  const query = useQuery<StorageInfo>({
    queryKey: QUERY_KEY,
    queryFn: fetchLocalDiskInfo,
    staleTime: 60 * 1000, // 1 minute
    retry: 1,
    refetchOnWindowFocus: false,
  });

  if (query.data) {
    return { ...query, storageInfo: query.data };
  }

  const fallback: StorageInfo = {
    usedBytes: fallbackUsedBytes,
    totalBytes: 0,
    usedFormatted: formatFileSize(fallbackUsedBytes),
    totalFormatted: '—',
    usagePercent: 0,
  };

  return { ...query, storageInfo: fallback };
}
