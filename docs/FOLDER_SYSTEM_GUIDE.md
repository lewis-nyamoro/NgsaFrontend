# 📁 Guide d'utilisation - Système de Gestion des Dossiers

## 📋 Vue d'ensemble

Le système de gestion des dossiers permet d'organiser vos documents de manière hiérarchique avec :

- ✅ **Navigation intuitive** avec fil d'ariane (breadcrumb)
- ✅ **Arborescence illimitée** (dossiers et sous-dossiers)
- ✅ **Switch rapide** entre vue dossiers et vue documents
- ✅ **Relations many-to-many** (un document peut être dans plusieurs dossiers)
- ✅ **Isolation automatique** par tenant et company
- ✅ **Interface Material-UI** moderne et responsive

---

## 🏗️ Architecture

### Structure des fichiers créés

```
src/
├── types/
│   └── folder.ts                    # Types TypeScript pour les dossiers
├── services/
│   └── folderService.ts             # Service API pour les dossiers
├── features/documents/
│   ├── components/
│   │   ├── FolderBreadcrumb.tsx     # Fil d'ariane
│   │   ├── FolderList.tsx           # Liste des dossiers
│   │   ├── FolderFormModal.tsx      # Modal création/édition
│   │   └── ViewModeSwitch.tsx       # Switch dossiers/documents
│   └── hooks/
│       └── useFolders.ts            # Hook de gestion des dossiers
```

---

## 🚀 Utilisation dans votre page

### 1. Importer les composants et hooks

```typescript
import { 
  FolderBreadcrumb, 
  FolderList, 
  FolderFormModal,
  ViewModeSwitch,
  ViewType 
} from '@/features/documents/components';
import { useFolders } from '@/features/documents/hooks/useFolders';
import { Folder } from '@/types/folder';
```

### 2. Initialiser le hook

```typescript
function DocumentsPage() {
  const {
    folders,              // Liste des dossiers
    isLoading,           // État de chargement
    error,               // Erreur éventuelle
    currentFolder,       // Dossier actuel (null = racine)
    breadcrumbs,         // Chemin de navigation
    refetch,             // Recharger les dossiers
    createFolder,        // Créer un dossier
    updateFolder,        // Modifier un dossier
    deleteFolder,        // Supprimer un dossier
    navigateToFolder,    // Naviguer vers un dossier
    getChildFolders,     // Récupérer les sous-dossiers
  } = useFolders({ autoLoad: true });

  const [viewType, setViewType] = useState<ViewType>('folders');
  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<Folder | null>(null);
  const [parentFolder, setParentFolder] = useState<Folder | null>(null);
}
```

### 3. Afficher le switch de vue

```typescript
<Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
  <ViewModeSwitch
    value={viewType}
    onChange={setViewType}
    foldersCount={folders.length}
    documentsCount={documents.length}
  />
</Box>
```

### 4. Afficher le fil d'ariane (si dans un dossier)

```typescript
{currentFolder && (
  <FolderBreadcrumb
    breadcrumbs={breadcrumbs}
    onNavigate={navigateToFolder}
    showHome={true}
  />
)}
```

### 5. Afficher la liste des dossiers

```typescript
{viewType === 'folders' && (
  <FolderList
    folders={folders}
    isLoading={isLoading}
    onFolderClick={(folder) => navigateToFolder(folder.id)}
    onEdit={(folder) => {
      setSelectedFolder(folder);
      setFolderModalOpen(true);
    }}
    onDelete={(folder) => handleDeleteFolder(folder)}
    onCreateSubFolder={(folder) => {
      setParentFolder(folder);
      setFolderModalOpen(true);
    }}
    viewMode="grid"
  />
)}
```

### 6. Modal de création/édition

```typescript
<FolderFormModal
  open={folderModalOpen}
  onClose={() => {
    setFolderModalOpen(false);
    setSelectedFolder(null);
    setParentFolder(null);
  }}
  onSubmit={async (data) => {
    if (selectedFolder) {
      await updateFolder(selectedFolder.id, data);
    } else {
      await createFolder(data);
    }
  }}
  folder={selectedFolder}
  parentFolder={parentFolder}
  departments={[
    { id: 'dept-1', name: 'Finance', code: 'FIN' },
    { id: 'dept-2', name: 'RH', code: 'RH' },
  ]}
  isLoading={isLoading}
/>
```

---

## 📊 Exemples complets

### Exemple 1 : Page simple avec dossiers et documents

```typescript
'use client';

import React, { useState } from 'react';
import { Box, Paper, Button } from '@mui/material';
import { CreateNewFolder } from '@mui/icons-material';
import {
  FolderBreadcrumb,
  FolderList,
  FolderFormModal,
  ViewModeSwitch,
  ViewType,
} from '@/features/documents/components';
import { useFolders } from '@/features/documents/hooks/useFolders';
import { useDocuments } from '@/features/documents';

export default function DocumentsPage() {
  const [viewType, setViewType] = useState<ViewType>('folders');
  const [folderModalOpen, setFolderModalOpen] = useState(false);

  const {
    folders,
    isLoading,
    currentFolder,
    breadcrumbs,
    createFolder,
    navigateToFolder,
  } = useFolders();

  const { documents } = useDocuments();

  return (
    <Box sx={{ p: 3 }}>
      {/* Header avec switch */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <ViewModeSwitch
          value={viewType}
          onChange={setViewType}
          foldersCount={folders.length}
          documentsCount={documents.length}
        />
        
        {viewType === 'folders' && (
          <Button
            variant="contained"
            startIcon={<CreateNewFolder />}
            onClick={() => setFolderModalOpen(true)}
          >
            Nouveau dossier
          </Button>
        )}
      </Box>

      {/* Fil d'ariane */}
      {currentFolder && (
        <FolderBreadcrumb
          breadcrumbs={breadcrumbs}
          onNavigate={navigateToFolder}
        />
      )}

      {/* Contenu */}
      <Paper>
        {viewType === 'folders' ? (
          <FolderList
            folders={folders}
            isLoading={isLoading}
            onFolderClick={(folder) => navigateToFolder(folder.id)}
            viewMode="grid"
          />
        ) : (
          <DocumentsTable documents={documents} />
        )}
      </Paper>

      {/* Modal */}
      <FolderFormModal
        open={folderModalOpen}
        onClose={() => setFolderModalOpen(false)}
        onSubmit={createFolder}
      />
    </Box>
  );
}
```

### Exemple 2 : Ajouter un document à un dossier

```typescript
import folderService from '@/services/folderService';

async function handleAddDocumentToFolder(documentId: string, folderId: string) {
  try {
    await folderService.addDocumentToFolder({
      documentId,
      folderId,
    });
    
    setSnackbar({
      open: true,
      message: 'Document ajouté au dossier avec succès',
      severity: 'success',
    });
  } catch (error) {
    setSnackbar({
      open: true,
      message: 'Erreur lors de l\'ajout du document',
      severity: 'error',
    });
  }
}
```

### Exemple 3 : Afficher les documents d'un dossier

```typescript
import folderService from '@/services/folderService';

async function loadDocumentsInFolder(folderId: string) {
  try {
    const response = await folderService.getDocumentsByFolder(folderId);
    setDocuments(response.data);
  } catch (error) {
    console.error('Error loading documents:', error);
  }
}

// Utilisation
useEffect(() => {
  if (currentFolder) {
    loadDocumentsInFolder(currentFolder.id);
  }
}, [currentFolder]);
```

---

## 🎨 Personnalisation

### Changer le mode d'affichage (grille/liste)

```typescript
<FolderList
  folders={folders}
  viewMode="list"  // ou "grid"
  onFolderClick={handleFolderClick}
/>
```

### Désactiver certaines actions

```typescript
<FolderList
  folders={folders}
  onFolderClick={handleFolderClick}
  // Ne pas passer onEdit pour désactiver l'édition
  // Ne pas passer onDelete pour désactiver la suppression
  onCreateSubFolder={handleCreateSubFolder}
/>
```

### Personnaliser le fil d'ariane

```typescript
<FolderBreadcrumb
  breadcrumbs={breadcrumbs}
  onNavigate={navigateToFolder}
  showHome={false}  // Masquer le lien "Tous les dossiers"
/>
```

---

## 🔧 Fonctions utilitaires

### Construire une arborescence

```typescript
import folderService from '@/services/folderService';

const folders = await folderService.getAllFolders();
const tree = folderService.buildFolderTree(folders.data);

// tree contient maintenant une structure hiérarchique
// avec des propriétés "children" pour chaque dossier
```

### Trier les dossiers

```typescript
import folderService from '@/services/folderService';

const sortedFolders = folderService.sortFolders(
  folders,
  'name',      // ou 'createdAt', 'updatedAt'
  'ASC'        // ou 'DESC'
);
```

### Filtrer par nom

```typescript
import folderService from '@/services/folderService';

const filteredFolders = folderService.filterFoldersByName(
  folders,
  'finance'  // Recherche insensible à la casse
);
```

### Récupérer uniquement les dossiers racines

```typescript
import folderService from '@/services/folderService';

const rootFolders = folderService.getRootFolders(folders);
```

---

## 🎯 Bonnes pratiques

### 1. Gestion des erreurs

```typescript
const handleCreateFolder = async (data: CreateFolderRequest) => {
  try {
    await createFolder(data);
    setSnackbar({ 
      open: true, 
      message: 'Dossier créé avec succès', 
      severity: 'success' 
    });
  } catch (error: any) {
    setSnackbar({ 
      open: true, 
      message: error.message || 'Erreur lors de la création', 
      severity: 'error' 
    });
  }
};
```

### 2. Confirmation avant suppression

```typescript
const handleDeleteFolder = async (folder: Folder) => {
  const confirmed = await showConfirmDialog({
    title: 'Confirmer la suppression',
    message: `Êtes-vous sûr de vouloir supprimer "${folder.name}" ?`,
  });

  if (confirmed) {
    await deleteFolder(folder.id);
  }
};
```

### 3. Optimisation du chargement

```typescript
// Charger uniquement les sous-dossiers à la demande
const handleFolderClick = async (folder: Folder) => {
  setIsLoading(true);
  await navigateToFolder(folder.id);
  setIsLoading(false);
};
```

### 4. Cache local

```typescript
// Mettre en cache l'arborescence complète
useEffect(() => {
  if (folders.length > 0) {
    localStorage.setItem('folderTree', JSON.stringify(folders));
  }
}, [folders]);

// Charger depuis le cache au démarrage
useEffect(() => {
  const cached = localStorage.getItem('folderTree');
  if (cached) {
    setFolders(JSON.parse(cached));
  }
}, []);
```

---

## 🐛 Dépannage

### Les dossiers ne s'affichent pas

**Vérifiez :**
1. Le token JWT est valide
2. L'utilisateur a les permissions nécessaires
3. Les dossiers existent dans la base de données
4. Le `tenantId` et `companyId` sont corrects

### Erreur 404 lors de la navigation

**Cause :** Le dossier n'existe pas ou a été supprimé

**Solution :**
```typescript
try {
  await navigateToFolder(folderId);
} catch (error) {
  // Retourner à la racine si le dossier n'existe pas
  await navigateToFolder(null);
  setSnackbar({ 
    open: true, 
    message: 'Dossier introuvable', 
    severity: 'warning' 
  });
}
```

### Le fil d'ariane ne se met pas à jour

**Solution :** Assurez-vous d'appeler `navigateToFolder` et non de modifier `currentFolder` directement

```typescript
// ❌ Incorrect
setCurrentFolder(folder);

// ✅ Correct
navigateToFolder(folder.id);
```

---

## 📈 Performance

### Lazy Loading

Pour de grandes arborescences, chargez les sous-dossiers à la demande :

```typescript
const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());

const handleFolderExpand = async (folderId: string) => {
  if (!expandedFolders.has(folderId)) {
    const children = await getChildFolders(folderId);
    setExpandedFolders(prev => new Set(prev).add(folderId));
  }
};
```

### Pagination

Pour les dossiers avec beaucoup de documents :

```typescript
const [page, setPage] = useState(0);
const [rowsPerPage, setRowsPerPage] = useState(20);

const paginatedDocuments = documents.slice(
  page * rowsPerPage,
  (page + 1) * rowsPerPage
);
```

---

## 🔐 Sécurité

### Isolation automatique

Le système utilise le JWT pour isoler automatiquement les données :
- Pas besoin de passer `tenantId` ou `companyId`
- Filtrage automatique côté backend
- Protection contre l'accès non autorisé

### Validation des permissions

```typescript
const canEditFolder = (folder: Folder, userId: number) => {
  return folder.createdBy.id === userId || isAdmin();
};

// Utilisation
{canEditFolder(folder, currentUserId) && (
  <IconButton onClick={() => handleEdit(folder)}>
    <EditIcon />
  </IconButton>
)}
```

---

## 📚 Ressources

- **Documentation API :** Voir `FOLDER_API_DOCUMENTATION.md`
- **Types TypeScript :** `src/types/folder.ts`
- **Service API :** `src/services/folderService.ts`
- **Composants :** `src/features/documents/components/`

---

**Version :** 1.0.0  
**Dernière mise à jour :** 2 février 2026  
**Auteur :** Nyamoro Team
