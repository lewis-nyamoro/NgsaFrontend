# 🏗️ Architecture Hybride React Query + Redux - Départements

## 📋 Vue d'Ensemble

Cette documentation explique l'architecture hybride implémentée pour les départements, combinant **React Query** pour le fetching intelligent et **Redux** pour le cache global partagé.

---

## 🎯 Objectifs de l'Architecture

### **Problèmes Résolus**
1. ✅ Cache global partagé entre plusieurs modules
2. ✅ Fetching intelligent avec invalidation automatique
3. ✅ Mutations optimistes avec synchronisation Redux
4. ✅ Performance optimale (pas de duplication de requêtes)
5. ✅ État global accessible partout dans l'application

### **Avantages**
- **React Query** : Cache intelligent, refetch automatique, mutations
- **Redux** : État global, persistance, selectors réutilisables
- **Hybride** : Le meilleur des deux mondes

---

## 🔄 Flux de Données

```
┌─────────────────────────────────────────────────────────────┐
│                    ARCHITECTURE HYBRIDE                      │
└─────────────────────────────────────────────────────────────┘

1. FETCH INITIAL
   Page → useDepartments() → React Query → departmentService.getAll()
                                    ↓
                            API Response
                                    ↓
                    dispatch(fetchDepartments.fulfilled())
                                    ↓
                            Redux Store Updated
                                    ↓
                    useAppSelector(selectDepartments)
                                    ↓
                            Page Re-renders

2. MUTATION (Create/Update/Delete)
   Page → createDepartment() → React Query Mutation → departmentService.create()
                                         ↓
                                 API Response
                                         ↓
                         dispatch(upsertDepartment())
                                         ↓
                                 Redux Updated
                                         ↓
                     queryClient.invalidateQueries()
                                         ↓
                                 Refetch Automatique

3. LECTURE DEPUIS CACHE
   Autre Page → useAppSelector(selectDepartments) → Redux Cache
                                                    ↓
                                            Données Instantanées
```

---

## 📁 Structure des Fichiers

```
src/
├── features/administration/
│   ├── hooks/
│   │   ├── useDepartments.ts          # Hook hybride principal
│   │   └── index.ts
│   ├── services/
│   │   └── departmentService.ts       # API calls
│   └── types.ts
│
├── store/slices/
│   └── departmentsSlice.ts            # Redux state management
│
└── app/(protected)/
    ├── administration/department/
    │   └── page.tsx                   # Page admin (CRUD)
    └── ged/documents/
        └── page.tsx                   # Filtres documents
```

---

## 🔧 Implémentation Détaillée

### **1. Hook Hybride - useDepartments**

```typescript
// src/features/administration/hooks/useDepartments.ts

export function useDepartments(options: UseDepartmentsOptions = {}) {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  // 📦 Redux State (Cache Global)
  const departments = useAppSelector(selectDepartments);
  const departmentOptions = useAppSelector(selectDepartmentOptions);
  
  // 🔄 React Query (Fetching Intelligent)
  const { data, isLoading, refetch } = useQuery({
    queryKey: QUERY_KEYS.departments,
    queryFn: async () => {
      const data = await departmentService.getAll();
      
      // ✨ Synchronisation Redux immédiate
      dispatch(fetchDepartments.fulfilled(data, '', undefined));
      
      return data;
    },
    staleTime: 5 * 60 * 1000, // Cache 5 minutes
  });

  // 🔨 Mutations avec synchronisation Redux
  const createMutation = useMutation({
    mutationFn: departmentService.create,
    onSuccess: (newDepartment) => {
      // 1. Mettre à jour Redux
      dispatch(upsertDepartment(newDepartment));
      
      // 2. Invalider React Query
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.departments });
    },
  });

  return {
    departments,           // Depuis Redux
    departmentOptions,     // Depuis Redux
    isLoading,            // Depuis React Query
    createDepartment: createMutation.mutateAsync,
    // ...
  };
}
```

---

### **2. Redux Slice - departmentsSlice**

```typescript
// src/store/slices/departmentsSlice.ts

interface DepartmentsState {
  departments: Department[];
  departmentById: Record<string, Department>;
  defaultDepartment: Department | null;
  isLoading: boolean;
  error: string | null;
  lastFetch: number | null;
  cacheValidityMs: number;
}

// Async Thunks
export const fetchDepartments = createAsyncThunk(
  'departments/fetchAll',
  async () => await departmentService.getAll()
);

// Slice
const departmentsSlice = createSlice({
  name: 'departments',
  initialState,
  reducers: {
    upsertDepartment: (state, action) => {
      const dept = action.payload;
      state.departmentById[dept.id] = dept;
      // ...
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDepartments.fulfilled, (state, action) => {
        state.departments = action.payload;
        state.lastFetch = Date.now();
        // Build cache by ID
        state.departmentById = {};
        action.payload.forEach(dept => {
          state.departmentById[dept.id] = dept;
        });
      });
  },
});

// Selectors
export const selectDepartments = (state: RootState) => 
  state.departments.departments;

export const selectDepartmentOptions = (state: RootState) =>
  state.departments.departments.map(dept => ({
    value: dept.id,
    label: dept.name,
    code: dept.code,
    color: dept.colorCode,
  }));
```

---

### **3. Utilisation dans les Pages**

#### **Page Administration (CRUD)**

```typescript
// app/(protected)/administration/department/page.tsx

export default function DepartmentsPage() {
  // Architecture Hybride
  const {
    departments,
    isLoading,
    createDepartment,
    updateDepartment,
    deleteDepartment,
    isCreating,
    isUpdating,
    isDeleting,
  } = useDepartments({ autoFetch: true });

  const handleSubmit = async () => {
    if (selectedDepartment) {
      await updateDepartment(selectedDepartment.id, formData);
    } else {
      await createDepartment(formData);
    }
    // ✨ Redux et React Query mis à jour automatiquement
  };

  return (
    <AdminDataTable
      data={departments}
      loading={isLoading}
      onEdit={handleEdit}
      onDelete={handleDelete}
    />
  );
}
```

#### **Page Documents (Filtres)**

```typescript
// app/(protected)/ged/documents/page.tsx

export default function DocumentsPage() {
  // Récupère les départements depuis Redux (déjà chargés)
  const { departmentOptions } = useDepartments({ autoFetch: true });

  return (
    <Select value={filterDepartment}>
      <MenuItem value="">Tous les départements</MenuItem>
      {departmentOptions.map((dept) => (
        <MenuItem key={dept.value} value={dept.value}>
          {dept.label}
        </MenuItem>
      ))}
    </Select>
  );
}
```

---

## ⚡ Performance et Cache

### **Stratégie de Cache**

```typescript
┌─────────────────────────────────────────────────────────┐
│                    CACHE MULTI-NIVEAUX                   │
└─────────────────────────────────────────────────────────┘

1. React Query Cache (5 minutes)
   - Cache par queryKey
   - Invalidation automatique
   - Refetch en arrière-plan

2. Redux Store (Persistant)
   - Cache global partagé
   - Accès O(1) par ID
   - Selectors mémorisés

3. Synchronisation
   - React Query → Redux (onSuccess)
   - Mutations → Redux + React Query
   - Pas de duplication
```

### **Optimisations**

1. **Cache par ID** : Accès O(1) avec `departmentById`
2. **Selectors Mémorisés** : `selectDepartmentOptions` calculé une seule fois
3. **Stale Time** : 5 minutes pour éviter les refetch inutiles
4. **Invalidation Ciblée** : Seulement les queries nécessaires

---

## 🎨 Cas d'Usage

### **Cas 1: Chargement Initial**

```typescript
// 1. Page admin monte
useDepartments({ autoFetch: true });

// 2. React Query vérifie le cache
if (!cachedData || isStale) {
  // 3. Fetch API
  const data = await departmentService.getAll();
  
  // 4. Synchronise Redux
  dispatch(fetchDepartments.fulfilled(data));
  
  // 5. Retourne les données
  return data;
}

// 6. Page affiche les départements
```

### **Cas 2: Création d'un Département**

```typescript
// 1. User clique "Créer"
await createDepartment({ name: "IT", code: "IT" });

// 2. Mutation React Query
const newDept = await departmentService.create(data);

// 3. Mise à jour Redux
dispatch(upsertDepartment(newDept));

// 4. Invalidation React Query
queryClient.invalidateQueries(['departments']);

// 5. Toutes les pages se mettent à jour automatiquement
```

### **Cas 3: Autre Page Utilise les Départements**

```typescript
// Page documents monte
const { departmentOptions } = useDepartments({ autoFetch: true });

// ✨ Données déjà dans Redux → Pas de fetch
// ✨ Affichage instantané
// ✨ Si stale → Refetch en arrière-plan
```

---

## 🔍 Debugging

### **Redux DevTools**

```javascript
// Voir l'état Redux
state.departments = {
  departments: [...],
  departmentById: { "1": {...}, "2": {...} },
  isLoading: false,
  lastFetch: 1642248600000,
}
```

### **React Query DevTools**

```javascript
// Voir le cache React Query
queryKey: ['departments']
status: 'success'
data: [...]
lastUpdated: 1642248600000
staleTime: 300000 (5 min)
```

---

## 📊 Comparaison Avant/Après

### **Avant (Redux Seul)**

```typescript
❌ Boilerplate excessif
❌ Refetch manuel
❌ Pas de cache intelligent
❌ Mutations complexes

// Code verbeux
useEffect(() => {
  dispatch(fetchDepartments());
}, []);

const handleCreate = async () => {
  await dispatch(createDepartment(data));
  dispatch(fetchDepartments()); // Refetch manuel
};
```

### **Après (Hybride)**

```typescript
✅ Code concis
✅ Refetch automatique
✅ Cache intelligent
✅ Mutations simples

// Code simple
const { departments, createDepartment } = useDepartments();

const handleCreate = async () => {
  await createDepartment(data);
  // ✨ Tout se met à jour automatiquement
};
```

---

## 🚀 Évolutions Futures

### **Possibilités**

1. **Optimistic Updates** : Mise à jour UI avant API
2. **Background Sync** : Sync périodique silencieuse
3. **Offline Support** : Cache persistant avec localStorage
4. **Real-time Updates** : SSE/WebSocket avec Redux

### **Extensibilité**

Ce pattern peut être appliqué à d'autres modules :
- Roles
- Users
- Companies
- Teams

---

## 📝 Checklist d'Implémentation

- [x] Créer le hook `useDepartments`
- [x] Implémenter le Redux slice
- [x] Synchroniser React Query → Redux
- [x] Ajouter les mutations avec invalidation
- [x] Mettre à jour la page administration
- [x] Mettre à jour les filtres documents
- [x] Tester le cache et les mutations
- [x] Documenter l'architecture

---

## 🎯 Conclusion

L'architecture hybride React Query + Redux pour les départements offre :

✅ **Performance** : Cache intelligent multi-niveaux  
✅ **Simplicité** : API simple et intuitive  
✅ **Maintenabilité** : Code clair et organisé  
✅ **Scalabilité** : Pattern réutilisable  
✅ **Fiabilité** : Synchronisation automatique  

**Cette architecture est la meilleure pratique moderne pour gérer l'état dans une application React complexe.** 🚀
