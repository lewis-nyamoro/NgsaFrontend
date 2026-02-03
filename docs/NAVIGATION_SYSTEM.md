# Système de Navigation

Ce document explique le système de navigation implémenté dans l'application Nyamoro AI, qui permet une navigation cohérente avec les flèches du navigateur et des boutons de navigation personnalisés.

## Architecture

Le système de navigation est composé de trois éléments principaux :

### 1. Hook `useNavigationHistory`

**Emplacement :** `src/hooks/useNavigationHistory.ts`

Ce hook gère l'état de navigation et fournit des fonctions pour naviguer dans l'historique du navigateur.

```typescript
import { useNavigationHistory } from '@/hooks/useNavigationHistory';

const { canGoBack, canGoForward, goBack, goForward, navigateTo, currentPath } = useNavigationHistory();
```

**API :**
- `canGoBack: boolean` - Indique si on peut naviguer en arrière
- `canGoForward: boolean` - Indique si on peut naviguer en avant
- `currentPath: string` - Chemin actuel
- `goBack()` - Navigue en arrière dans l'historique
- `goForward()` - Navigue en avant dans l'historique
- `navigateTo(path: string)` - Navigue vers un chemin spécifique

### 2. Composant `NavigationButtons`

**Emplacement :** `src/components/common/navigation/NavigationButtons.tsx`

Affiche des boutons de navigation (flèches retour/suivant) dans le Header.

```typescript
import { NavigationButtons } from '@/components/common/navigation';

<NavigationButtons variant="compact" showLabels={false} />
```

**Props :**
- `variant?: 'default' | 'compact'` - Taille des boutons (défaut: 'default')
- `showLabels?: boolean` - Afficher les labels texte (défaut: false)

**Intégration :**
Le composant est déjà intégré dans le Header global de l'application (`src/components/layout/Header.tsx`).

### 3. Composant `PageNavigation`

**Emplacement :** `src/components/common/navigation/PageNavigation.tsx`

Affiche un fil d'Ariane (breadcrumb) avec navigation contextuelle pour les pages individuelles.

```typescript
import { PageNavigation, BreadcrumbItem } from '@/components/common/navigation';

const breadcrumbs: BreadcrumbItem[] = [
  {
    label: 'Accueil',
    path: '/dashboard',
    icon: <HomeIcon fontSize="small" />,
  },
  {
    label: 'GED',
    path: '/ged/documents',
  },
  {
    label: 'Mon Dossier', // Dernier élément = page actuelle (pas de path)
  },
];

<PageNavigation
  breadcrumbs={breadcrumbs}
  showBackButton={true}
  onBack={() => {
    // Logique personnalisée de retour
  }}
/>
```

**Props :**
- `breadcrumbs: BreadcrumbItem[]` - Liste des éléments du fil d'Ariane
- `showBackButton?: boolean` - Afficher le bouton retour (défaut: true)
- `onBack?: () => void` - Callback personnalisé pour le bouton retour (optionnel)

**Interface `BreadcrumbItem` :**
```typescript
interface BreadcrumbItem {
  label: string;        // Texte affiché
  path?: string;        // Chemin de navigation (optionnel pour le dernier élément)
  icon?: React.ReactNode; // Icône optionnelle
}
```

## Utilisation dans les pages

### Exemple : Page GED

La page GED (`app/(protected)/ged/documents/page.tsx`) utilise `PageNavigation` pour afficher un fil d'Ariane contextuel :

```typescript
<PageNavigation
  breadcrumbs={[
    {
      label: 'Accueil',
      path: '/dashboard',
      icon: <Home fontSize="small" />,
    },
    {
      label: 'GED',
      path: '/ged/documents',
    },
    ...(currentFolder
      ? [
          {
            label: currentFolder.name,
          },
        ]
      : []),
  ]}
  showBackButton={!!currentFolder}
  onBack={() => {
    if (currentFolder?.parentId) {
      const parentFolder = folders.find(f => f.id === currentFolder.parentId);
      if (parentFolder) {
        handleFolderClick(parentFolder);
      } else {
        setCurrentFolder(null);
      }
    } else {
      setCurrentFolder(null);
    }
  }}
/>
```

### Ajouter la navigation à une nouvelle page

1. **Importer le composant :**
```typescript
import { PageNavigation, BreadcrumbItem } from '@/components/common/navigation';
```

2. **Définir les breadcrumbs :**
```typescript
const breadcrumbs: BreadcrumbItem[] = [
  { label: 'Accueil', path: '/dashboard', icon: <HomeIcon /> },
  { label: 'Ma Section', path: '/ma-section' },
  { label: 'Page Actuelle' }, // Pas de path pour la page actuelle
];
```

3. **Ajouter le composant dans le JSX :**
```typescript
<PageNavigation breadcrumbs={breadcrumbs} />
```

## Cohérence avec le navigateur

Le système utilise l'API History du navigateur via Next.js Router :
- `router.back()` pour naviguer en arrière
- `router.forward()` pour naviguer en avant
- `router.push(path)` pour naviguer vers une route

Les flèches du navigateur (← →) fonctionnent automatiquement et de manière cohérente avec les boutons de navigation de l'application.

## Bonnes pratiques

1. **Toujours définir un fil d'Ariane** pour les pages avec hiérarchie
2. **Le dernier élément du breadcrumb** ne doit pas avoir de `path` (c'est la page actuelle)
3. **Utiliser des icônes** pour le premier élément (Accueil) pour une meilleure UX
4. **Fournir un callback `onBack` personnalisé** si la navigation nécessite une logique spécifique (ex: fermer un dossier)
5. **Tester la navigation** avec les flèches du navigateur pour vérifier la cohérence

## Améliorations futures

- Support de la navigation forward dans Next.js (actuellement désactivé)
- Historique de navigation persistant entre les sessions
- Raccourcis clavier (Alt+← et Alt+→)
- Animation de transition entre les pages
