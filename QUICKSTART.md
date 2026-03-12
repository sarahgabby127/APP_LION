# 📖 Guide de Démarrage Rapide

## ⚡ Démarrage en 5 minutes

### 0️⃣ Prérequis
- [Node.js](https://nodejs.org/) v14+
- [MongoDB](https://www.mongodb.com/try/download/community) ou [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (gratuit)

### 1️⃣ Configuration

```bash
# Windows
setup.bat

# macOS/Linux
bash setup.sh
```

### 2️⃣ Démarrer MongoDB

```bash
# Windows
mongod

# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# OU utiliser MongoDB Atlas cloud
# (voir .env: MONGODB_URI=mongodb+srv://...)
```

### 3️⃣ Remplir la base

```bash
node seedData.js
```

### 4️⃣ Lancer le serveur

```bash
npm start
```

### 5️⃣ Profiter! 🎉

Ouvrir http://localhost:5000 dans le navigateur

---

## 🎯 Cas d'Utilisation Courants

### ✍️ Ajouter du contenu

```bash
curl -X POST http://localhost:5000/api/index \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Mon Article",
    "description": "Description",
    "text": "Contenu complet...",
    "url": "https://example.com/article",
    "tags": ["tag1", "tag2"],
    "category": "tech"
  }'
```

### 🔍 Rechercher

```bash
curl "http://localhost:5000/api/search?q=nodejs&page=1"
```

### 📊 Voir les statistiques

```bash
curl "http://localhost:5000/api/statistics" | jq '.'
```

---

## 🔧 Configuration Avancée

### Modifier le port (`.env`)
```
PORT=8080  # Au lieu de 5000
```

### Utiliser MongoDB Atlas

1. Créer compte sur atlas.mongodb.com
2. Créer cluster gratuit
3. Copier la connection string
4. Coller dans `.env`:
```
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/search-engine?retryWrites=true&w=majority
```

### Mode développement avec auto-reload

```bash
npm run dev
```

---

## 📚 Documentation Complète

- [README.md](README.md) - Vue d'ensemble complète
- [ARCHITECTURE.md](ARCHITECTURE.md) - Détails techniques
- [TROUBLESHOOTING.md](TROUBLESHOOTING.md) - Dépannage

---

## 💡 Astuce

Si vous ne savez pas par où commencer:
1. Exécuter `setup.sh` (ou `setup.bat` sur Windows)
2. Lancer MongoDB
3. `node seedData.js`
4. `npm start`
5. Cliquer sur les suggestions d'autocomplétion dans l'interface!

---

**C'est tout! Le moteur de recherche est prêt! 🚀**
