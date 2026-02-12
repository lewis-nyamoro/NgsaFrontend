# Documentation des Fonctionnalités Documents

> Guide complet des nouvelles fonctionnalités UI pour la gestion des documents

## Vue d'ensemble

Cette documentation couvre toutes les nouvelles fonctionnalités implémentées pour améliorer l'expérience utilisateur dans la gestion des documents.

## 📋 Table des matières

1. [Page avec Tabs et Badges](#page-avec-tabs-et-badges)
2. [Menu d'Actions Avancé](#menu-dactions-avancé)
3. [Badges et Indicateurs Visuels](#badges-et-indicateurs-visuels)
4. [Filtres Avancés](#filtres-avancés)
5. [Export Massif](#export-massif)
6. [Intégration Complète](#intégration-complète)

---

## 1. Page avec Tabs et Badges

### Composant: `DocumentsPageWithTabs`

Page complète avec 7 onglets et badges de nouveaux documents.

#### Onglets disponibles

| Onglet | Icône | Description | Badge |
|--------|-------|-------------|-------|
| **Mes documents** | 📁 | Documents créés par l'utilisateur | - |
| **Favoris** | ⭐ | Documents marqués comme favoris | - |
| **Récents** | 🕐 | Documents des dernières 24h | - |
| **Partagés avec moi** | 📤 | Documents partagés directement | ✅ Badge nouveaux |
| **Reçus par équipe** | 👥 | Documents partagés avec l'équipe | ✅ Badge nouveaux |
| **Documents externes** | ☁️ | Documents importés de sources externes | ✅ Badge nouveaux |
| **Émis** | 📤 | Documents uploadés par l'utilisateur | - |

#### Utilisation

```tsx
import { DocumentsPageWithTabs } from '@/features/documents/components';

function DocumentsPage() {
  const { user } = useAuth();
  const { data: documents, isLoading } = useDocuments();

  return (
    <DocumentsPageWithTabs
      currentUserId={user.id}
      allDocuments={documents}
      isLoading={isLoading}
      onViewDoc={(doc) => console.log('View', doc)}
      onToggleStar={(doc) => console.log('Star', doc)}
      onDownload={(doc) => console.log('Download', doc)}
      onMenuOpen={(e, doc) => console.log('Menu', doc)}
      onReanalyze={(doc) => console.log('Reanalyze', doc)}
      onMakeEligible={(doc) => console.log('Make eligible', doc)}
      onExport={(docs, connector) => console.log('Export', docs, connector)}
    />
  );
}
```

#### Fonctionnalités

- ✅ **Compteurs** : Nombre de documents dans chaque section
- ✅ **Badges animés** : Indicateurs de nouveaux documents avec pulse
- ✅ **Sélection multiple** : Checkboxes pour sélectionner plusieurs documents
- ✅ **Export massif** : Bouton d'export avec menu de connecteurs
- ✅ **Indicateur de batch** : Chip "Traitement en cours" quand isLoading

---

## 2. Menu d'Actions Avancé

### Composant: `DocumentActionsMenu` & `DocumentActionsButton`

Menu contextuel avec actions avancées pour chaque document.

#### Actions disponibles

| Action | Icône | Condition | Description |
|--------|-------|-----------|-------------|
| **Voir** | 👁️ | Toujours | Ouvrir le document |
| **Favoris** | ⭐ | Toujours | Ajouter/retirer des favoris |
| **Télécharger** | ⬇️ | Toujours | Télécharger le fichier |
| **Partager** | 📤 | Toujours | Partager avec utilisateurs/équipes |
| **Réanalyser** | 🔄 | Si AI processing | Relancer l'analyse IA |
| **Rendre éligible** | ✅ | Si non éligible | Marquer comme éligible |
| **Modifier** | ✏️ | Toujours | Éditer les métadonnées |
| **Supprimer** | 🗑️ | Toujours | Supprimer le document |

#### Utilisation

```tsx
import { DocumentActionsButton } from '@/features/documents/components';

function DocumentRow({ document }) {
  return (
    <DocumentActionsButton
      document={document}
      size="small"
      onView={(doc) => handleView(doc)}
      onToggleStar={(doc) => handleToggleStar(doc)}
      onDownload={(doc) => handleDownload(doc)}
      onShare={(doc) => handleShare(doc)}
      onReanalyze={(doc) => handleReanalyze(doc)}
      onMakeEligible={(doc) => handleMakeEligible(doc)}
      onEdit={(doc) => handleEdit(doc)}
      onDelete={(doc) => handleDelete(doc)}
    />
  );
}
```

#### Détection automatique

- **Réanalyser** : Affiché si `doc.aiProcessingStatus` existe
- **Rendre éligible** : Affiché si `doc.isEligible === false`

---

## 3. Badges et Indicateurs Visuels

### Composant: `DocumentBadges`

Badges pour indiquer le statut et les caractéristiques des documents.

#### Types de badges

| Badge | Couleur | Condition | Description |
|-------|---------|-----------|-------------|
| **Externe** | 🔵 Bleu | `sourceType === 'external'` | Document importé |
| **Info manquante** | 🟡 Orange | Métadonnées incomplètes | Alerte information |
| **En traitement** | 🟣 Violet | Batch en cours | Animation rotation |
| **Non éligible** | 🔴 Rouge | `isEligible === false` | Document bloqué |
| **Nouveau** | 🟢 Vert | Détecté par hook | Animation pulse |

#### Utilisation

```tsx
import { DocumentBadges, getDocumentBadges } from '@/features/documents/components';
import { useNotifications } from '@/lib/notifications/NotificationContext';

function DocumentCard({ document }) {
  const { notifications, markAsRead } = useNotifications();
  
  // Vérifier si un document est nouveau (non lu) via les notifications
  const isDocumentNew = (docId: string): boolean => {
    return notifications.some(notif => 
      notif.category === 'document_share' && 
      !notif.read && 
      notif.data?.documentId === docId
    );
  };
  
  const badges = getDocumentBadges(document);

  return (
    <Card>
      <CardContent>
        <Typography>{document.fileName}</Typography>
        <Stack direction="row" spacing={0.5} mt={1}>
          <DocumentBadges
            isExternal={badges.isExternal}
            hasMissingInfo={badges.hasMissingInfo}
            isBatchProcessing={badges.isBatchProcessing}
            isNotEligible={badges.isNotEligible}
            isNew={isDocumentNew(document.id)}
            size="small"
          />
        </Stack>
      </CardContent>
    </Card>
  );
}
```

#### Helper `getDocumentBadges`

```tsx
const badges = getDocumentBadges(document);
// Retourne:
// {
//   isExternal: boolean,
//   hasMissingInfo: boolean,
//   isBatchProcessing: boolean,
//   isNotEligible: boolean,
//   isNew: boolean (à définir manuellement)
// }
```

---

## 4. Filtres Avancés

### Composant: `DocumentFilters`

Panneau de filtres pliable avec recherche et critères multiples.

#### Critères de filtrage

| Filtre | Type | Description |
|--------|------|-------------|
| **Recherche** | Texte | Nom, description |
| **Période** | Date range | Date de début et fin |
| **Catégories** | Multi-select | Catégories de documents |
| **Plans/Roadmaps** | Multi-select | Plans associés |
| **Types de fichiers** | Multi-select | PDF, DOCX, XLSX, etc. |
| **Auteurs** | Multi-select | Créateurs des documents |

#### Utilisation

```tsx
import { DocumentFilters } from '@/features/documents/components';
import type { DocumentFiltersState } from '@/features/documents/components';

function DocumentsPage() {
  const [filters, setFilters] = useState<DocumentFiltersState>({
    search: '',
    startDate: null,
    endDate: null,
    categories: [],
    plans: [],
    fileTypes: [],
    authors: [],
  });

  return (
    <DocumentFilters
      filters={filters}
      onChange={setFilters}
      availableCategories={['Contrats', 'Factures', 'RH']}
      availablePlans={[
        { id: '1', name: 'Plan 2024' },
        { id: '2', name: 'Roadmap Q1' },
      ]}
      availableFileTypes={['pdf', 'docx', 'xlsx']}
      availableAuthors={[
        { id: '1', name: 'John Doe' },
        { id: '2', name: 'Jane Smith' },
      ]}
      defaultExpanded={false}
    />
  );
}
```

#### Fonctionnalités

- ✅ **Pliable** : Clic sur le header pour ouvrir/fermer
- ✅ **Compteur** : Nombre de filtres actifs
- ✅ **Réinitialiser** : Bouton pour effacer tous les filtres
- ✅ **Chips** : Affichage visuel des sélections multiples

---

## 5. Export Massif

### Fonctionnalité intégrée dans `DocumentsPageWithTabs`

Export de plusieurs documents vers différents connecteurs.

#### Connecteurs disponibles

- **Google Drive** : Export vers Google Drive
- **Dropbox** : Export vers Dropbox
- **OneDrive** : Export vers OneDrive
- **Local** : Téléchargement local (ZIP)

#### Utilisation

```tsx
<DocumentsPageWithTabs
  // ... autres props
  onExport={(docs, connector) => {
    console.log(`Exporting ${docs.length} documents to ${connector}`);
    
    switch (connector) {
      case 'google-drive':
        exportToGoogleDrive(docs);
        break;
      case 'dropbox':
        exportToDropbox(docs);
        break;
      case 'onedrive':
        exportToOneDrive(docs);
        break;
      case 'local':
        downloadAsZip(docs);
        break;
    }
  }}
/>
```

#### Workflow

1. Sélectionner plusieurs documents (checkboxes)
2. Cliquer sur "Exporter (N)"
3. Choisir le connecteur dans le menu
4. L'export se lance avec les documents sélectionnés

---

## 6. Intégration Complète

### Exemple d'utilisation complète

```tsx
import React, { useState } from 'react';
import {
  DocumentsPageWithTabs,
  DocumentFilters,
  DocumentActionsButton,
  DocumentBadges,
} from '@/features/documents/components';
import { useDocuments } from '@/features/documents/hooks';
import { useAuth } from '@/features/auth/hooks';

export default function DocumentsManagementPage() {
  const { user } = useAuth();
  const [filters, setFilters] = useState({});
  
  // Charger les documents avec filtres
  const { data: documents, isLoading } = useDocuments(filters);

  // Handlers
  const handleView = (doc) => {
    // Ouvrir modal de visualisation
  };

  const handleReanalyze = async (doc) => {
    // Appel API pour réanalyser
    await reanalyzeDocument(doc.id);
  };

  const handleMakeEligible = async (doc) => {
    // Appel API pour rendre éligible
    await updateDocument(doc.id, { isEligible: true });
  };

  const handleExport = async (docs, connector) => {
    // Logique d'export selon le connecteur
    await exportDocuments(docs.map(d => d.id), connector);
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Filtres */}
      <DocumentFilters
        filters={filters}
        onChange={setFilters}
        availableCategories={['Contrats', 'Factures']}
        availablePlans={[{ id: '1', name: 'Plan 2024' }]}
      />

      {/* Page principale avec tabs */}
      <DocumentsPageWithTabs
        currentUserId={user.id}
        allDocuments={documents}
        isLoading={isLoading}
        onViewDoc={handleView}
        onToggleStar={handleToggleStar}
        onDownload={handleDownload}
        onMenuOpen={handleMenuOpen}
        onReanalyze={handleReanalyze}
        onMakeEligible={handleMakeEligible}
        onExport={handleExport}
      />
    </Box>
  );
}
```

---

## 📌 Points importants

### Endpoints à créer

Les fonctionnalités suivantes nécessitent des endpoints backend:

1. **Réanalyser un document**
   - `POST /api/documents/:id/reanalyze`
   - Relance l'analyse IA du document

2. **Rendre éligible**
   - `PATCH /api/documents/:id`
   - Body: `{ isEligible: true }`

3. **Export massif**
   - `POST /api/documents/export`
   - Body: `{ documentIds: string[], connector: string }`

4. **Filtres avancés**
   - Adapter `GET /api/documents` pour supporter:
     - `startDate`, `endDate`
     - `categories[]`
     - `planIds[]`
     - `fileTypes[]`
     - `authorIds[]`

### Mode Essentiel

**Important** : Les tabs ne sont PAS retirés en mode essentiel. Tous les onglets restent visibles pour tous les utilisateurs.

### Badges de nouveaux documents

Les badges utilisent directement le système de notifications qui:
- Écoute les notifications SSE de type `document_share`
- Détecte le type de partage (direct/team/external) via les métadonnées
- Marque comme "lu" automatiquement lors de la consultation
- Synchronise l'état avec le backend

---

## 🎨 Personnalisation

### Couleurs des badges

```tsx
// Dans DocumentBadges.tsx
const BADGE_COLORS = {
  external: '#3b82f6',    // Bleu
  warning: '#f59e0b',     // Orange
  processing: '#8b5cf6',  // Violet
  error: '#ef4444',       // Rouge
  success: '#10b981',     // Vert
};
```

### Taille des composants

```tsx
<DocumentBadges size="small" />  // Hauteur 20px
<DocumentBadges size="medium" /> // Hauteur 24px

<DocumentActionsButton size="small" />
<DocumentActionsButton size="medium" />
<DocumentActionsButton size="large" />
```

---

## 🚀 Prochaines étapes

1. Créer les endpoints backend manquants
2. Tester l'export massif avec vrais connecteurs
3. Ajouter des tests unitaires pour les nouveaux composants
4. Optimiser les performances pour grandes listes
5. Ajouter la pagination côté serveur pour les filtres

---

## 📚 Ressources

- [Documentation MUI DataGrid](https://mui.com/x/react-data-grid/)
- [Types TypeScript](./types.ts)
- [Système de notifications](../../lib/notifications/README.md)
