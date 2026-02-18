/**
 * @fileoverview Types pour le système de notifications
 * 
 * Ce fichier définit l'ensemble des types TypeScript pour:
 * - Les notifications et leurs différents états
 * - Les réponses de l'API REST
 * - Les événements SSE temps réel
 * - Les paramètres de requêtes
 * 
 * @module notifications/types
 * @version 2.0.0
 * @author Nyamoro Team
 */

// =============================================================================
// ENUMS ET TYPES DE BASE
// =============================================================================

/**
 * États possibles de la connexion SSE
 * 
 * @example
 * const state: ConnectionState = 'connected';
 */
export type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'error';

/**
 * Types d'événements SSE supportés par le serveur
 * - connected: Connexion établie avec succès
 * - document-shared: Un document a été partagé
 * - heartbeat: Signal de vie pour maintenir la connexion
 * - error: Une erreur s'est produite
 */
export type SSEEventType = 'connected' | 'document-shared' | 'heartbeat' | 'error' | 'document-upload' | 'document-updated';

/**
 * Canaux de distribution des notifications
 * - internal: Notifications in-app (panneau de notifications)
 * - email: Notifications par email
 * - whatsapp: Notifications via WhatsApp Business API
 * - sms: Notifications par SMS
 * - totem: Notifications sur écrans/totems
 */
export type NotificationChannel = 'internal' | 'email' | 'whatsapp' | 'sms' | 'totem';

/**
 * Types visuels de notification
 * Détermine l'apparence (couleur, icône) dans l'interface
 */
export type NotificationType = 'info' | 'warning' | 'error' | 'success' | 'alert';

/**
 * Catégories fonctionnelles de notification
 * Permet le filtrage et le regroupement
 */
export type NotificationCategory = 
  | 'system'      // Notifications système (maintenance, mises à jour)
  | 'billing'     // Facturation et paiements
  | 'security'    // Alertes de sécurité
  | 'social'      // Interactions sociales (mentions, commentaires)
  | 'document'    // Actions sur les documents
  | 'document_share' // Partage de documents spécifiquement
  | 'task'        // Tâches et actions
  | 'reminder';   // Rappels

/**
 * Statuts possibles d'une notification
 * - PENDING: En attente d'envoi
 * - SENT: Envoyée avec succès
 * - FAILED: Échec de l'envoi
 * - READ: Lue par l'utilisateur
 */
export type NotificationStatus = 'PENDING' | 'SENT' | 'FAILED' | 'READ';

// =============================================================================
// INTERFACES DE DONNÉES
// =============================================================================

/**
 * Données spécifiques au partage de document
 * Attachées aux notifications de type 'document_share'
 */
export interface DocumentShareData {
  /** Type d'événement (document-shared) */  
  type: string;
  /** ID unique du document partagé */
  documentId: string;
  /** Nom du document pour affichage */
  documentName: string;
  /** Nom de l'utilisateur qui partage */
  sharedBy: string;
  /** ID de l'utilisateur qui partage */
  sharedById: string;
  /** Nom de l'équipe destinataire */
  sharedToTeam: string;
  /** ID de l'équipe destinataire */
  sharedToTeamId: string;
  /** Niveau de permission accordé */
  permissionLevel: 'READ' | 'WRITE' | 'ADMIN';
  /** Timestamp de l'action */
  timestamp: string;
  /** Message optionnel accompagnant le partage */
  message?: string;
}

/**
 * Interface principale d'une notification
 * Représente une notification stockée en base de données
 * 
 * @example
 * const notification: Notification = {
 *   id: 'uuid-123',
 *   title: 'Document partagé',
 *   message: 'Le document X a été partagé avec votre équipe',
 *   type: 'info',
 *   category: 'document_share',
 *   channel: 'internal',
 *   status: 'SENT',
 *   read: false,
 *   // ...
 * };
 */
export interface Notification {
  /** Identifiant unique (UUID) */
  id: string;
  /** ID de l'entreprise propriétaire */
  companyId: string;
  /** ID de l'utilisateur destinataire */
  userId: string;
  /** ID de l'équipe destinataire (si notification d'équipe) */
  teamId: string | null;
  /** Canal de distribution */
  channel: NotificationChannel;
  /** Titre court et descriptif */
  title: string;
  /** Message détaillé de la notification */
  message: string;
  /** Type visuel (info, warning, error, success) */
  type: NotificationType;
  /** Catégorie fonctionnelle */
  category: NotificationCategory | string;
  /** Statut actuel de la notification */
  status?: NotificationStatus;
  /** Indicateur de lecture */
  read: boolean;
  /** Date d'envoi */
  sentDate: string;
  /** Date de création */
  createdAt?: string;
  /** ID d'action associée (pour navigation) */
  actionId: string | null;
  /** ID du département concerné */
  departmentId: string | null;
  /** Nom du département pour affichage */
  departmentName: string | null;
  /** Données additionnelles (ex: DocumentShareData) */
  data?: DocumentShareData | Record<string, unknown>;

  documentSize?: number;
  
  isSeen?: boolean;
  
}

// =============================================================================
// INTERFACES DE REQUÊTES (PARAMS)
// =============================================================================

/**
 * Paramètres pour lister les notifications
 * Supporte la pagination et le filtrage
 * 
 * @example
 * const params: NotificationListParams = {
 *   page: 0,
 *   size: 20,
 *   channel: 'internal',
 * };
 */
export interface NotificationListParams {
  /** Numéro de page (0-indexed) */
  page?: number;
  /** Nombre d'éléments par page (défaut: 20) */
  size?: number;
  /** Filtrer par canal de distribution */
  channel?: NotificationChannel;
  /** Filtrer par ID d'entreprise */
  companyId?: string;
  /** Filtrer uniquement les non lues */
  unreadOnly?: boolean;
}

/**
 * Paramètres pour créer une notification
 * Utilisé par l'endpoint POST /notifications/create
 */
export interface CreateNotificationParams {
  /** Canal de distribution */
  channel: NotificationChannel;
  /** Titre de la notification */
  title: string;
  /** Message de la notification */
  message: string;
  /** Type visuel */
  type: NotificationType;
  /** Catégorie fonctionnelle */
  category: NotificationCategory;
  /** ID utilisateur cible (optionnel) */
  userId?: string;
  /** ID entreprise (optionnel) */
  companyId?: string;
  /** ID équipe (optionnel) */
  teamId?: string;
  /** Données additionnelles */
  data?: Record<string, unknown>;
  documentSize?: number;
  isSeen?: boolean
}



// =============================================================================
// INTERFACES DE RÉPONSES API
// =============================================================================

/**
 * Structure de base pour toutes les réponses API
 * Pattern standardisé pour la cohérence
 */
export interface ApiResponse<T = unknown> {
  /** Indicateur de succès */
  success: boolean;
  /** Message descriptif (succès ou erreur) */
  message: string;
  /** Données de la réponse */
  data?: T;
}

/**
 * Données paginées de la liste des notifications
 */
export interface NotificationListData {
  /** Liste des notifications */
  notifications: Notification[];
  /** Nombre d'éléments dans cette page */
  count: number;
  /** Nombre total de notifications */
  total: number;
  /** Nombre total de pages */
  totalPages: number;
  /** Page actuelle (0-indexed) */
  page: number;
  /** Taille de page demandée */
  size: number;
}

/**
 * Réponse de l'endpoint GET /notifications
 * Contient la liste paginée des notifications
 */
export interface NotificationListResponse extends ApiResponse<NotificationListData> {
  data: NotificationListData;
}

/**
 * Réponse de l'endpoint GET /notifications/unread
 * Similaire à NotificationListResponse pour les non lues
 */
export interface UnreadNotificationsResponse extends ApiResponse<NotificationListData> {
  data: NotificationListData;
}

/**
 * Données du compteur de non lues
 */
export interface UnreadCountData {
  /** Nombre de notifications non lues */
  count: number;
}

/**
 * Réponse de l'endpoint GET /notifications/unread/count
 * Retourne uniquement le compteur (léger)
 */
export interface UnreadCountResponse extends ApiResponse<UnreadCountData> {
  data: UnreadCountData;
}

/**
 * Données de l'action "marquer toutes comme lues"
 */
export interface MarkAllReadData {
  /** Nombre de notifications marquées */
  markedCount: number;
}

/**
 * Réponse de l'endpoint PUT /notifications/read-all
 */
export interface MarkAllReadResponse extends ApiResponse<MarkAllReadData> {
  data: MarkAllReadData;
}

/**
 * Réponse de l'endpoint PUT /notifications/:id/read
 */
export interface MarkReadResponse extends ApiResponse<void> {}

/**
 * Réponse de l'endpoint GET /notifications/:id
 */
export interface NotificationDetailResponse extends ApiResponse<Notification> {
  data: Notification;
}

/**
 * Réponse de l'endpoint POST /notifications/create
 */
export interface CreateNotificationResponse extends ApiResponse<Notification> {
  data: Notification;
}

/**
 * Réponse de l'endpoint DELETE /notifications/:id
 */
export interface DeleteNotificationResponse extends ApiResponse<void> {}

// =============================================================================
// INTERFACES SSE
// =============================================================================

/**
 * Configuration de la stratégie de reconnexion SSE
 * Utilise un backoff exponentiel avec limites
 */
export interface ReconnectionConfig {
  /** Nombre maximum de tentatives avant abandon */
  maxAttempts: number;
  /** Délai initial entre les tentatives (ms) */
  baseDelay: number;
  /** Délai maximum entre les tentatives (ms) */
  maxDelay: number;
  /** Multiplicateur pour le backoff exponentiel */
  backoffMultiplier: number;
}

/**
 * Structure générique d'un événement SSE
 * 
 * @template T - Type des données de l'événement
 * @example
 * const event: SSEEvent<DocumentShareData> = {
 *   type: 'document-shared',
 *   data: { documentId: '123', ... },
 *   timestamp: '2026-01-29T12:00:00Z',
 * };
 */
export interface SSEEvent<T = unknown> {
  /** Type d'événement */
  type: SSEEventType;
  /** Données associées à l'événement */
  data: T;
  /** Timestamp de l'événement */
  timestamp: string;
}

/**
 * Callback pour les événements SSE
 * Fonction appelée lors de la réception d'un événement
 * 
 * @template T - Type des données attendues
 */
export type SSEEventCallback<T = unknown> = (event: SSEEvent<T>) => void;

// =============================================================================
// TYPES UTILITAIRES
// =============================================================================

/**
 * Extrait le type de données d'une réponse API
 * Utile pour typer les résultats de manière concise
 * 
 * @example
 * type ListData = ExtractApiData<NotificationListResponse>;
 * // Résultat: NotificationListData
 */
export type ExtractApiData<T> = T extends ApiResponse<infer U> ? U : never;

/**
 * Notification partielle pour les mises à jour
 * Permet de ne modifier que certains champs
 */
export type PartialNotification = Partial<Omit<Notification, 'id'>> & { id: string };
