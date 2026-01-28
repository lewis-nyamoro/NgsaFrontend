# 📖 Guide d'Affichage du Partage par Équipe

## 🎯 Objectif

Ce guide explique comment afficher et utiliser le système de partage de documents par équipe dans l'application NYAMORO.

---

## 🚀 Méthode 1: Page Dédiée (Recommandée)

### Accès Direct via l'URL

La page dédiée est accessible à l'adresse:
```
/ged/shared
```

### Navigation depuis le Menu GED

Ajoutez un lien dans votre menu de navigation GED:

```tsx
import { Share } from '@mui/icons-material';
import { useRouter } from 'next/navigation';

function GEDMenu() {
  const router = useRouter();
  
  return (
    <MenuItem onClick={() => router.push('/ged/shared')}>
      <ListItemIcon>
        <Share />
      </ListItemIcon>
      <ListItemText>Documents Partagés</ListItemText>
    </MenuItem>
  );
}
```

### Fonctionnalités de la Page

La page `/ged/shared` offre:

1. **Sélection d'équipe** - Chips cliquables pour changer d'équipe
2. **Visualisation des documents** - Grille responsive avec toutes les métadonnées
3. **Statistiques** - Nombre de documents, traités IA, échéances proches
4. **Actions** - Consulter, télécharger chaque document
5. **Modal de détails** - Clic sur un document pour voir tous les détails

---

## 🔧 Méthode 2: Intégration dans une Page Existante

### Utilisation du Composant TeamSharedDocumentsView

```tsx
'use client';

import { useState } from 'react';
import { useSelector } from 'react-redux';
import { TeamSharedDocumentsView } from '@/features/documents/components';
import { Box, Typography, Paper } from '@mui/material';

export default function MyPage() {
  const [selectedTeamId, setSelectedTeamId] = useState('fbbca005-e6f5-4a61-b398-d6662517f6be');
  
  // Récupérer les infos d'authentification
  const token = useSelector((state) => state.auth.token);
  const companyId = useSelector((state) => state.auth.user?.companyId);

  const handleDocumentClick = (document) => {
    console.log('Document cliqué:', document);
    // Ouvrir un modal, naviguer vers une page de détails, etc.
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3 }}>
        Documents de l'Équipe Marketing
      </Typography>

      <TeamSharedDocumentsView
        teamId={selectedTeamId}
        teamName="Équipe Marketing"
        companyId={companyId}
        token={token}
        onDocumentClick={handleDocumentClick}
      />
    </Box>
  );
}
```

---

## 🎨 Méthode 3: Modal de Partage dans une Liste de Documents

### Ajout du Bouton de Partage

```tsx
'use client';

import { useState } from 'react';
import { useSelector } from 'react-redux';
import { EnhancedDocumentShareModal } from '@/features/documents/components';
import { IconButton, Tooltip } from '@mui/material';
import { Share } from '@mui/icons-material';

export default function DocumentListItem({ document }) {
  const [shareModalOpen, setShareModalOpen] = useState(false);
  
  const token = useSelector((state) => state.auth.token);
  const companyId = useSelector((state) => state.auth.user?.companyId);

  return (
    <>
      <Tooltip title="Partager">
        <IconButton onClick={() => setShareModalOpen(true)}>
          <Share />
        </IconButton>
      </Tooltip>

      <EnhancedDocumentShareModal
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        document={document}
        companyId={companyId}
        token={token}
        onShareSuccess={() => {
          console.log('Document partagé avec succès');
          // Rafraîchir la liste, afficher une notification, etc.
        }}
      />
    </>
  );
}
```

---

## 📊 Méthode 4: Dashboard avec Statistiques

### Affichage des Documents Récemment Partagés

```tsx
'use client';

import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { getTeamSharedDocuments } from '@/services/documentShareService';
import { Box, Typography, Card, CardContent, Grid, Chip } from '@mui/material';
import { Groups, Description } from '@mui/icons-material';

export default function SharedDocumentsDashboard() {
  const [teams, setTeams] = useState([]);
  const [stats, setStats] = useState({});
  
  const token = useSelector((state) => state.auth.token);
  const companyId = useSelector((state) => state.auth.user?.companyId);

  useEffect(() => {
    loadTeamsStats();
  }, []);

  const loadTeamsStats = async () => {
    // Charger les statistiques pour chaque équipe
    const myTeams = [
      { id: 'team-1', name: 'Marketing' },
      { id: 'team-2', name: 'Finance' },
      { id: 'team-3', name: 'RH' },
    ];

    const statsPromises = myTeams.map(async (team) => {
      try {
        const response = await getTeamSharedDocuments(team.id, { companyId, token });
        return {
          teamId: team.id,
          teamName: team.name,
          documentCount: response.totalDocuments,
        };
      } catch (error) {
        return {
          teamId: team.id,
          teamName: team.name,
          documentCount: 0,
        };
      }
    });

    const results = await Promise.all(statsPromises);
    setStats(results);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" sx={{ mb: 3 }}>
        Documents Partagés par Équipe
      </Typography>

      <Grid container spacing={2}>
        {stats.map((stat) => (
          <Grid item xs={12} sm={6} md={4} key={stat.teamId}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Groups color="primary" />
                  <Typography variant="h6">{stat.teamName}</Typography>
                </Box>
                <Chip
                  icon={<Description />}
                  label={`${stat.documentCount} document${stat.documentCount > 1 ? 's' : ''}`}
                  color="primary"
                />
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
```

---

## 🔐 Configuration de l'Authentification

### Récupération du Token et CompanyId

#### Option 1: Redux Store (Recommandé)

```tsx
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

function MyComponent() {
  const token = useSelector((state: RootState) => state.auth.token);
  const companyId = useSelector((state: RootState) => state.auth.user?.companyId);
  
  // Utiliser token et companyId
}
```

#### Option 2: Context API

```tsx
import { useAuth } from '@/contexts/AuthContext';

function MyComponent() {
  const { token, user } = useAuth();
  const companyId = user?.companyId;
  
  // Utiliser token et companyId
}
```

#### Option 3: Cookies/LocalStorage

```tsx
function MyComponent() {
  const token = localStorage.getItem('authToken');
  const companyId = localStorage.getItem('companyId');
  
  // Utiliser token et companyId
}
```

---

## 📡 Endpoints API Utilisés

### 1. Récupérer les Équipes

```bash
GET /teams?companyId={companyId}&page=0&size=20
```

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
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
    }
  ],
  "page": 0,
  "size": 20,
  "totalElements": 4,
  "totalPages": 1,
  "first": true,
  "last": true,
  "hasNext": false,
  "hasPrevious": false
}
```

### 2. Récupérer les Documents Partagés avec une Équipe

```bash
GET /documents/share/teams/{teamId}?companyId={companyId}
```

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Réponse:**
```json
{
  "documents": [...],
  "totalDocuments": 5,
  "success": true,
  "teamId": "fbbca005-e6f5-4a61-b398-d6662517f6be"
}
```

### 3. Partager un Document avec une Équipe

```bash
POST /documents/{documentId}/share/team/{teamId}?companyId={companyId}
```

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Réponse:**
```json
{
  "success": true,
  "message": "Document partagé avec succès"
}
```

---

## 🎨 Personnalisation de l'Affichage

### Modifier les Couleurs

```tsx
import { TeamSharedDocumentsView } from '@/features/documents/components';
import { ThemeProvider, createTheme } from '@mui/material';

const customTheme = createTheme({
  palette: {
    primary: {
      main: '#YOUR_COLOR',
    },
  },
});

function MyPage() {
  return (
    <ThemeProvider theme={customTheme}>
      <TeamSharedDocumentsView {...props} />
    </ThemeProvider>
  );
}
```

### Modifier le Nombre de Colonnes

Le composant est responsive par défaut:
- Mobile (xs): 1 colonne
- Tablette (sm): 2 colonnes
- Desktop (md): 3 colonnes
- Large (lg): 4 colonnes

Pour forcer un nombre de colonnes:

```tsx
// Dans TeamSharedDocumentsView.tsx, modifier:
<Grid item xs={12} sm={6} md={4} lg={3}>
// En:
<Grid item xs={12} sm={12} md={6} lg={4}> // 2 colonnes max
```

---

## 🔍 Filtrage et Recherche

### Ajouter un Filtre par Pertinence

```tsx
import { useState } from 'react';
import { TeamSharedDocumentsView } from '@/features/documents/components';
import { Box, ToggleButtonGroup, ToggleButton } from '@mui/material';

function FilteredTeamView() {
  const [pertinenceFilter, setPertinenceFilter] = useState('ALL');
  
  return (
    <Box>
      <ToggleButtonGroup
        value={pertinenceFilter}
        exclusive
        onChange={(e, value) => setPertinenceFilter(value)}
        sx={{ mb: 2 }}
      >
        <ToggleButton value="ALL">Tous</ToggleButton>
        <ToggleButton value="CRITICAL">Critique</ToggleButton>
        <ToggleButton value="HIGH">Haute</ToggleButton>
        <ToggleButton value="MEDIUM">Moyenne</ToggleButton>
        <ToggleButton value="LOW">Basse</ToggleButton>
      </ToggleButtonGroup>

      <TeamSharedDocumentsView
        {...props}
        // Passer le filtre comme prop si le composant le supporte
      />
    </Box>
  );
}
```

---

## 🚨 Gestion des Erreurs

### Affichage des Erreurs

```tsx
import { useState } from 'react';
import { Alert, Snackbar } from '@mui/material';

function MyPage() {
  const [error, setError] = useState(null);

  const handleShareSuccess = () => {
    setError(null);
    // Succès
  };

  const handleShareError = (err) => {
    setError(err.message);
  };

  return (
    <>
      {/* Votre contenu */}
      
      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={() => setError(null)}
      >
        <Alert severity="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      </Snackbar>
    </>
  );
}
```

---

## 📱 Responsive Design

Le système est entièrement responsive:

### Mobile (< 600px)
- 1 colonne de documents
- Menu hamburger pour la navigation
- Cards compactes

### Tablette (600px - 960px)
- 2 colonnes de documents
- Navigation par tabs
- Cards moyennes

### Desktop (> 960px)
- 3-4 colonnes de documents
- Navigation complète
- Cards détaillées

---

## ⚡ Optimisation des Performances

### Lazy Loading des Équipes

```tsx
import { useState, useEffect } from 'react';
import { getAvailableTeams } from '@/services/documentShareService';

function TeamSelector() {
  const [teams, setTeams] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const loadMoreTeams = async () => {
    const response = await getAvailableTeams({ companyId, token }, page, 20);
    setTeams([...teams, ...response.content]);
    setHasMore(response.hasNext);
    setPage(page + 1);
  };

  return (
    // Affichage avec bouton "Charger plus"
  );
}
```

### Mise en Cache

```tsx
import { useQuery } from '@tanstack/react-query';

function MyComponent() {
  const { data, isLoading } = useQuery({
    queryKey: ['teamDocuments', teamId],
    queryFn: () => getTeamSharedDocuments(teamId, { companyId, token }),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
```

---

## 🎯 Cas d'Usage Courants

### 1. Afficher les Documents d'une Équipe Spécifique

```tsx
<TeamSharedDocumentsView
  teamId="fbbca005-e6f5-4a61-b398-d6662517f6be"
  teamName="Marketing"
  companyId={companyId}
  token={token}
/>
```

### 2. Permettre le Partage depuis une Liste

```tsx
<EnhancedDocumentShareModal
  open={modalOpen}
  onClose={() => setModalOpen(false)}
  document={selectedDocument}
  companyId={companyId}
  token={token}
/>
```

### 3. Afficher un Dashboard Multi-Équipes

```tsx
{myTeams.map(team => (
  <TeamSharedDocumentsView
    key={team.id}
    teamId={team.id}
    teamName={team.name}
    companyId={companyId}
    token={token}
  />
))}
```

---

## 📚 Ressources Supplémentaires

- **Documentation API**: `INTEGRATION_PARTAGE_EQUIPE.md`
- **Types TypeScript**: `src/types/document.ts`
- **Service API**: `src/services/documentShareService.ts`
- **Composants**: `src/features/documents/components/`

---

## 🆘 Support

En cas de problème:

1. Vérifier que le token est valide
2. Vérifier que le companyId est correct
3. Consulter la console pour les erreurs réseau
4. Vérifier les permissions de l'utilisateur

---

**Dernière mise à jour: 26 Janvier 2026**
