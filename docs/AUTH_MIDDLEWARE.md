# Middleware d'Authentification

## Vue d'ensemble

Le système d'authentification a été amélioré avec un middleware qui vérifie automatiquement toutes les requêtes API pour s'assurer que l'utilisateur est authentifié. Si le token est expiré ou invalide, l'utilisateur est automatiquement déconnecté.

## Fonctionnalités

### 1. Vérification automatique avant chaque requête

Avant chaque appel API, le middleware :
- Vérifie si l'endpoint est public (login, register, etc.)
- Pour les endpoints protégés, valide le token JWT
- Vérifie si le token n'est pas expiré (avec 1 minute de marge)
- Déconnecte automatiquement l'utilisateur si le token est invalide

### 2. Validation du token JWT

```typescript
const isTokenExpired = (token: string): boolean => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const expirationTime = payload.exp * 1000;
    const currentTime = Date.now();
    const bufferTime = 60000; // 1 minute de marge
    return currentTime >= (expirationTime - bufferTime);
  } catch {
    return true;
  }
};
```

### 3. Déconnexion automatique

Lorsqu'une session expire ou devient invalide :
- Nettoyage de tous les tokens et données utilisateur du localStorage
- Dispatch d'un événement personnalisé `auth:logout`
- Redirection vers `/login?session=expired`
- Synchronisation avec Redux via le hook `useAuthListener`

## Utilisation

### Dans votre layout principal ou composant racine

```tsx
import { useAuthListener } from '@/hooks';

export default function RootLayout({ children }) {
  // Écoute les événements de déconnexion automatique
  useAuthListener();
  
  return (
    <div>
      {children}
    </div>
  );
}
```

### Endpoints publics (exemptés de vérification)

Les endpoints suivants sont automatiquement exemptés de la vérification d'authentification :
- `/auth/login`
- `/auth/register`
- `/auth/forgot-password`
- `/auth/reset-password`

## Architecture

### Fichiers modifiés

1. **`src/core/api/client.ts`** - Client API principal
   - Ajout de `isTokenExpired()` pour valider l'expiration
   - Ajout de `validateAuthentication()` pour vérifier l'authentification
   - Amélioration de `clearAuthAndRedirect()` avec événement personnalisé
   - Mise à jour de l'intercepteur de requêtes

2. **`src/services/api.ts`** - Client API secondaire
   - Même logique de validation pour cohérence
   - Gestion des erreurs 403 (forbidden)

3. **`src/hooks/useAuthListener.ts`** - Nouveau hook
   - Écoute l'événement `auth:logout`
   - Synchronise avec Redux
   - Nettoie l'état de l'application

## Flux d'authentification

```
Requête API
    ↓
Vérification endpoint public ?
    ↓ Non
Validation du token
    ↓
Token valide ?
    ↓ Non
Déconnexion automatique
    ↓
- Nettoyage localStorage
- Dispatch événement 'auth:logout'
- Mise à jour Redux
- Redirection /login
```

## Gestion des erreurs

### 401 Unauthorized
- Tentative de refresh du token
- Si échec : déconnexion automatique

### 403 Forbidden
- Log de l'erreur
- L'utilisateur reste connecté mais n'a pas accès à la ressource

### Erreurs réseau
- Message d'erreur approprié
- Pas de déconnexion automatique

## Avantages

1. **Sécurité renforcée** : Aucune requête non authentifiée ne peut passer
2. **Expérience utilisateur** : Déconnexion automatique et redirection fluide
3. **Cohérence** : Même logique sur tous les clients API
4. **Maintenabilité** : Code centralisé et réutilisable
5. **Debugging** : Logs clairs et événements traçables

## Notes importantes

- Le buffer de 1 minute avant expiration permet d'éviter les déconnexions pendant une requête
- Les événements personnalisés permettent une communication entre les différentes parties de l'application
- Le système est compatible SSR (vérifications côté client uniquement)
