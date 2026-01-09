# Guide d'Installation - NGSA Frontend

## Prérequis

- Node.js 18+ et npm (ou yarn/pnpm)
- Backend NGSA en cours d'exécution (par défaut sur http://localhost:8080)

## Étapes d'Installation

### 1. Installation des Dépendances

```bash
cd ngia_front
npm install
```

Cette commande installera toutes les dépendances nécessaires :
- Next.js 16
- React 19
- Redux Toolkit
- React Query (TanStack Query)
- Material-UI v7
- Axios
- Et toutes les autres dépendances listées dans `package.json`

### 2. Configuration des Variables d'Environnement

Créez un fichier `.env.local` à la racine du projet `ngia_front` :

```env
# URL de l'API Backend
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api

# URL WebSocket pour les notifications en temps réel
NEXT_PUBLIC_WS_URL=ws://localhost:8080
```

**Note** : Ajustez les URLs selon votre configuration backend.

### 3. Lancement du Serveur de Développement

```bash
npm run dev
```

L'application sera accessible sur **http://localhost:3000**

### 4. Vérification

Ouvrez votre navigateur et accédez à :
- **http://localhost:3000** - Vous serez redirigé vers la page de login
- **http://localhost:3000/login** - Page de connexion

## Commandes Disponibles

```bash
# Développement
npm run dev          # Démarre le serveur de développement avec hot-reload

# Production
npm run build        # Compile l'application pour la production
npm start            # Démarre le serveur de production

# Qualité du Code
npm run lint         # Vérifie le code avec ESLint
```

## Structure des Dossiers Créés

Après l'installation, vous aurez :

```
ngia_front/
├── node_modules/              # Dépendances installées
├── .next/                     # Build Next.js (généré automatiquement)
├── src/
│   ├── app/                   # Pages et routes
│   ├── components/            # Composants React
│   ├── hooks/                 # Hooks personnalisés
│   ├── services/              # Services API
│   ├── store/                 # Redux store
│   ├── providers/             # Providers React
│   └── lib/                   # Utilitaires
├── public/                    # Fichiers statiques
├── .env.local                 # Variables d'environnement (à créer)
├── package.json               # Dépendances
└── tsconfig.json              # Configuration TypeScript
```

## Configuration Backend Requise

Assurez-vous que votre backend NGSA :

1. **Est en cours d'exécution** sur le port configuré (par défaut 8080)
2. **Accepte les requêtes CORS** depuis http://localhost:3000
3. **Expose les endpoints API** suivants :
   - POST `/api/auth/login`
   - POST `/api/auth/register`
   - POST `/api/auth/refresh`
   - GET `/api/dashboard`
   - GET `/api/mails`
   - POST `/api/mails/create`
   - GET `/api/documents`
   - POST `/api/documents/upload`
   - GET `/api/actions` (tâches)
   - GET `/api/notifications`

## Configuration CORS Backend (Exemple Spring Boot)

```java
@Configuration
public class CorsConfig {
    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/api/**")
                        .allowedOrigins("http://localhost:3000")
                        .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                        .allowedHeaders("*")
                        .allowCredentials(true);
            }
        };
    }
}
```

## Premiers Pas

### 1. Créer un Compte

1. Accédez à http://localhost:3000
2. Cliquez sur "Créer un compte"
3. Remplissez le formulaire d'inscription
4. Vous serez automatiquement connecté et redirigé vers le dashboard

### 2. Se Connecter

1. Accédez à http://localhost:3000/login
2. Entrez vos identifiants (email et mot de passe)
3. Cliquez sur "Se connecter"
4. Vous serez redirigé vers le dashboard

### 3. Explorer les Modules

Une fois connecté, vous pouvez accéder aux différents modules via la sidebar :
- **Dashboard** : Vue d'ensemble
- **GED** : Gestion de documents
- **Feuilles de Route** : Planification
- **Gestion de Tâches** : Suivi des tâches
- **Finances** : Gestion financière
- **RH** : Ressources humaines
- **Marketing** : Campagnes marketing
- **Mots de Passe** : Gestionnaire de mots de passe
- **Utilitaires** : Outils divers
- **My Business** : Configuration entreprise

## Dépannage

### Erreur : "Cannot find module"

```bash
# Supprimez node_modules et réinstallez
rm -rf node_modules package-lock.json
npm install
```

### Erreur : "Port 3000 already in use"

```bash
# Changez le port dans package.json ou tuez le processus
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:3000 | xargs kill -9
```

### Erreur de Connexion API

1. Vérifiez que le backend est en cours d'exécution
2. Vérifiez l'URL dans `.env.local`
3. Vérifiez la configuration CORS du backend
4. Consultez la console du navigateur (F12) pour les erreurs détaillées

### Erreurs TypeScript

```bash
# Nettoyez le cache Next.js
rm -rf .next
npm run dev
```

## Support

Pour toute question ou problème :
1. Consultez le fichier `README_NGSA.md` pour la documentation complète
2. Vérifiez les logs du navigateur (F12 > Console)
3. Vérifiez les logs du serveur backend
4. Contactez l'équipe de développement NGSA

## Prochaines Étapes

Après l'installation réussie :
1. Configurez votre entreprise dans "My Business"
2. Ajoutez des employés dans "RH"
3. Importez vos documents dans "GED"
4. Créez vos premières tâches
5. Explorez les fonctionnalités IA

Bon développement avec NGSA ! 🚀
