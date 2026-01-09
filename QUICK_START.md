# 🚀 Quick Start - NGSA Frontend

## Installation Rapide (3 étapes)

### 1️⃣ Installer les dépendances
```bash
cd ngia_front
npm install
```

### 2️⃣ Créer le fichier .env.local
Créez un fichier `.env.local` à la racine avec :
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api
NEXT_PUBLIC_WS_URL=ws://localhost:8080
```

### 3️⃣ Lancer l'application
```bash
npm run dev
```

✅ **C'est tout !** Ouvrez http://localhost:3000

---

## 📋 Commandes Utiles

```bash
# Développement
npm run dev          # Démarre le serveur de développement

# Production
npm run build        # Compile pour la production
npm start            # Lance le serveur de production

# Qualité
npm run lint         # Vérifie le code
```

---

## 🔑 Première Connexion

1. Accédez à http://localhost:3000
2. Cliquez sur "Créer un compte"
3. Remplissez le formulaire
4. Vous serez automatiquement connecté au dashboard

---

## 📁 Structure Rapide

```
ngia_front/
├── src/
│   ├── app/              # Pages Next.js
│   ├── components/       # Composants React
│   ├── hooks/            # Hooks personnalisés
│   ├── services/         # Services API
│   ├── store/            # Redux store
│   └── lib/              # Utilitaires
├── public/               # Fichiers statiques
└── .env.local            # Configuration (à créer)
```

---

## 🎯 Modules Disponibles

✅ **Dashboard** - Vue d'ensemble entreprise  
✅ **GED** - Gestion de documents  
✅ **Tâches** - Suivi des tâches  
🚧 **Feuilles de Route** - À compléter  
🚧 **Finances** - À compléter  
🚧 **RH** - À compléter  
🚧 **Marketing** - À compléter  
🚧 **Mots de Passe** - À compléter  
🚧 **Utilitaires** - À compléter  
🚧 **My Business** - À compléter  

---

## ⚠️ Prérequis

- ✅ Node.js 18+
- ✅ npm ou yarn
- ✅ Backend NGSA en cours d'exécution sur http://localhost:8080

---

## 🐛 Dépannage Rapide

### Erreur "Cannot find module"
```bash
rm -rf node_modules package-lock.json
npm install
```

### Port 3000 déjà utilisé
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Erreur de connexion API
1. Vérifiez que le backend est lancé
2. Vérifiez l'URL dans `.env.local`
3. Vérifiez CORS sur le backend

---

## 📚 Documentation Complète

- `README_NGSA.md` - Documentation détaillée
- `INSTALLATION.md` - Guide d'installation complet
- `RESUME_PROJET.md` - Résumé du projet

---

## 🎉 Bon développement !

Le frontend NGSA est prêt à l'emploi. Commencez par tester le login et le dashboard, puis explorez les autres modules.
