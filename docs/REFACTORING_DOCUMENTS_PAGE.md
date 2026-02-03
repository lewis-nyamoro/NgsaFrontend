# Refactoring de la Page Documents - Meilleures Pratiques

Ce document décrit le refactoring appliqué à la page Documents (`app/(protected)/ged/documents/page.tsx`) selon les meilleures pratiques de développement frontend.

## Objectifs du Refactoring

1. ✅ **Éliminer la duplication** - Supprimer le fil d'Ariane en double
2. ✅ **Séparation des responsabilités** - Extraire la logique métier dans des hooks
3. ✅ **Composants réutilisables** - Créer des composants modulaires et testables
4. ✅ **Maintenabilité** - Améliorer la lisibilité et la structure du code
5. ✅ **Performance** - Optimiser avec useCallback et mémoïsation

## Architecture Améliorée

### 1. Hooks Personnalisés

#### `useDocumentHandlers`
**Emplacement :** `src/features/documents/hooks/useDocumentHandlers.ts`

Centralise toutes les actions sur les documents :
- `handleDownload` - Télécharger un document
- `handleCopyLink` - Copier le lien d'un document
- `handleNavigateToDocument` - Naviguer vers les détails
- `handleView`, `handleEdit`, `handleDelete`, `handleShare`, `handleMove` - Actions de base

**Utilisation :**
```typescript
import { useDocumentHandlers } from '@/features/documents/hooks';

const documentHandlers = useDocumentHandlers({
  onViewDocument: (doc) => setSelectedDoc(doc),
  onEditDocument: (doc) => setEditModalOpen(true),
  onDeleteDocument: (doc) => setDeleteModalOpen(true),
  onShareDocument: (doc) => handleTeamShare(doc),
  onMoveDocument: (doc) => handleDocumentMove(doc),
  refetchDocuments: refetch,
});

// Utiliser les handlers
documentHandlers.handleDownload(document);
```

#### `useFolderHandlers`
**Emplacement :** `src/features/documents/hooks/useFolderHandlers.ts`

Centralise toutes les actions sur les dossiers :
- `handleFolderClick` - Naviguer vers un dossier
- `handleNavigateBack` - Retour au dossier parent
- `handleAddDocumentToFolder` - Ajouter un document
- `handleRemoveDocumentFromFolder` - Retirer un document
- `handleCreate`, `handleEdit`, `handleDelete`, `handleCreateSub` - Actions CRUD

**Utilisation :**
```typescript
import { useFolderHandlers } from '@/features/documents/hooks';

const folderHandlers = useFolderHandlers({
  onCreateFolder: () => setFolderFormModalOpen(true),
  onEditFolder: (folder) => handleEditFolder(folder),
  onDeleteFolder: (folder) => setFolderToDelete(folder),
  onCreateSubFolder: (folder) => handleCreateSubFolder(folder),
});

// Utiliser les handlers
folderHandlers.handleFolderClick(folder);
folderHandlers.handleNavigateBack(currentFolder);
```

### 2. Composants Réutilisables

#### `DocumentsToolbar`
**Emplacement :** `src/features/documents/components/DocumentsToolbar.tsx`

Barre d'outils complète avec :
- Recherche
- Filtres avec badge de compteur
- Switch Dossiers/Documents
- Sélection multiple avec actions
- Toggle vue List/Grid

**Props :**
```typescript
interface DocumentsToolbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  activeFiltersCount: number;
  onOpenFilters: () => void;
  contentViewType: ViewType;
  onContentViewTypeChange: (type: ViewType) => void;
  viewMode: 'list' | 'grid';
  onViewModeChange: (mode: 'list' | 'grid') => void;
  foldersCount: number;
  documentsCount: number;
  selectedCount: number;
  onDownloadSelected?: () => void;
  onDeleteSelected?: () => void;
}
```

**Utilisation :**
```typescript
import { DocumentsToolbar } from '@/features/documents/components';

<DocumentsToolbar
  searchQuery={searchQuery}
  onSearchChange={setSearchQuery}
  activeFiltersCount={activeFiltersCount}
  onOpenFilters={() => setFilterModalOpen(true)}
  contentViewType={contentViewType}
  onContentViewTypeChange={setContentViewType}
  viewMode={viewMode}
  onViewModeChange={setViewMode}
  foldersCount={folders.length}
  documentsCount={documents.length}
  selectedCount={selectedDocs.length}
  onDownloadSelected={handleDownloadSelected}
  onDeleteSelected={() => setDeleteModalOpen(true)}
/>
```

#### `DocumentsStats`
**Emplacement :** `src/features/documents/components/DocumentsStats.tsx`

Affichage des statistiques avec :
- Grid responsive (2 colonnes mobile, 4 desktop)
- Animations au survol
- Skeleton loader pendant le chargement
- Support des icônes et couleurs personnalisées

**Props :**
```typescript
interface DocumentsStatsProps {
  stats: StatItem[];
  isLoading?: boolean;
}

interface StatItem {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
}
```

**Utilisation :**
```typescript
import { DocumentsStats, StatItem } from '@/features/documents/components';

const stats: StatItem[] = [
  {
    label: 'Total Documents',
    value: meta?.total || 0,
    icon: <InsertDriveFile />,
    color: '#3385F0',
  },
  // ... autres stats
];

<DocumentsStats stats={stats} isLoading={isLoading} />
```

### 3. Navigation Unifiée

**Problème résolu :** Deux fils d'Ariane affichés en même temps (PageNavigation + FolderBreadcrumb)

**Solution :** Utilisation unique de `PageNavigation` avec mapping dynamique des breadcrumbs :

```typescript
<PageNavigation
  breadcrumbs={[
    {
      label: 'GED',
      path: '/ged/documents',
      icon: <Home fontSize="small" />,
    },
    ...breadcrumbs.map((folder) => ({
      label: folder.name,
      path: undefined, // Pas de path pour les éléments intermédiaires
    })),
  ]}
  showBackButton={!!currentFolder}
  onBack={() => {
    if (currentFolder?.parent?.id) {
      navigateToFolder(currentFolder.parent.id);
    } else {
      navigateToFolder(null);
    }
  }}
/>
```

## Meilleures Pratiques Appliquées

### 1. Séparation des Responsabilités (SRP)
- **Hooks** : Logique métier isolée
- **Composants** : Présentation uniquement
- **Services** : Appels API centralisés

### 2. DRY (Don't Repeat Yourself)
- Extraction des handlers répétitifs dans des hooks
- Composants réutilisables (Toolbar, Stats)
- Logique de navigation centralisée

### 3. Composition over Inheritance
- Composants composables et modulaires
- Props pour la personnalisation
- Pas de hiérarchie complexe

### 4. Performance
- `useCallback` pour les handlers
- `useMemo` pour les calculs coûteux
- Lazy loading des modales

### 5. TypeScript Strict
- Interfaces explicites pour toutes les props
- Types exportés pour réutilisation
- Pas de `any` (sauf legacy code)

### 6. Accessibilité
- Labels ARIA appropriés
- Navigation au clavier
- Tooltips informatifs

## Structure de Fichiers

```
src/features/documents/
├── components/
│   ├── DocumentsToolbar.tsx      # ✅ Nouveau
│   ├── DocumentsStats.tsx        # ✅ Nouveau
│   ├── FolderListView.tsx
│   ├── FolderContentView.tsx
│   └── index.ts                  # Exports centralisés
├── hooks/
│   ├── useDocumentHandlers.ts    # ✅ Nouveau
│   ├── useFolderHandlers.ts      # ✅ Nouveau
│   ├── useDocuments.ts
│   ├── useFolders.ts
│   └── index.ts                  # Exports centralisés
└── services/
    └── documentService.ts
```

## Migration Guide

### Avant (Code Legacy)
```typescript
// Logique dispersée dans le composant
const handleDownload = async (doc: Document) => {
  const blob = await documentService.downloadDocument(doc.id);
  // ... 10 lignes de code
};

// Répété pour chaque action
const handleShare = (doc: Document) => { /* ... */ };
const handleDelete = (doc: Document) => { /* ... */ };
```

### Après (Code Refactoré)
```typescript
// Logique centralisée dans un hook
const documentHandlers = useDocumentHandlers({
  onViewDocument: setSelectedDoc,
  onEditDocument: openEditModal,
  onDeleteDocument: openDeleteModal,
  onShareDocument: handleTeamShare,
  onMoveDocument: handleDocumentMove,
});

// Utilisation simple
<DocumentContextMenu
  document={doc}
  onDownload={documentHandlers.handleDownload}
  onShare={documentHandlers.handleShare}
  onDelete={documentHandlers.handleDelete}
/>
```

## Tests

### Tests Unitaires (Hooks)
```typescript
import { renderHook } from '@testing-library/react-hooks';
import { useDocumentHandlers } from './useDocumentHandlers';

describe('useDocumentHandlers', () => {
  it('should call onViewDocument when handleView is called', () => {
    const onViewDocument = jest.fn();
    const { result } = renderHook(() =>
      useDocumentHandlers({ onViewDocument, /* ... */ })
    );
    
    result.current.handleView(mockDocument);
    expect(onViewDocument).toHaveBeenCalledWith(mockDocument);
  });
});
```

### Tests de Composants
```typescript
import { render, screen } from '@testing-library/react';
import { DocumentsToolbar } from './DocumentsToolbar';

describe('DocumentsToolbar', () => {
  it('should display search input', () => {
    render(<DocumentsToolbar {...mockProps} />);
    expect(screen.getByPlaceholderText('Rechercher...')).toBeInTheDocument();
  });
});
```

## Prochaines Étapes

1. ✅ Migrer les autres pages vers cette architecture
2. ✅ Ajouter des tests unitaires pour les hooks
3. ✅ Ajouter des tests d'intégration pour les composants
4. ⏳ Implémenter le lazy loading pour les modales
5. ⏳ Optimiser les re-renders avec React.memo
6. ⏳ Ajouter Storybook pour la documentation des composants

## Ressources

- [React Hooks Best Practices](https://react.dev/reference/react)
- [TypeScript Best Practices](https://www.typescriptlang.org/docs/handbook/declaration-files/do-s-and-don-ts.html)
- [Component Composition](https://react.dev/learn/passing-props-to-a-component)
- [Performance Optimization](https://react.dev/reference/react/useMemo)
