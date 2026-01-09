# NGSA Frontend - Plateforme SAAS de Gestion Autonome d'Entreprise

## Description

NGSA est une plateforme SAAS complète de gestion autonome d'entreprise avec intégration IA, développée avec Next.js 16, Redux Toolkit, Material-UI et React Query.

## Technologies Utilisées

- **Framework**: Next.js 16 (App Router)
- **UI Library**: Material-UI (MUI) v7
- **State Management**: Redux Toolkit
- **Data Fetching**: React Query (TanStack Query)
- **HTTP Client**: Axios
- **Styling**: Tailwind CSS + Material-UI
- **Form Management**: React Hook Form + Zod
- **Notifications**: Notistack
- **File Upload**: React Dropzone
- **TypeScript**: Pour le typage statique

## Structure du Projet

```
ngia_front/
├── src/
│   ├── app/                      # Pages Next.js (App Router)
│   │   ├── (protected)/          # Routes protégées
│   │   │   ├── dashboard/        # Dashboard principal
│   │   │   └── layout.tsx        # Layout avec authentification
│   │   ├── login/                # Page de connexion
│   │   ├── ged/                  # Gestion Électronique de Documents
│   │   ├── tasks/                # Gestion de Tâches
│   │   └── layout.tsx            # Layout racine
│   ├── components/               # Composants réutilisables
│   │   └── layout/               # Composants de layout
│   │       ├── Header.tsx        # En-tête avec notifications
│   │       ├── Sidebar.tsx       # Barre latérale de navigation
│   │       ├── Footer.tsx        # Pied de page
│   │       └── MainLayout.tsx    # Layout principal
│   ├── hooks/                    # Hooks personnalisés
│   │   ├── useAuth.ts            # Authentification
│   │   ├── useTasks.ts           # Gestion des tâches
│   │   ├── useDocuments.ts       # Gestion des documents
│   │   └── useDashboard.ts       # Données du dashboard
│   ├── services/                 # Services API
│   │   ├── api.ts                # Configuration Axios + intercepteurs
│   │   ├── authService.ts        # Service d'authentification
│   │   ├── mailsService.ts       # Service courriers
│   │   ├── documentsService.ts   # Service documents
│   │   ├── tasksService.ts       # Service tâches
│   │   └── dashboardService.ts   # Service dashboard
│   ├── store/                    # Redux Store
│   │   ├── index.ts              # Configuration du store
│   │   ├── hooks.ts              # Hooks Redux typés
│   │   └── slices/               # Slices Redux
│   │       ├── authSlice.ts      # État d'authentification
│   │       ├── tenantSlice.ts    # État du tenant
│   │       └── notificationsSlice.ts # État des notifications
│   ├── providers/                # Providers React
│   │   └── Providers.tsx         # Redux, React Query, MUI Theme
│   └── lib/                      # Utilitaires
│       ├── config.ts             # Configuration de l'app
│       └── constants.ts          # Constantes
├── public/                       # Fichiers statiques
├── package.json                  # Dépendances
└── tsconfig.json                 # Configuration TypeScript
```

## Modules Principaux

### 1. **Dashboard**
- Vue centrale avec note de santé entreprise
- Graphes CA jour/mois
- Stats fiscales/admin
- Feuilles de route
- Points employés
- Courriers en attente
- Projets en cours
- Alertes incohérences/stocks

### 2. **GED (Gestion Électronique de Documents)**
- Archivage/consultation documents
- Upload avec analyse IA (progress bar)
- Liste filtrable (catégorie, moments forts, PLAN)
- Partage sécurisé (liens tokenisés)
- Gestion courriers (scan, résumé, archivage)

### 3. **Feuilles de Route**
- Import Excel
- Vue Gantt multi-annuel
- Rapports annuels
- Propositions IA
- Liste par année/PLAN avec niveaux habilitation

### 4. **Gestion de Tâches**
- Liste tâches personnelles/projets
- Synthèse quotidienne IA
- Relances multi-canaux
- Enregistrement vocal/GUI
- Réaffectation auto

### 5. **Finances**
- Vue caisses (soldes, mouvements)
- Optimisation fournisseurs
- Surveillance CA vs comptable
- Alertes incohérences

### 6. **RH**
- Système points/primes
- Recrutement IA (annonces, analyse CV)
- Génération documents (contrats, paies)
- Formations
- Anniversaires

### 7. **Marketing**
- Gestion relation client (WhatsApp/mails/FB)
- Campagnes/flyers
- Stats réseaux
- Conversion prospects

### 8. **Gestion de Mots de Passe**
- Vault crypté
- Partage sélectif
- SSO centralisé

### 9. **Utilitaires**
- Annuaires contacts
- Monitoring serveurs
- Clés cryptage
- Déploiement wars

### 10. **My Business**
- Vitrine nyamoro.com
- Inscription/création entreprise
- Configurations (marketing, comptes bancaires, employés)

## Installation

1. **Installer les dépendances** :
```bash
cd ngia_front
npm install
```

2. **Créer le fichier `.env.local`** à la racine du projet :
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api
NEXT_PUBLIC_WS_URL=ws://localhost:8080
```

3. **Lancer le serveur de développement** :
```bash
npm run dev
```

L'application sera accessible sur [http://localhost:3000](http://localhost:3000)

## Scripts Disponibles

- `npm run dev` - Démarre le serveur de développement
- `npm run build` - Compile l'application pour la production
- `npm start` - Démarre le serveur de production
- `npm run lint` - Vérifie le code avec ESLint

## Configuration de l'API Backend

L'application utilise Axios avec des intercepteurs pour :
- Ajouter automatiquement le token d'authentification aux requêtes
- Rafraîchir le token automatiquement en cas d'expiration (401)
- Gérer les erreurs globalement (500, etc.)

### Endpoints API Principaux

- **Auth**: `/api/auth/login`, `/api/auth/register`, `/api/auth/refresh`
- **Mails**: `/api/mails/create`, `/api/mails/incoming`, `/api/mails`
- **Documents**: `/api/documents/upload`, `/api/documents`, `/api/documents/share`
- **Tasks**: `/api/actions`, `/api/actions/:id`
- **Dashboard**: `/api/dashboard`, `/api/dashboard/stats`, `/api/dashboard/health`
- **Notifications**: `/api/notifications`

## Authentification

L'authentification utilise JWT avec :
- Token stocké dans `localStorage`
- Refresh token pour renouvellement automatique
- Routes protégées avec layout `(protected)`
- Redirection automatique vers `/login` si non authentifié

## Gestion d'État

### Redux Store
- **auth**: État d'authentification (user, token, isAuthenticated)
- **tenant**: Informations de l'entreprise courante
- **notifications**: Notifications en temps réel

### React Query
- Cache automatique des données
- Invalidation intelligente
- Refetch automatique
- Gestion des états de chargement et d'erreur

## Responsive Design

L'application est entièrement responsive :
- **Desktop**: Sidebar complète, toutes les fonctionnalités
- **Tablet**: Sidebar collapsible, layout adapté
- **Mobile**: Navigation drawer, UI simplifiée
- **Totem**: UI simplifiée pour écrans tactiles géants

## WebSockets (Notifications en Temps Réel)

Les notifications peuvent être reçues via WebSockets :
```typescript
// Configuration dans src/services/websocket.ts (à implémenter)
const ws = new WebSocket(config.wsUrl);
ws.onmessage = (event) => {
  const notification = JSON.parse(event.data);
  dispatch(addNotification(notification));
};
```

## Upload de Fichiers

Les uploads utilisent `FormData` avec suivi de progression :
```typescript
const { upload, uploadProgress } = useDocumentUpload();
upload({
  file: selectedFile,
  category: 'Factures',
  description: 'Facture client XYZ',
});
```

## Sécurité

- **HTTPS**: Utiliser HTTPS en production
- **CORS**: Configurer CORS sur le backend
- **Tokens**: Tokens JWT avec expiration courte
- **Refresh Token**: Stocké séparément, rotation régulière
- **Validation**: Validation côté client et serveur
- **XSS**: Protection via React (échappement automatique)
- **CSRF**: Tokens CSRF pour les mutations

## Déploiement

### Production Build
```bash
npm run build
npm start
```

### Variables d'Environnement Production
```env
NEXT_PUBLIC_API_BASE_URL=https://api.ngsa.com/api
NEXT_PUBLIC_WS_URL=wss://api.ngsa.com
```

### Hébergement Recommandé
- **Vercel**: Déploiement automatique depuis Git
- **Netlify**: Alternative avec CI/CD
- **AWS Amplify**: Pour infrastructure AWS
- **Docker**: Containerisation pour déploiement custom

## Support et Contribution

Pour toute question ou contribution, contactez l'équipe de développement NGSA.

## Licence

Propriétaire - NGSA © 2024
