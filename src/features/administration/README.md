# Module d'Administration

Module complet pour la gestion des départements, rôles et utilisateurs du système.

## 📁 Structure

```
src/features/administration/
├── types.ts                    # Types TypeScript
├── services/
│   ├── departmentService.ts   # Service CRUD départements
│   ├── roleService.ts         # Service CRUD rôles
│   └── userService.ts         # Service CRUD utilisateurs
└── index.ts                   # Exports

src/components/common/admin/
├── AdminDataTable.tsx         # Table générique responsive
├── AdminFormModal.tsx         # Modal de formulaire générique
└── index.ts                   # Exports

app/(protected)/administration/
├── department/page.tsx        # Page gestion départements
├── user/page.tsx             # Page gestion utilisateurs
└── role/page.tsx             # Page gestion rôles
```

## 🎯 Fonctionnalités

### 1. Gestion des Départements (`/administration/department`)

**Endpoints utilisés:**
- `GET /api/departments` - Liste tous les départements
- `GET /api/departments/{id}` - Récupère un département
- `GET /api/departments/default` - Département par défaut
- `GET /api/departments/count` - Compte les départements
- `POST /api/departments` - Crée un département
- `PUT /api/departments/{id}` - Met à jour un département
- `DELETE /api/departments/{id}` - Supprime un département

**Fonctionnalités:**
- ✅ Création/modification/suppression de départements
- ✅ Recherche et filtrage
- ✅ Sélection de couleur pour identification visuelle
- ✅ Définition d'un département par défaut
- ✅ Statistiques (nombre total)
- ✅ Interface responsive (table desktop, cards mobile)

**Champs:**
- Nom (requis)
- Code unique (requis)
- Description
- Responsable (managerId)
- Couleur (colorCode)
- Par défaut (isDefault)

### 2. Gestion des Utilisateurs (`/administration/user`)

**Endpoints utilisés:**
- `GET /api/admin/users` - Liste tous les utilisateurs
- `GET /api/admin/users/{id}` - Récupère un utilisateur
- `POST /api/admin/users` - Crée un utilisateur
- `PUT /api/admin/users/{id}` - Met à jour un utilisateur
- `DELETE /api/admin/users/{id}` - Supprime un utilisateur
- `POST /api/admin/users/{id}/activate` - Active un utilisateur
- `POST /api/admin/users/{id}/deactivate` - Désactive un utilisateur
- `POST /api/admin/users/{id}/reset-password` - Réinitialise le mot de passe

**Fonctionnalités:**
- ✅ Création/modification/suppression d'utilisateurs
- ✅ Activation/désactivation de comptes
- ✅ Réinitialisation de mot de passe
- ✅ Attribution de rôles et départements
- ✅ Recherche et filtrage
- ✅ Statistiques (total, actifs, inactifs)
- ✅ Interface responsive

**Champs:**
- Login (requis, unique)
- Email (requis)
- Prénom/Nom (requis)
- Téléphone
- Mot de passe (requis à la création)
- Rôle (requis)
- Département

### 3. Gestion des Rôles (`/administration/role`)

**Endpoints utilisés:**
- `GET /api/roles` - Liste tous les rôles
- `GET /api/roles/{id}` - Récupère un rôle
- `GET /api/roles/permissions` - Liste toutes les permissions
- `POST /api/roles` - Crée un rôle
- `PUT /api/roles/{id}` - Met à jour un rôle
- `DELETE /api/roles/{id}` - Supprime un rôle

**Fonctionnalités:**
- ✅ Création/modification/suppression de rôles
- ✅ Gestion des permissions par module
- ✅ Protection des rôles système
- ✅ Recherche et filtrage
- ✅ Statistiques (rôles, permissions)
- ✅ Interface responsive
- ✅ Accordéons par module pour les permissions

**Champs:**
- Nom (requis)
- Code unique (requis)
- Description
- Permissions (liste de permissionIds)
- Système (isSystem, non modifiable)

## 🧩 Composants Génériques

### AdminDataTable

Table responsive générique pour l'affichage de données administratives.

**Props:**
- `columns`: Configuration des colonnes
- `data`: Données à afficher
- `onEdit`: Callback d'édition
- `onDelete`: Callback de suppression
- `onRowClick`: Callback de clic sur ligne
- `getRowId`: Fonction pour obtenir l'ID unique
- `emptyMessage`: Message si vide
- `loading`: État de chargement

**Responsive:**
- Desktop: Table MUI avec pagination
- Mobile: Cards empilées avec pagination

### AdminFormModal

Modal générique pour les formulaires de création/édition.

**Props:**
- `open`: État d'ouverture
- `onClose`: Callback de fermeture
- `onSubmit`: Callback de soumission
- `title`: Titre du modal
- `children`: Contenu du formulaire
- `submitLabel`: Texte du bouton submit
- `cancelLabel`: Texte du bouton annuler
- `isSubmitting`: État de soumission
- `maxWidth`: Largeur maximale

**Responsive:**
- Desktop: Dialog avec largeur configurable
- Mobile: Plein écran

## 🎨 Design

**Palette de couleurs:**
- Primary: `#8B3A2F` (marron-rouge)
- Success: `#10B981` (vert)
- Error: `#EF4444` (rouge)
- Warning: `#F59E0B` (ambre)

**Composants MUI utilisés:**
- Table, TableContainer, TablePagination
- Dialog, DialogTitle, DialogContent, DialogActions
- TextField, Button, IconButton, Chip
- Card, CardContent (mobile)
- Accordion (permissions)
- Snackbar, Alert

**Responsive:**
- Breakpoints: xs (mobile), sm, md (tablet), lg, xl (desktop)
- Grid adaptatif pour les formulaires
- Masquage de colonnes sur mobile (`hideOnMobile`)
- Vue cards sur mobile, table sur desktop

## 🔐 Sécurité

- Tous les endpoints nécessitent un token JWT
- Validation des données côté client et serveur
- Protection des rôles système (non supprimables)
- Confirmation avant suppression
- Messages d'erreur clairs

## 📱 Responsive Design

**Mobile (< 768px):**
- Cards empilées au lieu de table
- Formulaires en plein écran
- Colonnes masquées automatiquement
- Boutons d'action dans les cards

**Tablet (768px - 1024px):**
- Table avec scroll horizontal si nécessaire
- Formulaires en dialog
- Toutes les colonnes visibles

**Desktop (> 1024px):**
- Table complète avec toutes les colonnes
- Formulaires en dialog centré
- Hover effects sur les lignes

## 🚀 Utilisation

```tsx
// Import des services
import { departmentService, roleService, userService } from '@/features/administration';

// Import des composants
import { AdminDataTable, AdminFormModal } from '@/components/common/admin';

// Exemple d'utilisation
const departments = await departmentService.getAll();
const roles = await roleService.getAll();
const users = await userService.getAll();
```

## 📊 Statistiques affichées

**Départements:**
- Nombre total de départements

**Utilisateurs:**
- Total utilisateurs
- Utilisateurs actifs
- Utilisateurs inactifs

**Rôles:**
- Nombre de rôles
- Nombre de permissions disponibles

## ⚠️ Notes importantes

1. Les départements par défaut sont affichés en premier
2. Les rôles système ne peuvent pas être supprimés
3. La suppression d'un utilisateur est irréversible
4. Les permissions sont groupées par module dans l'interface
5. La réinitialisation de mot de passe envoie un email à l'utilisateur
6. Un utilisateur désactivé ne peut plus se connecter
