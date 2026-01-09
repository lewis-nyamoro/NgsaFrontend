# 🏗️ Architecture Frontend NGSA

## Vue d'ensemble

Ce document décrit l'architecture frontend de l'application NGSA, basée sur les meilleures pratiques de développement React/Next.js.

## 📁 Structure des dossiers

```
src/
├── core/                    # 🔧 Fonctionnalités fondamentales
│   ├── api/                 # Client API et endpoints
│   │   ├── client.ts        # Configuration Axios avec interceptors
│   │   ├── endpoints.ts     # Définition des endpoints API
│   │   └── index.ts
│   ├── constants/           # Constantes globales
│   │   └── index.ts         # Config app, routes, messages, etc.
│   ├── hooks/               # Hooks réutilisables
│   │   ├── useApi.ts        # Hooks React Query (CRUD, pagination)
│   │   ├── useDebounce.ts   # Debounce et throttle
│   │   ├── useDisclosure.ts # Gestion modals/drawers
│   │   ├── useLocalStorage.ts
│   │   ├── useTable.ts      # État des tables
│   │   └── index.ts
│   ├── types/               # Types TypeScript
│   │   ├── common.ts        # Types communs (pagination, etc.)
│   │   ├── entities.ts      # Entités métier (Employee, Task, etc.)
│   │   └── index.ts
│   ├── utils/               # Utilitaires
│   │   ├── format.ts        # Formatage (dates, nombres, etc.)
│   │   ├── validation.ts    # Validation
│   │   ├── helpers.ts       # Helpers généraux
│   │   └── index.ts
│   └── index.ts             # Export centralisé
│
├── components/              # 🧩 Composants React
│   ├── common/              # Composants réutilisables (UI Kit)
│   │   ├── cards/           # Cartes
│   │   ├── feedback/        # Snackbars, alerts, loaders
│   │   ├── forms/           # Inputs, selects, etc.
│   │   ├── layout/          # PageContainer, PageHeader
│   │   ├── modals/          # Modals génériques
│   │   ├── tables/          # Tables, DataGrid
│   │   └── index.ts
│   ├── features/            # Composants par fonctionnalité
│   │   ├── courriers/       # Composants courriers
│   │   ├── employees/       # Composants employés
│   │   ├── tasks/           # Composants tâches
│   │   ├── my-business/     # Composants My Business
│   │   └── index.ts
│   └── layout/              # Composants de layout
│       ├── Header.tsx
│       ├── Sidebar.tsx
│       └── Footer.tsx
│
├── hooks/                   # 🪝 Hooks spécifiques à l'app
│   ├── useAuth.ts           # Authentification
│   ├── useDashboard.ts      # Dashboard
│   └── index.ts
│
├── providers/               # 🔌 Context Providers
│   └── Providers.tsx        # Redux, React Query, Theme
│
├── services/                # 🌐 Services API (legacy)
│   └── ...
│
├── store/                   # 📦 Redux Store
│   ├── slices/
│   │   ├── authSlice.ts
│   │   ├── tenantSlice.ts
│   │   └── notificationsSlice.ts
│   ├── hooks.ts             # useAppSelector, useAppDispatch
│   └── index.ts
│
├── theme/                   # 🎨 Configuration MUI Theme
│   └── index.ts
│
└── lib/                     # 📚 Configuration externe
    └── config.ts
```

## 🎯 Principes d'architecture

### 1. Séparation des responsabilités

- **Core**: Fonctionnalités indépendantes du métier
- **Features**: Logique métier par domaine
- **Components**: UI pure et réutilisable

### 2. Colocation

Les fichiers liés sont regroupés ensemble:
```
features/employees/
├── types.ts           # Types spécifiques
├── data.ts            # Données mock/constantes
├── EmployeeCard.tsx   # Composants
├── EmployeeForm.tsx
├── EmployeeTable.tsx
└── index.ts           # Barrel export
```

### 3. Barrel Exports

Chaque dossier a un `index.ts` pour des imports propres:
```typescript
// ❌ Éviter
import { Employee } from '@/components/features/employees/types';

// ✅ Préférer
import { Employee } from '@/components/features/employees';
```

## 🔧 Conventions de code

### Nommage

| Type | Convention | Exemple |
|------|------------|---------|
| Composants | PascalCase | `EmployeeCard.tsx` |
| Hooks | camelCase avec `use` | `useEmployees.ts` |
| Types/Interfaces | PascalCase | `Employee`, `EmployeeCreate` |
| Constantes | SCREAMING_SNAKE_CASE | `API_CONFIG`, `ROUTES` |
| Fonctions utilitaires | camelCase | `formatDate`, `validateEmail` |

### Structure d'un composant

```typescript
'use client';

// 1. Imports externes
import { useState, useCallback } from 'react';
import { Box, Typography } from '@mui/material';

// 2. Imports internes
import { useDisclosure } from '@/core';
import { Employee } from './types';

// 3. Types locaux
interface EmployeeCardProps {
  employee: Employee;
  onEdit?: (employee: Employee) => void;
}

// 4. Composant
export function EmployeeCard({ employee, onEdit }: EmployeeCardProps) {
  // Hooks
  const [isHovered, setIsHovered] = useState(false);
  
  // Handlers
  const handleEdit = useCallback(() => {
    onEdit?.(employee);
  }, [employee, onEdit]);
  
  // Render
  return (
    <Box>
      {/* ... */}
    </Box>
  );
}
```

### Validation avec Zod

```typescript
import { z } from 'zod';

// Schéma de validation
export const EmployeeSchema = z.object({
  firstName: z.string().min(1, 'Le prénom est requis'),
  lastName: z.string().min(1, 'Le nom est requis'),
  email: z.string().email('Email invalide'),
});

// Type inféré
export type Employee = z.infer<typeof EmployeeSchema>;

// Schéma pour création (sans id)
export const EmployeeCreateSchema = EmployeeSchema.omit({ id: true });
export type EmployeeCreate = z.infer<typeof EmployeeCreateSchema>;
```

## 🔄 Gestion des données

### React Query pour le fetching

```typescript
import { useApiQuery, useCrud, QUERY_KEYS } from '@/core';

// Query simple
const { data, isLoading } = useApiQuery<Employee[]>(
  QUERY_KEYS.employees,
  API_ENDPOINTS.hr.employees.list
);

// CRUD complet avec optimistic updates
const {
  data: employees,
  create,
  update,
  remove,
  isLoading,
} = useCrud<Employee>({
  baseUrl: API_ENDPOINTS.hr.employees.list,
  queryKey: QUERY_KEYS.employees,
  onCreateSuccess: () => showSuccess('Employé créé'),
});
```

### Redux pour l'état global

Utilisé uniquement pour:
- **Auth**: État d'authentification
- **Tenant**: Configuration multi-tenant
- **Notifications**: Notifications temps réel

```typescript
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { logout } from '@/store/slices/authSlice';

const user = useAppSelector((state) => state.auth.user);
const dispatch = useAppDispatch();

dispatch(logout());
```

## 🎨 Design System

### Couleurs principales

```typescript
const STATUS_COLORS = {
  success: '#099F69',  // Vert
  warning: '#F68D2A',  // Orange
  error: '#D02241',    // Rouge
  info: '#3385F0',     // Bleu
  purple: '#A641FA',   // Violet
  cyan: '#0DA6D6',     // Cyan
};
```

### Composants communs

| Composant | Usage |
|-----------|-------|
| `PageContainer` | Wrapper de page avec padding |
| `PageHeader` | Titre + actions de page |
| `AppSnackbar` | Notifications toast |
| `ConfirmDialog` | Confirmation d'action |
| `DataTable` | Table avec tri/pagination |
| `FormModal` | Modal avec formulaire |

## 📝 Bonnes pratiques

### 1. Éviter les props drilling

```typescript
// ❌ Éviter
<Parent data={data}>
  <Child data={data}>
    <GrandChild data={data} />
  </Child>
</Parent>

// ✅ Utiliser Context ou composition
<DataProvider data={data}>
  <Parent>
    <Child>
      <GrandChild />
    </Child>
  </Parent>
</DataProvider>
```

### 2. Mémoisation appropriée

```typescript
// Mémoiser les callbacks passés en props
const handleClick = useCallback(() => {
  doSomething(id);
}, [id]);

// Mémoiser les calculs coûteux
const filteredData = useMemo(() => 
  data.filter(item => item.status === 'active'),
  [data]
);
```

### 3. Gestion des erreurs

```typescript
// Utiliser Error Boundaries pour les erreurs de rendu
<ErrorBoundary fallback={<ErrorFallback />}>
  <MyComponent />
</ErrorBoundary>

// Utiliser try/catch pour les erreurs async
try {
  await createEmployee(data);
  showSuccess('Créé avec succès');
} catch (error) {
  showError(error.message);
}
```

### 4. Accessibilité

```typescript
// Labels pour les inputs
<TextField
  label="Email"
  aria-describedby="email-helper"
  inputProps={{ 'aria-label': 'Adresse email' }}
/>

// Boutons avec texte descriptif
<IconButton aria-label="Supprimer l'employé">
  <DeleteIcon />
</IconButton>
```

## 🚀 Performance

### 1. Code splitting

```typescript
// Lazy loading des pages
const DashboardPage = dynamic(() => import('./DashboardPage'), {
  loading: () => <PageSkeleton />,
});
```

### 2. Optimisation des images

```typescript
import Image from 'next/image';

<Image
  src="/avatar.jpg"
  alt="Avatar"
  width={40}
  height={40}
  placeholder="blur"
/>
```

### 3. Virtualisation des listes

```typescript
import { FixedSizeList } from 'react-window';

<FixedSizeList
  height={400}
  itemCount={items.length}
  itemSize={50}
>
  {({ index, style }) => (
    <div style={style}>{items[index].name}</div>
  )}
</FixedSizeList>
```

## 🧪 Tests

### Structure des tests

```
__tests__/
├── components/
│   └── EmployeeCard.test.tsx
├── hooks/
│   └── useEmployees.test.ts
└── utils/
    └── format.test.ts
```

### Exemple de test

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { EmployeeCard } from './EmployeeCard';

describe('EmployeeCard', () => {
  it('should display employee name', () => {
    render(<EmployeeCard employee={mockEmployee} />);
    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });

  it('should call onEdit when edit button clicked', () => {
    const onEdit = jest.fn();
    render(<EmployeeCard employee={mockEmployee} onEdit={onEdit} />);
    fireEvent.click(screen.getByRole('button', { name: /modifier/i }));
    expect(onEdit).toHaveBeenCalledWith(mockEmployee);
  });
});
```

## 📚 Ressources

- [Next.js Documentation](https://nextjs.org/docs)
- [React Query](https://tanstack.com/query)
- [Material-UI](https://mui.com)
- [Redux Toolkit](https://redux-toolkit.js.org)
- [Zod](https://zod.dev)
