# 📬 Module de Notifications

> Système de notifications temps réel avec SSE, Redux et API REST

## 📋 Table des matières

- [Architecture](#architecture)
- [Fichiers du module](#fichiers-du-module)
- [API Endpoints](#api-endpoints)
- [Types TypeScript](#types-typescript)
- [Utilisation](#utilisation)
- [Store Redux](#store-redux)
- [SSE (Server-Sent Events)](#sse-server-sent-events)

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                     │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌─────────────────┐      ┌─────────────────┐                       │
│  │ NotificationBadge│      │NotificationPanel│                       │
│  │   (Header UI)   │      │ (Liste + Scroll)│                       │
│  └────────┬────────┘      └────────┬────────┘                       │
│           │                        │                                 │
│           │    useSelector         │    useSelector + dispatch       │
│           ▼                        ▼                                 │
│  ┌─────────────────────────────────────────────────────────┐        │
│  │                  Redux Store                             │        │
│  │  ┌───────────────────────────────────────────────────┐  │        │
│  │  │              notificationsSlice                    │  │        │
│  │  │  - notifications[]  - pagination  - unreadCount   │  │        │
│  │  │  - isLoading        - isInitialized               │  │        │
│  │  └───────────────────────────────────────────────────┘  │        │
│  └─────────────────────────────────────────────────────────┘        │
│           ▲                        ▲                                 │
│           │ dispatch               │ dispatch                        │
│           │                        │                                 │
│  ┌────────┴────────┐      ┌────────┴────────┐                       │
│  │NotificationContext│    │notificationsService│                     │
│  │   (SSE + Toasts) │      │   (API REST)    │                       │
│  └────────┬────────┘      └────────┬────────┘                       │
│           │                        │                                 │
└───────────┼────────────────────────┼────────────────────────────────┘
            │ SSE                    │ HTTP
            ▼                        ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         BACKEND API                                  │
│  /api/notifications/subscribe (SSE)                                  │
│  /api/notifications/* (REST)                                         │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 📁 Fichiers du module

| Fichier | Description |
|---------|-------------|
| `types.ts` | Types TypeScript pour notifications, API, SSE |
| `SSEClient.ts` | Client SSE singleton avec reconnexion auto |
| `NotificationContext.tsx` | Context React + Provider pour SSE et toasts |
| `NotificationPanel.tsx` | Panneau de notifications avec infinite scroll |
| `NotificationBadge.tsx` | Badge avec compteur dans le header |
| `NotificationToast.tsx` | Composant toast style iOS 26 |
| `index.ts` | Exports centralisés du module |

---

## 🔌 API Endpoints

### SSE - Souscription temps réel
```
GET /api/notifications/subscribe?token={jwt}
```
Connexion SSE pour recevoir les notifications en temps réel.

### Liste des notifications
```
GET /api/notifications?page=0&size=20&channel=internal
```
| Param | Type | Description |
|-------|------|-------------|
| `page` | number | Numéro de page (0-indexed) |
| `size` | number | Taille de page |
| `channel` | string | Filtre: internal, email, whatsapp, sms, totem |
| `companyId` | string | Filtre par entreprise |

### Notifications non lues
```
GET /api/notifications/unread?page=0&size=20
```

### Compteur non lues (badge)
```
GET /api/notifications/unread/count
```
**Réponse:**
```json
{
  "success": true,
  "data": { "count": 5 }
}
```

### Marquer comme lue
```
PUT /api/notifications/{id}/read
```

### Marquer toutes comme lues
```
PUT /api/notifications/read-all
```
**Réponse:**
```json
{
  "success": true,
  "data": { "markedCount": 5 }
}
```

### Créer une notification
```
POST /api/notifications/create?channel=internal&title=...&message=...
```

### Supprimer une notification
```
DELETE /api/notifications/{id}
```

---

## 📝 Types TypeScript

### Notification
```typescript
interface Notification {
  id: string;
  companyId: string;
  userId: string;
  teamId: string | null;
  channel: 'internal' | 'email' | 'whatsapp' | 'sms' | 'totem';
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success' | 'alert';
  category: string;
  status?: 'PENDING' | 'SENT' | 'FAILED' | 'READ';
  read: boolean;
  sentDate: string;
  createdAt?: string;
  actionId: string | null;
  departmentId: string | null;
  departmentName: string | null;
  data?: Record<string, unknown>;
}
```

### Réponse API paginée
```typescript
interface NotificationListResponse {
  success: boolean;
  message: string;
  data: {
    notifications: Notification[];
    count: number;
    total: number;
    totalPages: number;
    page: number;
    size: number;
  };
}
```

---

## 🚀 Utilisation

### 1. Dans un composant (avec Context)
```tsx
import { useNotifications } from '@/lib/notifications';

function MyComponent() {
  const { 
    notifications, 
    unreadCount, 
    isConnected,
    markAsRead,
    markAllAsRead,
  } = useNotifications();
  
  return (
    <div>
      <span>Non lues: {unreadCount}</span>
      <button onClick={markAllAsRead}>Tout marquer comme lu</button>
    </div>
  );
}
```

### 2. Avec le service directement
```tsx
import { notificationsService } from '@/services/notificationsService';

// Récupérer les notifications
const response = await notificationsService.getList({
  page: 0,
  size: 20,
  channel: 'internal',
});

// Marquer comme lue
await notificationsService.markAsRead('notification-uuid');

// Marquer toutes comme lues
await notificationsService.markAllAsRead();

// Récupérer le compteur (léger)
const { data } = await notificationsService.getUnreadCount();
console.log(`${data.count} notifications non lues`);
```

### 3. Avec Redux directement
```tsx
import { useDispatch, useSelector } from 'react-redux';
import { 
  selectNotifications,
  selectUnreadCount,
  markAsRead,
} from '@/store/slices/notificationsSlice';

function MyComponent() {
  const dispatch = useDispatch();
  const notifications = useSelector(selectNotifications);
  const unreadCount = useSelector(selectUnreadCount);
  
  const handleMarkAsRead = (id: string) => {
    dispatch(markAsRead(id));
  };
}
```

---

## 🗄️ Store Redux

### État
```typescript
interface NotificationsState {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  isLoadingMore: boolean;
  pagination: {
    total: number;
    totalPages: number;
    currentPage: number;
    size: number;
    hasMore: boolean;
  };
  lastFetchedAt: number | null;
  isInitialized: boolean;
  error: string | null;
}
```

### Actions disponibles
| Action | Description |
|--------|-------------|
| `setNotifications` | Charge les notifications (reset ou append) |
| `addNotification` | Ajoute une notification SSE |
| `markAsRead` | Marque une notification comme lue |
| `markMultipleAsRead` | Marque plusieurs comme lues |
| `markAllAsRead` | Marque toutes comme lues |
| `removeNotification` | Supprime une notification |
| `clearNotifications` | Vide le cache |
| `setUnreadCount` | Met à jour le compteur |
| `setNotificationsLoading` | État de chargement |
| `setNotificationsError` | Enregistre une erreur |

### Sélecteurs
```typescript
selectNotifications        // Liste des notifications
selectUnreadCount          // Compteur non lues
selectNotificationsPagination  // Info pagination
selectNotificationsLoading     // État chargement
selectNotificationsInitialized // Store initialisé ?
selectNotificationById(id)     // Une notification par ID
selectUnreadNotifications      // Notifications non lues
```

---

## 📡 SSE (Server-Sent Events)

### Connexion automatique
Le `NotificationProvider` se connecte automatiquement au SSE quand l'utilisateur est authentifié.

### Événements SSE supportés
| Événement | Description |
|-----------|-------------|
| `connected` | Connexion établie |
| `document-shared` | Un document a été partagé |
| `heartbeat` | Signal de vie |
| `error` | Erreur de connexion |

### Configuration reconnexion
```typescript
{
  maxAttempts: 10,
  baseDelay: 3000,      // 3 secondes
  maxDelay: 48000,      // 48 secondes max
  backoffMultiplier: 2, // Backoff exponentiel
}
```

### Fonctionnalités
- ✅ Reconnexion automatique avec backoff exponentiel
- ✅ Fonctionne même quand l'onglet est en arrière-plan
- ✅ Queue des toasts quand l'onglet est caché
- ✅ Récupération des notifications manquées à la reconnexion

---

## 🎨 Design

Le module utilise un design **iOS 26 style** avec:
- Glassmorphism (fond semi-transparent + blur)
- Coins arrondis (border-radius: 20px)
- Animations fluides (cubic-bezier)
- Gradients modernes
- Ombres subtiles

---

## 📦 Installation

Le module est déjà intégré. Pour l'utiliser dans une nouvelle page:

```tsx
// Dans votre layout ou providers
import { NotificationProvider } from '@/lib/notifications';
import { Toaster } from 'react-hot-toast';

function Layout({ children }) {
  return (
    <NotificationProvider showToasts={true}>
      {children}
      <Toaster position="top-right" />
    </NotificationProvider>
  );
}
```

---

## 🔧 Configuration

Variables d'environnement:
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/NyamoroAI/api
```

---

*Documentation générée le 29 janvier 2026*
