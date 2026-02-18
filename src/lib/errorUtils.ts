import type { ApiError } from '@/core/api/client';

/**
 * Extrait un message d'erreur lisible depuis n'importe quelle erreur catchée.
 * Compatible avec ApiError (Axios intercepté), Error natif, ou string.
 */
export function extractErrorMessage(error: unknown, fallback = 'Une erreur est survenue'): string {
  if (!error) return fallback;

  // ApiError (format retourné par l'intercepteur Axios)
  const apiErr = error as ApiError;
  if (apiErr.message && typeof apiErr.message === 'string') {
    return apiErr.message;
  }

  // Error natif JS
  if (error instanceof Error) {
    return error.message || fallback;
  }

  // String brute
  if (typeof error === 'string') {
    return error || fallback;
  }

  return fallback;
}

/**
 * Retourne un message d'erreur adapté au contexte HTTP.
 * Utilise le code HTTP pour personnaliser le message si le message serveur est générique.
 */
export function extractUploadErrorMessage(error: unknown): string {
  const apiErr = error as ApiError;

  if (apiErr?.status === 413) {
    return 'Fichier trop volumineux. Réduisez la taille et réessayez.';
  }
  if (apiErr?.status === 415) {
    return 'Format de fichier non supporté par le serveur.';
  }
  if (apiErr?.status === 403) {
    return "Vous n'avez pas les droits pour effectuer cette action.";
  }
  if (apiErr?.status === 401) {
    return 'Session expirée. Veuillez vous reconnecter.';
  }
  if (apiErr?.status && apiErr.status >= 500) {
    return "Erreur serveur. L'équipe technique a été notifiée. Réessayez dans quelques instants.";
  }

  return extractErrorMessage(error, "Erreur lors de l'import. Veuillez réessayer.");
}
