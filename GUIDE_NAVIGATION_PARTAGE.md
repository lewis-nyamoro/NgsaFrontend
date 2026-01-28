# 🎯 Guide de Navigation - Partage de Documents

## Vue d'ensemble

Ce guide explique **où cliquer** dans l'interface pour effectuer les actions de partage et visualisation de documents.

---

## 📤 1. Comment Faire un Partage de Document

### Option A: Depuis la Liste de Documents (Page GED)

#### Étape 1: Accéder à la page des documents
```
Navigation: Menu > GED > Documents
URL: /ged/documents
```

#### Étape 2: Localiser le document à partager

Dans la liste/grille de documents, chaque document a des **boutons d'action** :

```
┌─────────────────────────────────────────┐
│  📄 Mon Document.pdf                    │
│  Catégorie: Rapport | 2.5 MB           │
│                                         │
│  [👁️ Voir] [✏️ Éditer] [🗑️ Suppr] [📤 Partager] │
└─────────────────────────────────────────┘
```

#### Étape 3: Cliquer sur le bouton "Partager" (icône 📤)

**Emplacement du bouton:**
- Dans la **card du document** (vue grille)
- Dans la **ligne du tableau** (vue liste)
- Dans le **menu contextuel** (clic droit sur le document)

#### Étape 4: Le modal de partage s'ouvre

```
┌─────────────────────────────────────────────┐
│  📤 Partager le document                    │
│  Mon Document.pdf                           │
├─────────────────────────────────────────────┤
│                                             │
│  📋 Informations du document                │
│  Type: PDF | Catégorie: Rapport            │
│                                             │
│  ┌─────────────┬──────────────┐            │
│  │ 👥 Équipes  │ 👤 Utilisateurs │          │
│  └─────────────┴──────────────┘            │
│                                             │
│  🔍 Rechercher une équipe...                │
│  ┌─────────────────────────────┐           │
│  │ Sélectionner une équipe ▼   │           │
│  └─────────────────────────────┘           │
│                                             │
│  [📤 Partager avec l'équipe]                │
│                                             │
│  Partagé avec (2):                          │
│  • 👥 Marketing (5 membres)    [🗑️]        │
│  • 👤 Jean Kouassi             [🗑️]        │
│                                             │
│  [Fermer]                                   │
└─────────────────────────────────────────────┘
```

#### Étape 5: Sélectionner l'équipe ou l'utilisateur

**Pour partager avec une équipe:**
1. Rester sur l'onglet "👥 Équipes"
2. Cliquer dans le champ "Sélectionner une équipe"
3. Choisir l'équipe dans la liste déroulante
4. Cliquer sur "📤 Partager avec l'équipe"

**Pour partager avec un utilisateur:**
1. Cliquer sur l'onglet "👤 Utilisateurs"
2. Cliquer dans le champ "Sélectionner un utilisateur"
3. Choisir l'utilisateur dans la liste
4. Cliquer sur "📤 Partager avec l'utilisateur"

---

### Option B: Depuis la Page de Détails du Document

#### Étape 1: Ouvrir le document
Cliquer sur un document pour ouvrir la vue détaillée

#### Étape 2: Cliquer sur le bouton "Partager"
En haut à droite de la modal de visualisation :

```
┌─────────────────────────────────────────────┐
│  📄 Détails du Document    [📤] [⬇️] [✏️] [✖️] │
├─────────────────────────────────────────────┤
│                                             │
│  [Aperçu du document]                       │
│                                             │
└─────────────────────────────────────────────┘
```

Le bouton **[📤]** ouvre le modal de partage.

---

## 👀 2. Comment Voir les Documents Partagés avec une Équipe

### Méthode 1: Page Dédiée "Documents Partagés"

#### Navigation:
```
Menu Principal > GED > Documents Partagés
URL: /ged/shared
```

#### Interface:

```
┌─────────────────────────────────────────────────────┐
│  📤 Documents Partagés                              │
│  Consultez les documents partagés avec vos équipes  │
├─────────────────────────────────────────────────────┤
│  ┌──────────────┬─────────────────┬──────────────┐ │
│  │ 👥 Par Équipe│ 👤 Par Utilisateur│ 🏢 Par Dép. │ │
│  └──────────────┴─────────────────┴──────────────┘ │
├─────────────────────────────────────────────────────┤
│  Sélectionner une équipe:                           │
│  [Marketing (12)] [Finance (8)] [RH (4)] [IT (6)]  │
│                     ↑ Cliquer sur un chip           │
├─────────────────────────────────────────────────────┤
│  📊 Marketing - 15 documents partagés               │
│  ✅ 12 traités par IA | ⚠️ 3 échéances proches     │
├─────────────────────────────────────────────────────┤
│  Documents:                                         │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐              │
│  │ Doc1 │ │ Doc2 │ │ Doc3 │ │ Doc4 │              │
│  │ PDF  │ │ DOCX │ │ XLSX │ │ PDF  │              │
│  │[Voir]│ │[Voir]│ │[Voir]│ │[Voir]│              │
│  └──────┘ └──────┘ └──────┘ └──────┘              │
└─────────────────────────────────────────────────────┘
```

#### Actions disponibles:
1. **Cliquer sur un chip d'équipe** → Change l'équipe affichée
2. **Cliquer sur "Voir"** → Ouvre le document en détail
3. **Cliquer sur l'icône téléchargement** → Télécharge le document

---

### Méthode 2: Depuis le Dashboard

Si vous avez un dashboard personnalisé, ajoutez le widget "Documents Partagés":

```
┌─────────────────────────────────────┐
│  📤 Mes Documents Partagés          │
├─────────────────────────────────────┤
│  👥 Marketing: 15 documents         │
│  👥 Finance: 8 documents            │
│  👥 RH: 4 documents                 │
│                                     │
│  [Voir tous les documents →]        │
│         ↑ Cliquer ici               │
└─────────────────────────────────────┘
```

---

## 👤 3. Comment Voir les Documents Partagés avec un Utilisateur Spécifique

### Depuis la Page "Documents Partagés"

#### Étape 1: Accéder à la page
```
URL: /ged/shared
```

#### Étape 2: Cliquer sur l'onglet "👤 Par Utilisateur"

```
┌─────────────────────────────────────────────┐
│  ┌──────────────┬─────────────────┬────────┐│
│  │ 👥 Par Équipe│ 👤 Par Utilisateur│ 🏢 Dép.││
│  │              │      ← ACTIF    │        ││
│  └──────────────┴─────────────────┴────────┘│
├─────────────────────────────────────────────┤
│  🔍 Rechercher un utilisateur...            │
│  ┌─────────────────────────────────────┐   │
│  │ Jean Kouassi                    [✖️] │   │
│  └─────────────────────────────────────┘   │
├─────────────────────────────────────────────┤
│  📊 Documents partagés avec Jean Kouassi    │
│  5 documents | Dernière activité: Hier      │
├─────────────────────────────────────────────┤
│  ┌──────┐ ┌──────┐ ┌──────┐                │
│  │ Doc1 │ │ Doc2 │ │ Doc3 │                │
│  └──────┘ └──────┘ └──────┘                │
└─────────────────────────────────────────────┘
```

#### Étape 3: Sélectionner l'utilisateur
- Taper le nom dans la barre de recherche
- Ou sélectionner dans la liste déroulante

---

## 🎯 Intégration dans les Pages Existantes

### Ajouter le Bouton de Partage dans DocumentsTable

```tsx
// Dans app/(protected)/ged/documents/page.tsx

import { useState } from 'react';
import { EnhancedDocumentShareModal } from '@/features/documents/components';
import { IconButton, Tooltip } from '@mui/material';
import { Share } from '@mui/icons-material';

// Dans le rendu de chaque ligne/card de document:
<Tooltip title="Partager">
  <IconButton 
    onClick={(e) => {
      e.stopPropagation(); // Empêche l'ouverture du document
      setSelectedDoc(document);
      setShareModalOpen(true);
    }}
  >
    <Share />
  </IconButton>
</Tooltip>

// Modal de partage
{selectedDoc && (
  <EnhancedDocumentShareModal
    open={shareModalOpen}
    onClose={() => setShareModalOpen(false)}
    document={selectedDoc}
    companyId={companyId}
    token={token}
    onShareSuccess={() => {
      // Afficher une notification de succès
      setSnackbarMessage('Document partagé avec succès');
      setSnackbarOpen(true);
    }}
  />
)}
```

---

### Ajouter le Lien "Documents Partagés" dans le Menu GED

```tsx
// Dans votre composant de navigation/sidebar

import { Share } from '@mui/icons-material';
import { useRouter } from 'next/navigation';

function GEDMenu() {
  const router = useRouter();
  
  return (
    <List>
      <ListItem button onClick={() => router.push('/ged/documents')}>
        <ListItemIcon><Folder /></ListItemIcon>
        <ListItemText primary="Mes Documents" />
      </ListItem>
      
      <ListItem button onClick={() => router.push('/ged/shared')}>
        <ListItemIcon><Share /></ListItemIcon>
        <ListItemText primary="Documents Partagés" />
      </ListItem>
      
      <ListItem button onClick={() => router.push('/ged/courriers')}>
        <ListItemIcon><Email /></ListItemIcon>
        <ListItemText primary="Courriers" />
      </ListItem>
    </List>
  );
}
```

---

## 🎨 Exemple Complet: Page Documents avec Partage

```tsx
'use client';

import { useState } from 'react';
import { useSelector } from 'react-redux';
import {
  Box,
  Container,
  Typography,
  IconButton,
  Tooltip,
  Snackbar,
  Alert,
} from '@mui/material';
import { Share, Visibility, Download } from '@mui/icons-material';
import { EnhancedDocumentShareModal } from '@/features/documents/components';

export default function DocumentsPage() {
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  
  const token = useSelector((state) => state.auth.token);
  const companyId = useSelector((state) => state.auth.user?.companyId);

  const handleShareClick = (document) => {
    setSelectedDoc(document);
    setShareModalOpen(true);
  };

  const handleShareSuccess = () => {
    setSnackbarMessage('✅ Document partagé avec succès');
    setSnackbarOpen(true);
    setShareModalOpen(false);
  };

  return (
    <Container maxWidth="xl">
      <Typography variant="h4" sx={{ mb: 3 }}>
        Mes Documents
      </Typography>

      {/* Liste des documents */}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 2 }}>
        {documents.map((doc) => (
          <Box key={doc.id} sx={{ border: '1px solid #ddd', borderRadius: 2, p: 2 }}>
            <Typography variant="h6">{doc.fileName}</Typography>
            <Typography variant="body2" color="text.secondary">
              {doc.category} | {(doc.fileSize / 1024 / 1024).toFixed(2)} MB
            </Typography>
            
            {/* Boutons d'action */}
            <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
              <Tooltip title="Voir">
                <IconButton size="small">
                  <Visibility />
                </IconButton>
              </Tooltip>
              
              <Tooltip title="Télécharger">
                <IconButton size="small">
                  <Download />
                </IconButton>
              </Tooltip>
              
              {/* BOUTON DE PARTAGE - CLIQUER ICI */}
              <Tooltip title="Partager">
                <IconButton 
                  size="small" 
                  color="primary"
                  onClick={() => handleShareClick(doc)}
                >
                  <Share />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
        ))}
      </Box>

      {/* Modal de partage */}
      {selectedDoc && (
        <EnhancedDocumentShareModal
          open={shareModalOpen}
          onClose={() => setShareModalOpen(false)}
          document={selectedDoc}
          companyId={companyId}
          token={token}
          onShareSuccess={handleShareSuccess}
        />
      )}

      {/* Notification de succès */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity="success" onClose={() => setSnackbarOpen(false)}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Container>
  );
}
```

---

## 🗺️ Plan de Navigation Complet

```
Application NYAMORO
│
├─ 🏠 Dashboard
│  └─ Widget "Documents Partagés" → Clic → /ged/shared
│
├─ 📁 GED
│  ├─ 📄 Documents (/ged/documents)
│  │  ├─ Card Document
│  │  │  └─ Bouton [📤 Partager] → Ouvre Modal de Partage
│  │  │     ├─ Onglet "👥 Équipes"
│  │  │     │  └─ Sélectionner équipe → Bouton "Partager"
│  │  │     └─ Onglet "👤 Utilisateurs"
│  │  │        └─ Sélectionner utilisateur → Bouton "Partager"
│  │  │
│  │  └─ Clic sur document → Modal Détails
│  │     └─ Bouton [📤] en haut → Ouvre Modal de Partage
│  │
│  ├─ 📤 Documents Partagés (/ged/shared)
│  │  ├─ Onglet "👥 Par Équipe"
│  │  │  ├─ Chips d'équipes → Clic pour changer d'équipe
│  │  │  └─ Grille de documents → Clic pour voir détails
│  │  │
│  │  ├─ Onglet "👤 Par Utilisateur"
│  │  │  ├─ Recherche utilisateur
│  │  │  └─ Liste des documents partagés
│  │  │
│  │  └─ Onglet "🏢 Par Département"
│  │     └─ (À venir)
│  │
│  └─ 📧 Courriers (/ged/courriers)
│
└─ ⚙️ Paramètres
```

---

## 🎯 Résumé des Clics Importants

| Action | Où Cliquer | Résultat |
|--------|------------|----------|
| **Partager un document** | Bouton [📤] sur la card du document | Ouvre le modal de partage |
| **Choisir une équipe** | Onglet "👥 Équipes" → Sélectionner dans la liste | Prépare le partage avec l'équipe |
| **Valider le partage** | Bouton "📤 Partager avec l'équipe" | Document partagé ✅ |
| **Voir documents d'une équipe** | Menu GED → Documents Partagés → Chip de l'équipe | Affiche les documents de l'équipe |
| **Voir détails d'un document** | Clic sur la card du document | Ouvre la modal de détails |
| **Télécharger** | Icône [⬇️] sur la card | Télécharge le fichier |

---

## 📱 Navigation Mobile

Sur mobile, les boutons sont adaptés:

```
┌─────────────────────┐
│  📄 Document.pdf    │
│  Rapport | 2.5 MB  │
│                     │
│  [👁️] [⬇️] [📤] [⋮] │
│   ↑   ↑   ↑   ↑    │
│  Voir DL Share Menu│
└─────────────────────┘
```

Le bouton [📤] reste accessible et ouvre le même modal de partage.

---

## 🆘 Dépannage

### "Je ne vois pas le bouton de partage"
✅ Vérifiez que vous avez les permissions nécessaires
✅ Le bouton peut être dans le menu contextuel (⋮)

### "Le modal ne s'ouvre pas"
✅ Vérifiez la console pour les erreurs
✅ Assurez-vous que le token est valide

### "Je ne vois pas les équipes"
✅ Vérifiez que votre companyId est correct
✅ Assurez-vous d'avoir au moins une équipe créée

---

**Dernière mise à jour: 26 Janvier 2026**
