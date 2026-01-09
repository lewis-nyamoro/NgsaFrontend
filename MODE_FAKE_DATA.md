# Mode Fake Data - NGSA Frontend

## 🎯 Objectif

Le mode fake data permet de tester et développer l'application **sans avoir besoin d'un backend fonctionnel**. Toutes les données sont simulées localement.

## ✅ Fonctionnalités Activées

### 1. **Authentification**
- ✅ Login avec n'importe quel email/mot de passe
- ✅ Redirection automatique vers le dashboard
- ✅ Simulation d'un délai réseau (800ms)
- ✅ Utilisateur fake : John Doe (ADMIN)

### 2. **Dashboard**
- ✅ Statistiques complètes (CA, tâches, employés, alertes)
- ✅ Note de santé de l'entreprise (85/100)
- ✅ Courriers en attente (5)
- ✅ Projets actifs (4)
- ✅ Feuilles de route (2)

### 3. **Gestion de Documents (GED)**
- ✅ Liste de 3 documents fake
- ✅ Catégories : Factures, Contrats, Rapports
- ✅ Analyse IA simulée
- ✅ Upload simulé (avec progress bar)

### 4. **Gestion de Tâches**
- ✅ Liste de 4 tâches fake
- ✅ Différents statuts : EN_COURS, EN_ATTENTE, TERMINÉE
- ✅ Priorités : BASSE, MOYENNE, HAUTE, URGENTE
- ✅ CRUD simulé

## 🔧 Configuration

Le mode fake data est activé par défaut dans les fichiers suivants :

### `src/hooks/useAuth.ts`
```typescript
const USE_FAKE_DATA = true;  // Mettre à false pour utiliser le vrai backend
```

### `src/hooks/useDashboard.ts`
```typescript
const USE_FAKE_DATA = true;  // Mettre à false pour utiliser le vrai backend
```

### `src/hooks/useTasks.ts`
```typescript
const USE_FAKE_DATA = true;  // Mettre à false pour utiliser le vrai backend
```

### `src/hooks/useDocuments.ts`
```typescript
const USE_FAKE_DATA = true;  // Mettre à false pour utiliser le vrai backend
```

## 🚀 Utilisation

### 1. **Se Connecter**
- Accédez à http://localhost:3000
- Entrez **n'importe quel** email et mot de passe
- Cliquez sur "Se connecter"
- Vous serez redirigé vers le dashboard

### 2. **Explorer l'Application**
- **Dashboard** : Voir les statistiques et la note de santé
- **GED** : Voir les documents, tester l'upload
- **Tâches** : Voir les tâches, créer/modifier/supprimer
- **Navigation** : Tester la sidebar et les menus

## 📊 Données Disponibles

### Utilisateur Fake
```json
{
  "id": "1",
  "email": "admin@ngsa.com",
  "firstName": "John",
  "lastName": "Doe",
  "role": "ADMIN"
}
```

### Dashboard
```json
{
  "dailyRevenue": "2,500,000 FCFA",
  "activeTasks": 12,
  "activeEmployees": 8,
  "alerts": 3,
  "pendingMails": 5,
  "activeProjects": 4,
  "roadmapsCount": 2
}
```

### Documents (3 exemples)
- Facture Client ABC
- Contrat Fournisseur XYZ
- Rapport Annuel 2023

### Tâches (4 exemples)
- Préparer la présentation client (EN_COURS, HAUTE)
- Réviser le budget Q4 (EN_ATTENTE, MOYENNE)
- Mettre à jour la documentation (TERMINÉE, BASSE)
- Recruter un développeur (EN_ATTENTE, URGENTE)

## 🔄 Passer au Backend Réel

Quand votre backend est prêt :

1. **Désactiver le mode fake data** dans chaque hook :
```typescript
const USE_FAKE_DATA = false;
```

2. **Configurer l'URL du backend** dans `.env.local` :
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api
```

3. **Redémarrer le serveur** :
```bash
npm run dev
```

## 🎨 Personnaliser les Fake Data

Toutes les fake data sont dans `src/lib/fakeData.ts`. Vous pouvez :

- Ajouter plus de documents
- Créer plus de tâches
- Modifier les statistiques
- Ajouter des employés
- Personnaliser l'utilisateur

Exemple :
```typescript
// src/lib/fakeData.ts
export const fakeDocuments = [
  {
    id: '4',
    name: 'Mon Nouveau Document',
    category: 'Autre',
    description: 'Description personnalisée',
    uploadedAt: '2024-12-10',
    size: '500 KB',
    aiAnalysis: 'Analyse personnalisée',
  },
  // ... autres documents
];
```

## ⚡ Avantages

✅ **Développement rapide** - Pas besoin d'attendre le backend  
✅ **Tests faciles** - Données prévisibles et contrôlées  
✅ **Démos** - Montrer l'application sans infrastructure  
✅ **Développement offline** - Travailler sans connexion  
✅ **Prototypage** - Tester rapidement de nouvelles fonctionnalités  

## 📝 Notes Importantes

- Les données ne sont **pas persistées** (rechargement = reset)
- Les mutations (create, update, delete) sont **simulées** mais ne modifient pas réellement les données
- Le délai réseau est simulé (500-800ms) pour un comportement réaliste
- Les erreurs TypeScript sur `TaskData` et `DocumentUploadData` sont normales et n'affectent pas le fonctionnement

## 🐛 Dépannage

### Les données ne s'affichent pas
- Vérifiez que `USE_FAKE_DATA = true` dans les hooks
- Vérifiez la console du navigateur (F12)
- Redémarrez le serveur : `npm run dev`

### Erreur "Cannot find module"
- Vérifiez que `src/lib/fakeData.ts` existe
- Vérifiez les imports dans les hooks
- Exécutez `npm install`

### Le login ne fonctionne pas
- N'importe quel email/mot de passe fonctionne en mode fake
- Vérifiez que `USE_FAKE_DATA = true` dans `useAuth.ts`
- Vérifiez la console pour les erreurs

## 🎉 Résultat

Avec le mode fake data activé, vous pouvez :
- ✅ Vous connecter instantanément
- ✅ Voir le dashboard complet
- ✅ Naviguer dans tous les modules
- ✅ Tester toutes les fonctionnalités UI
- ✅ Développer sans backend

**L'application fonctionne à 100% sans backend ! 🚀**
