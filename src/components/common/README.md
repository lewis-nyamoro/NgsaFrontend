# Common Components Library

Cette bibliothèque de composants réutilisables a été créée pour améliorer la maintenabilité et la scalabilité du code.

## Structure

```
src/
├── components/
│   └── common/
│       ├── modals/          # Composants de modales
│       │   ├── BaseModal.tsx
│       │   ├── ConfirmModal.tsx
│       │   ├── FormModal.tsx
│       │   └── ViewModal.tsx
│       ├── forms/           # Composants de formulaires
│       │   ├── FormField.tsx
│       │   ├── FormSelect.tsx
│       │   ├── FormRow.tsx
│       │   └── SearchField.tsx
│       ├── tables/          # Composants de tableaux
│       │   ├── DataTable.tsx
│       │   ├── TableHeader.tsx
│       │   └── TableActions.tsx
│       ├── feedback/        # Composants de feedback
│       │   ├── AppSnackbar.tsx
│       │   ├── StatusChip.tsx
│       │   └── EmptyState.tsx
│       ├── cards/           # Composants de cartes
│       │   ├── StatCard.tsx
│       │   └── InfoCard.tsx
│       ├── menus/           # Composants de menus
│       │   ├── ActionMenu.tsx
│       │   └── ContextMenu.tsx
│       └── layout/          # Composants de layout
│           ├── PageHeader.tsx
│           ├── PageContainer.tsx
│           └── ContentGrid.tsx
├── hooks/                   # Hooks personnalisés
│   ├── useModal.ts
│   ├── useSnackbar.ts
│   ├── useTableSelection.ts
│   └── useCrud.ts
└── types/                   # Types partagés
    └── index.ts
```

## Utilisation

### Imports

```tsx
// Composants
import { 
  BaseModal, 
  FormModal, 
  ViewModal, 
  ConfirmModal 
} from '@/components/common';

// Hooks
import { useModal, useSnackbar, useCrud } from '@/hooks';

// Types
import { Employee, Task, Document } from '@/types';
```

### Exemple: Modal de confirmation

```tsx
import { ConfirmModal } from '@/components/common';
import { useModal } from '@/hooks';

function MyComponent() {
  const deleteModal = useModal<MyItem>();

  const handleDelete = () => {
    // Logic de suppression
    deleteModal.close();
  };

  return (
    <>
      <Button onClick={() => deleteModal.open(item)}>Supprimer</Button>
      
      <ConfirmModal
        open={deleteModal.isOpen}
        onClose={deleteModal.close}
        onConfirm={handleDelete}
        title="Confirmer la suppression"
        message={`Supprimer ${deleteModal.data?.name} ?`}
        variant="danger"
      />
    </>
  );
}
```

### Exemple: Formulaire avec FormModal

```tsx
import { FormModal, FormField, FormSelect, FormRow } from '@/components/common';

<FormModal
  open={createModal.isOpen}
  onClose={createModal.close}
  onSubmit={handleCreate}
  title="Nouvel élément"
  submitText="Créer"
>
  <FormRow>
    <FormField label="Nom" value={form.nom} onChange={...} />
    <FormField label="Prénom" value={form.prenom} onChange={...} />
  </FormRow>
  <FormSelect 
    label="Catégorie" 
    options={[{ value: 'a', label: 'Option A' }]} 
    value={form.category}
    onChange={...}
  />
</FormModal>
```

### Exemple: Table avec DataTable

```tsx
import { DataTable, Column, TableActions } from '@/components/common';

const columns: Column<MyItem>[] = [
  { id: 'name', label: 'Nom' },
  { id: 'status', label: 'Statut', render: (row) => <StatusChip status={row.status} /> },
  { 
    id: 'actions', 
    label: 'Actions', 
    align: 'right',
    render: (row) => (
      <TableActions
        onView={() => viewModal.open(row)}
        onEdit={() => editModal.open(row)}
        onMore={(e) => handleMenuOpen(e, row)}
      />
    ),
  },
];

<DataTable
  columns={columns}
  data={items}
  keyExtractor={(row) => row.id}
  onRowClick={(row) => viewModal.open(row)}
  selectable
  selectedIds={selectedIds}
  onSelectionChange={setSelectedIds}
/>
```

### Exemple: Hooks personnalisés

```tsx
// useModal - Gestion des modales
const viewModal = useModal<Employee>();
viewModal.open(employee);  // Ouvre avec données
viewModal.close();         // Ferme
viewModal.isOpen;          // État
viewModal.data;            // Données

// useSnackbar - Notifications
const snackbar = useSnackbar();
snackbar.showSuccess('Opération réussie');
snackbar.showError('Erreur survenue');
snackbar.showInfo('Information');
snackbar.showWarning('Attention');

// useCrud - Opérations CRUD
const { items, add, update, remove, getById } = useCrud<Employee>(initialData);
add(newEmployee);
update(id, { statut: 'actif' });
remove(id);

// useTableSelection - Sélection multiple
const { selectedIds, toggle, selectAll, deselectAll } = useTableSelection(items, (item) => item.id);
```

## Avantages

1. **Réutilisabilité** - Composants utilisables dans toutes les pages
2. **Cohérence** - UI uniforme dans toute l'application
3. **Maintenabilité** - Modifications centralisées
4. **Testabilité** - Composants isolés faciles à tester
5. **Scalabilité** - Architecture extensible
6. **DX (Developer Experience)** - API claire et intuitive

## Migration

Pour migrer une page existante:

1. Remplacer les imports MUI directs par les composants common
2. Utiliser les hooks personnalisés pour la gestion d'état
3. Extraire les types dans `@/types`
4. Voir `page.refactored.tsx` pour un exemple complet
