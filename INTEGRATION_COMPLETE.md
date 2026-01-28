# ✅ Intégration Complète - Partage par Équipe

## 🎯 Résumé des Modifications

L'intégration du partage par équipe a été effectuée **directement dans la page `/ged/documents`** existante, sans créer de nouvelle route `/shared`.

---

## 📝 Fichiers Modifiés

### 1. **`app/(protected)/ged/documents/page.tsx`**

#### Imports ajoutés:
```tsx
import { EnhancedDocumentShareModal } from '@/features/documents/components';
import { useSelector } from 'react-redux';
import type { Document as APIDocument } from '@/types/document';
```

#### États ajoutés:
```tsx
const [enhancedShareModalOpen, setEnhancedShareModalOpen] = useState(false);
const [selectedDocForTeamShare, setSelectedDocForTeamShare] = useState<APIDocument | null>(null);

// Récupération des infos d'authentification
const token = useSelector((state: any) => state.auth.token);
const companyId = useSelector((state: any) => state.auth.user?.companyId);
```

#### Handlers ajoutés:
```tsx
const handleTeamShare = (doc: Document) => {
  const apiDoc: APIDocument = doc as any;
  setSelectedDocForTeamShare(apiDoc);
  setEnhancedShareModalOpen(true);
};

const handleTeamShareSuccess = () => {
  setSnackbar({ open: true, message: '✅ Document partagé avec succès', severity: 'success' });
  setEnhancedShareModalOpen(false);
  refetch();
};
```

#### Modal ajouté:
```tsx
{/* Enhanced Share Modal - Nouveau système avec équipes */}
{selectedDocForTeamShare && token && companyId && (
  <EnhancedDocumentShareModal
    open={enhancedShareModalOpen}
    onClose={() => {
      setEnhancedShareModalOpen(false);
      setSelectedDocForTeamShare(null);
    }}
    document={selectedDocForTeamShare}
    companyId={companyId}
    token={token}
    onShareSuccess={handleTeamShareSuccess}
  />
)}
```

#### Boutons modifiés:
- **Menu contextuel** (clic droit): `onShare={(doc) => { handleTeamShare(doc); }}`
- **Modal de visualisation**: `onShare={(doc) => { setViewModalOpen(false); handleTeamShare(doc); }}`

---

## 🚀 Comment Utiliser

### Méthode 1: Depuis la Liste des Documents

1. **Accédez à** `/ged/documents`
2. **Clic droit** sur un document
3. **Cliquez sur "Partager"**
4. Le modal s'ouvre avec **2 onglets bien visibles** :
   - 👥 **Équipes** (bordure bleue)
   - 👤 **Utilisateurs**
5. **Sélectionnez** une équipe ou un utilisateur
6. **Cliquez sur** "Partager avec l'équipe/utilisateur"
7. ✅ **Confirmation** affichée

### Méthode 2: Depuis la Modal de Visualisation

1. **Cliquez** sur un document pour l'ouvrir
2. **Cliquez sur l'icône** 📤 en haut à droite
3. Le modal de partage s'ouvre
4. Suivez les étapes 4-7 ci-dessus

---

## 🔧 Composants Créés

### 1. **EnhancedDocumentShareModal**
- **Fichier**: `src/features/documents/components/EnhancedDocumentShareModal.tsx`
- **Fonctionnalités**:
  - ✅ Onglets Équipes/Utilisateurs avec bordure bleue visible
  - ✅ Recherche en temps réel
  - ✅ Autocomplete intelligent
  - ✅ Liste des partages actuels
  - ✅ Actions de retrait de partage
  - ✅ Feedback visuel (succès/erreur)

### 2. **TeamSharedDocumentsView**
- **Fichier**: `src/features/documents/components/TeamSharedDocumentsView.tsx`
- **Fonctionnalités**:
  - ✅ Grille responsive de documents
  - ✅ Statistiques en en-tête
  - ✅ Badges de pertinence
  - ✅ Alertes d'échéance
  - ✅ Skeletons de chargement

### 3. **Service API**
- **Fichier**: `src/services/documentShareService.ts`
- **Endpoints intégrés**:
  - `GET /teams` - Liste des équipes (paginée)
  - `GET /documents/share/teams/{teamId}` - Documents partagés
  - `POST /documents/{docId}/share/team/{teamId}` - Partager
  - `DELETE /documents/{docId}/unshare/team/{teamId}` - Retirer

### 4. **Types TypeScript**
- **Fichier**: `src/types/document.ts`
- **Types créés**:
  - `Team` - Équipe complète avec projet, leader, département
  - `TeamsResponse` - Réponse paginée
  - `TeamShareResponse` - Réponse de partage
  - `Document` - Document complet avec métadonnées

---

## 🐛 Dépannage

### Problème: "getAllDocuments ne fonctionne plus"

#### Diagnostic:
Le hook `useDocuments` utilise `documentService.getDocuments(params)` qui appelle:
```
GET /documents?page=0&size=20&sortBy=createdAt&sortDirection=DESC
```

#### Solutions possibles:

**1. Vérifier que le backend est démarré**
```bash
# Vérifier si le backend répond
curl http://localhost:8080/NyamoroAI/api/documents
```

**2. Vérifier les logs de la console**
Ouvrez la console du navigateur (F12) et cherchez:
- Erreurs 401 (non authentifié)
- Erreurs 403 (non autorisé)
- Erreurs 500 (erreur serveur)
- Erreurs CORS

**3. Vérifier le token d'authentification**
```tsx
// Dans la console du navigateur
console.log(localStorage.getItem('authToken'));
// ou
console.log(document.cookie);
```

**4. Vérifier la configuration de l'API**
```tsx
// src/core/api/client.ts
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/NyamoroAI/api';
```

**5. Tester l'endpoint directement**
```bash
curl --location 'http://localhost:8080/NyamoroAI/api/documents?page=0&size=20' \
--header 'Authorization: Bearer YOUR_TOKEN' \
--header 'Cookie: JSESSIONID=YOUR_SESSION'
```

**6. Vérifier le format de réponse**
Le hook attend une réponse au format:
```json
{
  "content": [...],
  "page": 0,
  "size": 20,
  "totalElements": 100,
  "totalPages": 5,
  "hasNext": true,
  "hasPrevious": false
}
```

Si le backend retourne un format différent, le hook `extractDocuments()` devrait le gérer automatiquement.

---

### Problème: "Le modal de partage ne s'ouvre pas"

**Vérifications:**
1. Token et companyId sont bien récupérés:
```tsx
console.log('Token:', token);
console.log('CompanyId:', companyId);
```

2. Le document est bien sélectionné:
```tsx
console.log('Selected doc:', selectedDocForTeamShare);
```

3. Vérifier les erreurs dans la console

---

### Problème: "Les équipes ne s'affichent pas"

**Vérifications:**
1. L'endpoint `/teams` fonctionne:
```bash
curl --location 'http://localhost:8080/NyamoroAI/api/teams?companyId=YOUR_COMPANY_ID' \
--header 'Authorization: Bearer YOUR_TOKEN'
```

2. Le companyId est correct
3. L'utilisateur a accès à des équipes

---

### Problème: "Erreur lors du partage"

**Vérifications:**
1. L'endpoint de partage fonctionne:
```bash
curl --location --request POST 'http://localhost:8080/NyamoroAI/api/documents/DOC_ID/share/team/TEAM_ID?companyId=COMPANY_ID' \
--header 'Authorization: Bearer YOUR_TOKEN'
```

2. Les IDs sont corrects (documentId, teamId, companyId)
3. L'utilisateur a les permissions nécessaires

---

## 📊 Architecture de l'Intégration

```
/ged/documents (Page principale)
│
├─ DocumentsTable
│  └─ Pour chaque document:
│     ├─ Bouton "Voir" → DocumentViewModal
│     │  └─ Bouton 📤 → handleTeamShare()
│     │
│     └─ Clic droit → DocumentContextMenu
│        └─ Option "Partager" → handleTeamShare()
│
└─ handleTeamShare(doc)
   ├─ Convertit Document → APIDocument
   ├─ setSelectedDocForTeamShare(doc)
   └─ setEnhancedShareModalOpen(true)
      │
      └─ EnhancedDocumentShareModal
         ├─ Onglet "Équipes"
         │  ├─ Recherche équipes
         │  ├─ Sélection équipe
         │  └─ Bouton "Partager"
         │     └─ API: POST /documents/{id}/share/team/{teamId}
         │
         └─ Onglet "Utilisateurs"
            ├─ Recherche utilisateurs
            ├─ Sélection utilisateur
            └─ Bouton "Partager"
               └─ API: POST /documents/{id}/share/user/{userId}
```

---

## 🎨 Interface Utilisateur

### Onglets du Modal (Bien Visibles)
```
┌─────────────────────────────────────────┐
│ 📤 Partager le document                 │
│ Mon_Document.pdf                        │
├─────────────────────────────────────────┤
│ 📋 Informations                         │
│ Type: PDF | Catégorie: Rapport         │
├─────────────────────────────────────────┤
│ ┏━━━━━━━━━━━━━┳━━━━━━━━━━━━━━┓        │
│ ┃ 👥 Équipes  ┃ 👤 Utilisateurs┃ ← CLIC│
│ ┗━━━━━━━━━━━━━┻━━━━━━━━━━━━━━┛        │
│ (Bordure bleue + fond coloré)          │
│                                         │
│ 🔍 Rechercher une équipe...            │
│ ┌─────────────────────────────┐        │
│ │ Sélectionner une équipe ▼   │        │
│ └─────────────────────────────┘        │
│                                         │
│ [📤 Partager avec l'équipe]            │
│                                         │
│ Partagé avec (2):                      │
│ • 👥 Marketing (5 membres)    [🗑️]    │
│ • 👤 Jean Kouassi             [🗑️]    │
└─────────────────────────────────────────┘
```

---

## ✅ Checklist de Vérification

- [x] EnhancedDocumentShareModal créé
- [x] Service API documentShareService créé
- [x] Types TypeScript définis
- [x] Intégration dans /ged/documents
- [x] Bouton de partage dans le menu contextuel
- [x] Bouton de partage dans la modal de visualisation
- [x] Onglets Équipes/Utilisateurs visibles
- [x] Récupération du token et companyId depuis Redux
- [x] Gestion des erreurs
- [x] Notifications de succès
- [x] Documentation complète
- [ ] Tests unitaires
- [ ] Tests E2E
- [ ] Validation backend

---

## 🔗 Fichiers de Documentation

1. **`INTEGRATION_PARTAGE_EQUIPE.md`** - Documentation technique complète
2. **`GUIDE_AFFICHAGE_PARTAGE_EQUIPE.md`** - Guide d'utilisation avec exemples
3. **`GUIDE_NAVIGATION_PARTAGE.md`** - Guide visuel de navigation
4. **`EXEMPLE_INTEGRATION_PARTAGE.tsx`** - Exemples de code
5. **`INTEGRATION_COMPLETE.md`** - Ce fichier (résumé)

---

## 🚀 Prochaines Étapes

1. **Tester l'intégration** avec le backend
2. **Vérifier** que getAllDocuments fonctionne
3. **Corriger** les éventuelles erreurs d'API
4. **Ajouter** des tests unitaires
5. **Optimiser** les performances
6. **Déployer** en staging

---

## 📞 Support

En cas de problème:
1. Vérifier les logs de la console (F12)
2. Vérifier que le backend est démarré
3. Vérifier le token d'authentification
4. Consulter la documentation ci-dessus
5. Tester les endpoints avec cURL

---

**Date de dernière mise à jour**: 26 Janvier 2026
**Version**: 1.0.0
**Statut**: ✅ Intégration complète dans /ged/documents
