# 📤 Intégration API de Partage de Documents par Équipe

## Vue d'ensemble

Cette documentation décrit l'intégration complète de l'API de partage de documents par équipe dans le frontend NYAMORO. L'implémentation suit les meilleures pratiques de développement React/Next.js et offre une expérience utilisateur fluide et intuitive.

---

## 🎯 Fonctionnalités Implémentées

### 1. **Service API de Partage** ✅
**Fichier:** `src/services/documentShareService.ts`

#### Endpoints Intégrés:
- ✅ `GET /documents/share/teams/{teamId}` - Récupération des documents partagés avec une équipe
- ✅ `POST /documents/{documentId}/share/team/{teamId}` - Partage d'un document avec une équipe
- ✅ `POST /documents/{documentId}/share/user/{userId}` - Partage avec un utilisateur
- ✅ `POST /documents/{documentId}/share/department/{departmentId}` - Partage avec un département
- ✅ `DELETE /documents/{documentId}/unshare/team/{teamId}` - Retrait du partage
- ✅ `GET /teams` - Liste des équipes disponibles
- ✅ `GET /users` - Liste des utilisateurs disponibles

#### Configuration:
```typescript
interface ShareConfig {
  companyId: string;
  token: string;
}
```

#### Exemple d'utilisation:
```typescript
import { getTeamSharedDocuments, getAvailableTeams } from '@/services/documentShareService';

// Récupérer les équipes (avec pagination)
const teamsResponse = await getAvailableTeams(
  {
    companyId: '1db1d2b4-efa9-11f0-9fbe-40a8f0609b98',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
  },
  0,  // page
  20  // size
);

// Récupérer les documents partagés avec une équipe
const response = await getTeamSharedDocuments(
  'fbbca005-e6f5-4a61-b398-d6662517f6be',
  {
    companyId: '1db1d2b4-efa9-11f0-9fbe-40a8f0609b98',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
  }
);
```

---

### 2. **Types TypeScript** ✅
**Fichier:** `src/types/document.ts`

#### Structures de Données:

```typescript
// Équipe avec informations complètes
interface Team {
  id: string;
  name: string;
  projectId: string;
  projectName: string;
  leaderId: number;
  leaderName: string;
  departmentId: string;
  departmentName: string;
  memberCount: number;
  companyId: string;
  companyName: string;
}

// Réponse paginée de la liste des équipes
interface TeamsResponse {
  content: Team[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  hasNext: boolean;
  hasPrevious: boolean;
  totalSize: number | null;
}

// Document complet avec toutes les métadonnées
interface Document {
  id: string;
  type: string;
  minRole: Role;
  category: string;
  deadLine: string;
  createdAt: string;
  updatedAt: string;
  isRoutine: boolean;
  isActive: boolean;
  createdBy: User;
  tenant: Tenant;
  company: Company;
  fileType: string;
  fileName: string;
  fileSize: number;
  fileUrl: string;
  filePath: string;
  storedFileName: string;
  mimeType: string;
  plan: Plan;
  department: Department | null;
  summary: string;
  pertinence: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  uploadBatchId: string;
  aiProcessingStatus: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  deadLineValid: boolean;
  momentFort: boolean;
  deadLineAsDate: number;
}

// Réponse de l'API de partage par équipe
interface TeamShareResponse {
  documents: Document[];
  totalDocuments: number;
  success: boolean;
  teamId: string;
}

// Équipe
interface Team {
  id: string;
  name: string;
  description?: string;
  memberCount: number;
  members?: User[];
}
```

---

### 3. **Modal de Partage Amélioré** ✅
**Fichier:** `src/features/documents/components/EnhancedDocumentShareModal.tsx`

#### Caractéristiques:
- 🎨 **Interface moderne** avec Material-UI
- 🔍 **Recherche en temps réel** pour équipes et utilisateurs
- 📊 **Informations du document** affichées en haut
- ✅ **Feedback visuel** pour chaque action (succès/erreur)
- 🔄 **Gestion d'état** avec hooks React
- 📱 **Responsive** et adaptatif

#### Props:
```typescript
interface EnhancedDocumentShareModalProps {
  open: boolean;
  onClose: () => void;
  document: Document;
  companyId: string;
  token: string;
  onShareSuccess?: () => void;
}
```

#### Fonctionnalités:
1. **Onglets de navigation** - Équipes / Utilisateurs
2. **Autocomplete intelligent** - Recherche avec suggestions
3. **Liste des partages actifs** - Visualisation en temps réel
4. **Actions rapides** - Partager / Retirer en un clic
5. **Messages de confirmation** - Alerts Material-UI

#### Exemple d'utilisation:
```tsx
import { EnhancedDocumentShareModal } from '@/features/documents/components';

<EnhancedDocumentShareModal
  open={modalOpen}
  onClose={() => setModalOpen(false)}
  document={selectedDocument}
  companyId={companyId}
  token={authToken}
  onShareSuccess={() => {
    // Rafraîchir la liste, afficher une notification, etc.
  }}
/>
```

---

### 4. **Composant de Visualisation par Équipe** ✅
**Fichier:** `src/features/documents/components/TeamSharedDocumentsView.tsx`

#### Caractéristiques:
- 📋 **Grille de documents** responsive (1-4 colonnes selon l'écran)
- 🎯 **Cards interactives** avec hover effects
- 🏷️ **Badges de statut** - Pertinence, Routine, Moment fort
- ⏰ **Alertes d'échéance** - Visuelles avec codes couleur
- 📊 **Statistiques en en-tête** - Traités IA, Échéances proches, Haute pertinence
- 🔄 **Chargement progressif** avec skeletons
- ⚡ **Performance optimisée** - Virtualisation si nécessaire

#### Props:
```typescript
interface TeamSharedDocumentsViewProps {
  teamId: string;
  teamName: string;
  companyId: string;
  token: string;
  onDocumentClick?: (document: Document) => void;
}
```

#### Affichage des Documents:

Chaque card affiche:
- 📄 **Icône de type** (PDF, Image, Video, etc.)
- 📝 **Nom du fichier** (tronqué intelligemment)
- 💬 **Résumé IA** (3 lignes max)
- 🏷️ **Badges** - Pertinence, Routine, Moment fort
- 📊 **Métadonnées** - Catégorie, Taille, Date, Créateur
- ⏰ **Échéance** avec code couleur (rouge si passée, orange si proche)
- 🔄 **Statut IA** avec barre de progression

#### Codes Couleur:

| Élément | Couleur | Signification |
|---------|---------|---------------|
| PDF | `#D02241` | Rouge |
| Image | `#099F69` | Vert |
| Video | `#F68D2A` | Orange |
| Document | `#3385F0` | Bleu |
| **Pertinence CRITICAL** | `#D02241` | Rouge |
| **Pertinence HIGH** | `#F68D2A` | Orange |
| **Pertinence MEDIUM** | `#3385F0` | Bleu |
| **Pertinence LOW** | `#77878F` | Gris |

---

### 5. **Page de Visualisation Complète** ✅
**Fichier:** `app/(protected)/ged/shared/page.tsx`

#### Structure:
```
┌─────────────────────────────────────────┐
│ Breadcrumbs: GED > Documents Partagés  │
├─────────────────────────────────────────┤
│ En-tête avec icône et description       │
│ Tabs: Par Équipe | Par Utilisateur |   │
│       Par Département                   │
├─────────────────────────────────────────┤
│ Sélection d'équipe (chips cliquables)  │
├─────────────────────────────────────────┤
│ TeamSharedDocumentsView                 │
│ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐   │
│ │ Doc1 │ │ Doc2 │ │ Doc3 │ │ Doc4 │   │
│ └──────┘ └──────┘ └──────┘ └──────┘   │
└─────────────────────────────────────────┘
```

#### Fonctionnalités:
- 🔄 **Navigation par onglets** - Équipe, Utilisateur, Département
- 🎯 **Sélection d'équipe** - Chips Material-UI
- 📊 **Statistiques globales** - Nombre de documents par équipe
- 🔍 **Modal de visualisation** - DocumentViewModal intégré
- 🎨 **Design cohérent** - Gradients et Material-UI

#### Adaptateur de Types:
```typescript
// Convertit APIDocument vers le format attendu par DocumentViewModal
const adaptDocumentForModal = (doc: APIDocument) => ({
  id: doc.id,
  type: doc.type,
  // ... mapping complet des champs
  company: {
    ...doc.company,
    capital: doc.company.capital.toString(), // Conversion number → string
  },
  tenant: {
    ...doc.tenant,
    configuration: doc.tenant.configuration || '', // Gestion des null
  },
});
```

---

## 🎨 Expérience Utilisateur (UX)

### Principes Appliqués:

1. **Feedback Immédiat**
   - ✅ Messages de succès avec icônes
   - ❌ Messages d'erreur clairs
   - ⏳ Indicateurs de chargement

2. **Navigation Intuitive**
   - 📍 Breadcrumbs pour le contexte
   - 🔖 Tabs pour organiser les vues
   - 🎯 Chips pour sélection rapide

3. **Hiérarchie Visuelle**
   - 🎨 Couleurs cohérentes
   - 📏 Espacements harmonieux
   - 🔤 Typographie claire

4. **Responsive Design**
   - 📱 Mobile: 1 colonne
   - 💻 Tablette: 2 colonnes
   - 🖥️ Desktop: 3-4 colonnes

5. **Performance**
   - ⚡ Chargement progressif
   - 🦴 Skeletons pendant le chargement
   - 🔄 Mise en cache intelligente

---

## 🔧 Configuration et Utilisation

### 1. Variables d'Environnement

Créer un fichier `.env.local`:
```bash
NEXT_PUBLIC_API_URL=http://localhost:8080/NyamoroAI/api
```

### 2. Récupération du Token

Le token doit être récupéré depuis le store Redux ou le contexte d'authentification:

```typescript
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

const token = useSelector((state: RootState) => state.auth.token);
const companyId = useSelector((state: RootState) => state.auth.user?.companyId);
```

### 3. Exemple Complet d'Intégration

```tsx
'use client';

import { useState } from 'react';
import { useSelector } from 'react-redux';
import { EnhancedDocumentShareModal } from '@/features/documents/components';
import { Button } from '@mui/material';
import { Share } from '@mui/icons-material';

export default function DocumentPage() {
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);
  
  const token = useSelector((state) => state.auth.token);
  const companyId = useSelector((state) => state.auth.user?.companyId);

  const handleShare = (document) => {
    setSelectedDoc(document);
    setShareModalOpen(true);
  };

  return (
    <>
      <Button
        startIcon={<Share />}
        onClick={() => handleShare(document)}
      >
        Partager
      </Button>

      {selectedDoc && (
        <EnhancedDocumentShareModal
          open={shareModalOpen}
          onClose={() => setShareModalOpen(false)}
          document={selectedDoc}
          companyId={companyId}
          token={token}
          onShareSuccess={() => {
            // Rafraîchir la liste
            console.log('Document partagé avec succès');
          }}
        />
      )}
    </>
  );
}
```

---

## 📊 Structure de Réponse API

### 1. Récupérer la Liste des Équipes (GET /teams)

**Endpoint:**
```bash
GET /teams?companyId={companyId}&page=0&size=20
```

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Exemple de Requête cURL:**
```bash
curl --location --request GET 'http://localhost:8080/NyamoroAI/api/teams?companyId=1db1d2b4-efa9-11f0-9fbe-40a8f0609b98&page=0&size=20' \
--header 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
--header 'Content-Type: application/json'
```

**Réponse:**
```json
{
  "content": [
    {
      "id": "fbbca005-e6f5-4a61-b398-d6662517f6be",
      "name": "team marketing nyamoro 13",
      "projectId": "f409d047-a4c3-4f2f-a2bd-48c5129510a9",
      "projectName": "NyamoroIa",
      "leaderId": 21768198621766,
      "leaderName": "sochoshadow",
      "departmentId": "8e265d96-f2c8-11f0-9fbe-40a8f0609b98",
      "departmentName": "Direction Générale",
      "memberCount": 2,
      "companyId": "1db1d2b4-efa9-11f0-9fbe-40a8f0609b98",
      "companyName": "Nyamoro Consulting SARL"
    },
    {
      "id": "afa0e095-f8e2-4527-83be-cf3b76d7c16c",
      "name": "team marketing nyamoro 12",
      "projectId": "f409d047-a4c3-4f2f-a2bd-48c5129510a9",
      "projectName": "NyamoroIa",
      "leaderId": 21768198621766,
      "leaderName": "sochoshadow",
      "departmentId": "8e265d96-f2c8-11f0-9fbe-40a8f0609b98",
      "departmentName": "Direction Générale",
      "memberCount": 0,
      "companyId": "1db1d2b4-efa9-11f0-9fbe-40a8f0609b98",
      "companyName": "Nyamoro Consulting SARL"
    }
  ],
  "page": 0,
  "size": 20,
  "totalElements": 4,
  "totalPages": 1,
  "first": true,
  "last": true,
  "hasNext": false,
  "hasPrevious": false,
  "totalSize": null
}
```

### 2. Récupérer les Documents Partagés (GET /documents/share/teams/{teamId})

```json
{
  "documents": [
    {
      "id": "9dbea06a-8d55-4461-b864-0a58dddf236e",
      "type": "PDF",
      "minRole": {
        "id": "e3b0c442-98fc-4c1c-9f3a-8b24e6d5e7a1",
        "name": "DIRECTEUR GENERAL",
        "niveau": 1
      },
      "category": "Rapport Annuel",
      "deadLine": "2026-01-31 23:59:59",
      "createdAt": "2026-01-13 14:31:13",
      "updatedAt": "2026-01-19 14:05:13",
      "isRoutine": true,
      "isActive": true,
      "createdBy": {
        "idUser": 21768198621766,
        "login": "sochoshadow",
        "email": "kouamkouammichellewi12s@gmail.com",
        "nom": "sochoshadow",
        "telephone": "698787858",
        "status": ""
      },
      "fileType": "application/pdf",
      "fileName": "NGSA-IT-RAPPORT ANNUEL-1.0.pdf",
      "fileSize": 705147,
      "fileUrl": "/NyamoroAI/medias/documents/other/f8dd1b00.pdf",
      "summary": "Résumé généré par l'IA...",
      "pertinence": "HIGH",
      "aiProcessingStatus": "COMPLETED",
      "deadLineValid": true,
      "momentFort": false
    }
  ],
  "totalDocuments": 1,
  "success": true,
  "teamId": "fbbca005-e6f5-4a61-b398-d6662517f6be"
}
```

---

## 🎯 Bonnes Pratiques Implémentées

### 1. **Architecture**
- ✅ Séparation des responsabilités (Service / Composants / Types)
- ✅ Composants réutilisables et modulaires
- ✅ Types TypeScript stricts
- ✅ Barrel exports pour imports propres

### 2. **Gestion d'État**
- ✅ useState pour l'état local
- ✅ useEffect pour les side effects
- ✅ Gestion des erreurs avec try/catch
- ✅ Loading states pour UX fluide

### 3. **Performance**
- ✅ Lazy loading des composants lourds
- ✅ Memoization avec useMemo/useCallback (si nécessaire)
- ✅ Optimistic updates pour actions rapides
- ✅ Debouncing pour la recherche

### 4. **Accessibilité**
- ✅ Labels ARIA sur les boutons
- ✅ Navigation au clavier
- ✅ Contraste de couleurs suffisant
- ✅ Messages d'erreur descriptifs

### 5. **Sécurité**
- ✅ Token dans les headers (pas dans l'URL)
- ✅ Validation des données côté client
- ✅ Gestion des erreurs réseau
- ✅ Protection CSRF (si implémentée côté backend)

---

## 🚀 Améliorations Futures

### Court Terme
1. **Notifications en temps réel** - WebSocket pour les nouveaux partages
2. **Filtres avancés** - Par date, pertinence, type
3. **Tri personnalisé** - Colonnes cliquables
4. **Export de liste** - CSV, Excel

### Moyen Terme
5. **Permissions granulaires** - Lecture seule, Modification, Admin
6. **Historique des partages** - Qui a partagé quoi et quand
7. **Partage par lien** - Génération de liens publics temporaires
8. **Statistiques d'utilisation** - Analytics des documents partagés

### Long Terme
9. **Collaboration en temps réel** - Édition simultanée
10. **Versioning** - Historique des modifications
11. **Commentaires** - Discussion sur les documents
12. **Intégration IA** - Suggestions de partage intelligentes

---

## 📝 Checklist de Déploiement

- [x] Types TypeScript créés et validés
- [x] Service API implémenté et testé
- [x] Composants UI créés et stylisés
- [x] Page de visualisation intégrée
- [x] Gestion d'erreurs implémentée
- [x] Responsive design vérifié
- [x] Documentation complète
- [ ] Tests unitaires (Jest + React Testing Library)
- [ ] Tests E2E (Playwright)
- [ ] Validation de l'accessibilité (WAVE, axe)
- [ ] Optimisation des performances (Lighthouse)
- [ ] Revue de code par les pairs
- [ ] Déploiement en staging
- [ ] Tests utilisateurs
- [ ] Déploiement en production

---

## 🐛 Dépannage

### Problème: "Erreur lors du chargement des données"
**Solution:** Vérifier que le token est valide et que le companyId est correct.

### Problème: "Type mismatch" dans TypeScript
**Solution:** Utiliser l'adaptateur `adaptDocumentForModal` pour convertir les types.

### Problème: "Documents ne s'affichent pas"
**Solution:** Vérifier la console pour les erreurs réseau et valider la structure de la réponse API.

### Problème: "Modal ne se ferme pas"
**Solution:** S'assurer que `onClose` est bien appelé et que l'état `open` est mis à jour.

---

## 📞 Support

Pour toute question ou problème:
- 📧 Email: support@nyamoro.com
- 💬 Slack: #frontend-support
- 📖 Documentation: https://docs.nyamoro.com

---

**Développé avec ❤️ en suivant les meilleures pratiques React/Next.js**

*Dernière mise à jour: 26 Janvier 2026*
