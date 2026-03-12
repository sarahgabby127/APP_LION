# 🐛 Guide de Dépannage

## ❌ Problèmes Courants et Solutions

### 1. "Cannot find module 'mongoose'"

**Symptôme:**
```
Error: Cannot find module 'mongoose'
```

**Cause:** Les dépendances npm ne sont pas installées

**Solution:**
```bash
npm install
```

---

### 2. "connect ECONNREFUSED 127.0.0.1:27017"

**Symptôme:**
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```

**Cause:** MongoDB n'est pas lancé localement

**Solution:**

**Windows:**
```bash
# Démarrer MongoDB en tant que service
net start MongoDB

# Ou manuellement
mongod
```

**macOS:**
```bash
# Avec Homebrew
brew services start mongodb-community
```

**Linux:**
```bash
# Avec systemctl
sudo systemctl start mongod
```

**Alternative - Utiliser MongoDB Atlas (cloud):**
1. Créer un compte sur https://www.mongodb.com/cloud/atlas
2. Créer une base de données gratuite
3. Copier la connection string dans `.env`:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/search-engine?retryWrites=true&w=majority
```

---

### 3. "EADDRINUSE :::5000"

**Symptôme:**
```
Error: listen EADDRINUSE :::5000
```

**Cause:** Le port 5000 est déjà utilisé

**Solution:**

**Option 1: Arrêter le processus sur le port**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux
lsof -i :5000
kill -9 <PID>
```

**Option 2: Utiliser un autre port**
```bash
# Modifier .env
PORT=5001
```

---

### 4. "Aucun résultat trouvé"

**Symptôme:** Les recherches retournent 0 résultats même après avoir exécuté `seedData.js`

**Cause:** Généralement causé par l'oubli d'exécuter le script seed

**Solutions:**

```bash
# S'assurer que seedData.js s'est exécuté correctement
node seedData.js

# Vérifier qu'il y a des documents
# Dans MongoDB:
mongo
use search-engine
db.contents.countDocuments()

# Si 0, re-exécuter seedData.js
```

**Si encore zéro:**
```bash
# Vérifier la connexion MongoDB
node -e "
require('dotenv').config();
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/search-engine')
  .then(() => console.log('✅ Connecté'))
  .catch(err => console.log('❌', err.message));
"
```

---

### 5. "L'autocomplétion ne fonctionne pas"

**Symptôme:** Suggestions vides ou lentes

**Cause:** 
- L'historique n'est pas rempli (première utilisation)
- Pas d'index texte sur les contenus
- Mauvaise syntaxe regex

**Solution:**
```bash
# 1. Vérifier qu'il y a des contenus
node -e "
require('dotenv').config();
const mongoose = require('mongoose');
const Content = require('./models/Content');
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/search-engine')
  .then(async () => {
    const count = await Content.countDocuments();
    console.log('Documents:', count);
    process.exit();
  });
"

# 2. Faire quelques recherches d'abord pour remplir l'historique
# (Les suggestions viennent de l'historique d'abord)
```

---

### 6. "Erreur 500 - Internal Server Error"

**Symptôme:** Erreur serveur vague

**Solution:** Vérifier les logs du serveur
```bash
# Terminal où le serveur tourne - regarder les messages d'erreur
# Généralement au format: "Erreur: [message d'erreur exact]"

# Redémarrer le serveur en mode debug
npm run dev
```

---

### 7. "La correction orthographique ne fonctionne pas"

**Symptôme:** Les fautes restent en place

**Cause:** 
- Mauvais calcul de distance Levenshtein
- Peu de contenu pour comparaison

**Solution:**
```bash
# Tester manuellement
node -e "
const search = require('./services/search');
const dist = search.SearchService.levenshteinDistance('nodejs', 'nodej');
console.log('Distance:', dist);  // Devrait être 1 ou 2
"
```

---

### 8. "TypeError: Cannot read property 'map' of undefined"

**Symptôme:** Erreur dans le traitement des résultats

**Cause:** Généralement une réponse API malformée

**Solution:**
```javascript
// Dans le navigateur, vérifier la réponse
fetch('/api/search?q=test')
  .then(r => r.json())
  .then(d => console.log(d))
  .catch(e => console.error(e));

// Vérifier que la réponse a la structure attendue
```

---

### 9. "Timeout - La recherche est très lente"

**Symptôme:** Les recherches prennent plus de 5 secondes

**Cause:**
- Trop de contenus indexés
- Indexes manquants
- Connexion MongoDB lente

**Solution:**
```bash
# 1. Vérifier les indexes
mongo
use search-engine
db.contents.getIndexes()

# 2. Recréer les indexes si manquants
db.contents.createIndex({ title: "text", description: "text", text: "text" })

# 3. Limiter les résultats dans les requêtes
# Utiliser sempre limit dans les paramètres
```

---

### 10. "Error: listen EACCES :::5000"

**Symptôme:** Permission refusée

**Cause:** Manque de permissions pour le port (Linux/macOS)

**Solution:**
```bash
# Option 1: Utiliser sudo (non-recommandé)
sudo npm start

# Option 2: Utiliser un port >1024
# Modifier .env: PORT=8080

# Option 3: Donner les permissions (Linux)
sudo chown $USER /usr/local/bin/node
```

---

## 🔍 Outils de Diagnostic

### Test de Santé du Serveur

```bash
# Vérifier que le serveur est actif
curl http://localhost:5000/api/health

# Réponse attendue:
# {"success":true,"message":"Serveur en bonne santé","timestamp":"..."}
```

### Vérifier MongoDB

```bash
# Connexion directe
mongo

# Commands:
show dbs
use search-engine
db.contents.countDocuments()
db.contents.findOne()
```

### Vérifier les Logs

```bash
# Terminal du serveur - Regarder attentivement pour:
# - ✅ Messages de connexion (MongoDB connecté)
# - ❌ Messages d'erreur
# - 🔍 Détails des requêtes (en mode debug)
```

---

## 📝 Checklist de Débogage

Avant de demander de l'aide, vérifier:

- [ ] npm install a été exécuté
- [ ] MongoDB est lancé (mongod ou service)
- [ ] .env contient les bonnes valeurs
- [ ] seedData.js a été exécuté sans erreur
- [ ] Le port 5000 n'est pas utilisé
- [ ] npm start montre "Serveur lancé sur http://localhost:5000"
- [ ] La page se charge sur http://localhost:5000
- [ ] Au moins une recherche a été faite (pour remplir l'historique)
- [ ] Les logs du serveur ne montrent pas d'erreurs

---

## 🆘 Besoin d'Aide Additionnelle?

### 1. Vérifier les Logs Complets

```bash
# Terminal du serveur
# Copier TOUS les messages affichés

# Console du navigateur (F12)
# Copier les erreurs JavaScript
```

### 2. Éléments à Inclure

Lors de la demande d'aide:
- La version de Node.js: `node --version`
- La version de MongoDB: `mongod --version`
- Les messages d'erreur (logs complets)
- Les étapes pour reproduire le problème

### 3. Reset Complet

Si rien ne marche:

```bash
# 1. Arrêter le serveur (Ctrl+C)

# 2. Supprimer les dépendances
rm -rf node_modules
npm cache clean --force

# 3. Réinstaller
npm install

# 4. Effacer la base de données
# Dans MongoDB:
# mongo
# use search-engine
# db.dropDatabase()

# 5. Redémarrer le serveur
npm start

# 6. Re-remplir la base
# Dans un autre terminal:
node seedData.js
```

---

**Bonne chance! 🚀**
