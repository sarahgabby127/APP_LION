# 🔍 Moteur de Recherche Interne - Guide Complet

## 📋 Description

Ce projet est un **moteur de recherche interne personnalisé** pour sites web, capable de parcourir des contenus, de les indexer et de retourner des résultats pertinents selon les mots-clés saisis par l'utilisateur.

### Architecture

- **Backend**: Node.js avec Express
- **Base de données**: MongoDB
- **API**: REST avec endpoints spécialisés
- **Frontend**: Interface web interactive avec recherche en temps réel

---

## ✨ Fonctionnalités

### ✅ Fonctionnalités Obligatoires
- ✓ Indexation des contenus (titre, description, texte, tags)
- ✓ Recherche par mots-clés avec index texte MongoDB
- ✓ API REST de recherche (`/api/search?q=motcle`)
- ✓ Classement des résultats par pertinence (algorithme personnalisé)
- ✓ Interface web interactive avec barre de recherche
- ✓ Résultats au format JSON

### 🚀 Fonctionnalités Avancées
- ✓ Autocomplétion en temps réel
- ✓ Correction orthographique (distance de Levenshtein)
- ✓ Recherche multi-mots-clés
- ✓ Historique des recherches
- ✓ Statistiques des recherches populaires
- ✓ Tri par pertinence ou date
- ✓ Mise en surbrillance des mots trouvés
- ✓ Support des tags et catégories
- ✓ Pagination des résultats
- ✓ Compteur de vues par contenu

---

## 📁 Structure du Projet

```
search-engine/
├── server.js                 # Serveur Express principal
├── package.json             # Dépendances du projet
├── .env                     # Variables d'environnement
├── .gitignore              # Fichiers à ignorer
│
├── models/
│   ├── Content.js          # Modèle MongoDB pour le contenu
│   └── SearchHistory.js    # Modèle pour l'historique
│
├── routes/
│   └── search.js           # Définition des routes API
│
├── controllers/
│   └── searchController.js # Logique des endpoints
│
├── services/
│   ├── indexer.js          # Service d'indexation
│   └── search.js           # Service de recherche
│
├── database/
│   └── connection.js       # Configuration MongoDB
│
├── public/
│   └── index.html          # Interface web
│
└── seedData.js             # Script de remplissage initial
```

---

## 🚀 Installation et Démarrage

### Prérequis
- Node.js (v14 ou supérieur)
- MongoDB (installé et lancé localement ou URI MongoDB)
- npm ou yarn

### Étapes d'installation

1. **Installer les dépendances**
   ```bash
   npm install
   ```

2. **Configurer les variables d'environnement** (`.env`)
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/search-engine
   NODE_ENV=development
   ```

3. **Démarrer MongoDB** (si local)
   ```bash
   # Windows
   mongod
   
   # macOS/Linux
   brew services start mongodb-community
   ```

4. **Remplir la base de données avec des données d'exemple**
   ```bash
   node seedData.js
   ```

5. **Lancer le serveur**
   ```bash
   npm start
   ```
   Ou en mode développement avec auto-reload:
   ```bash
   npm run dev
   ```

6. **Accéder à l'application**
   - Interface web: http://localhost:5000
   - API: http://localhost:5000/api

---

## 📡 API REST Endpoints

### 🔍 Recherche

#### Recherche standard
```http
GET /api/search?q=nodejs&page=1&limit=10&sortBy=relevance&category=tech
```

**Paramètres:**
- `q` (requis): Mot-clé de recherche
- `page` (optionnel): Numéro de page (défaut: 1)
- `limit` (optionnel): Résultats par page (défaut: 10)
- `sortBy` (optionnel): `relevance` ou `date` (défaut: relevance)
- `category` (optionnel): Filtrer par catégorie

**Réponse:**
```json
{
  "success": true,
  "query": "nodejs",
  "totalResults": 5,
  "pageSize": 10,
  "currentPage": 1,
  "totalPages": 1,
  "results": [
    {
      "_id": "...",
      "title": "Introduction à Node.js",
      "description": "...",
      "url": "https://example.com/nodejs",
      "relevanceScore": 0.95,
      "viewCount": 42,
      "tags": ["nodejs", "javascript"],
      "category": "tech"
    }
  ]
}
```

#### Recherche avec correction orthographique
```http
GET /api/search-with-correction?q=nod&page=1
```

Tente automatiquement de corriger les fautes de frappe.

### 💡 Autocomplétion

```http
GET /api/autocomplete?prefix=node&limit=5
```

**Réponse:**
```json
{
  "success": true,
  "prefix": "node",
  "suggestions": [
    "nodejs",
    "node-express",
    "node-modules"
  ]
}
```

### 📊 Historique et Statistiques

#### Historique des recherches
```http
GET /api/history?limit=10
```

#### Recherches populaires
```http
GET /api/top-searches?limit=10
```

#### Statistiques globales
```http
GET /api/statistics
```

**Réponse:**
```json
{
  "success": true,
  "searchStatistics": {
    "totalSearches": 150,
    "uniqueQueries": 45,
    "avgResultsPerSearch": 8.5,
    "topSearches": [...]
  },
  "indexStatistics": {
    "totalContents": 100,
    "totalTags": 250,
    "categories": ["tech", "news", "blog"]
  }
}
```

### 📝 Indexation

#### Indexer un contenu
```http
POST /api/index
Content-Type: application/json

{
  "title": "Mon Article",
  "description": "Description courte",
  "text": "Contenu complet de l'article...",
  "url": "https://example.com/article",
  "tags": ["tag1", "tag2"],
  "category": "tech",
  "image": "https://example.com/image.jpg"
}
```

#### Indexer plusieurs contenus
```http
POST /api/index-bulk
Content-Type: application/json

{
  "contents": [
    { /* contenu 1 */ },
    { /* contenu 2 */ }
  ]
}
```

#### Supprimer un contenu
```http
DELETE /api/content
Content-Type: application/json

{
  "url": "https://example.com/article"
}
```

#### Statistiques de l'index
```http
GET /api/index-stats
```

---

## 🔧 Personnalisation

### Modifier l'algorithme de pertinence

Éditer le fichier `services/indexer.js`, fonction `calculateRelevanceScore()`:

```javascript
static calculateRelevanceScore(query, content, textScore = 1) {
  let score = textScore;
  // Ajouter votre logique personnalisée ici
  return score;
}
```

### Ajouter des stopwords personnalisés

Dans `services/indexer.js`, modifier le tableau `stopWords`:

```javascript
static isStopWord(word) {
  const stopWords = [
    // Ajouter vos mots vides ici
  ];
  return stopWords.includes(word);
}
```

### Modifier les catégories

Éditer le modèle dans `models/Content.js` ou ajouter les catégories dans le sélecteur HTML (`public/index.html`).

---

## 🧪 Tests

### Tester l'API avec curl

```bash
# Recherche simple
curl "http://localhost:5000/api/search?q=nodejs"

# Autocomplétion
curl "http://localhost:5000/api/autocomplete?prefix=node"

# Historique
curl "http://localhost:5000/api/history"

# Statistiques
curl "http://localhost:5000/api/statistics"

# Indexer un contenu
curl -X POST http://localhost:5000/api/index \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Article",
    "description": "Test",
    "text": "Contenu de test",
    "url": "https://example.com/test",
    "tags": ["test"]
  }'
```

---

## 📈 Amélioration des Performances

### Index MongoDB
- Les collections utilisent des index texte pour les recherches
- Index sur `url`, `category`, `tags` pour les filtres

### Caching (À implémenter)
```javascript
const redis = require('redis');
const client = redis.createClient();
// Mettre en cache les résultats populaires
```

### Pagination
- Limiter les résultats par page
- Utiliser `skip()` et `limit()` dans MongoDB

---

## 🐛 Dépannage

### MongoDB n'est pas connecté
- Vérifier que MongoDB est lancé
- Vérifier l'URI dans `.env`
- Les logs du serveur affichent l'erreur

### Aucun résultat malgré les données indexées
- Vérifier que `seedData.js` a été exécuté
- Vérifier les étapes de la trace MongoDB dans les logs

### Autocomplétion ne fonctionne pas
- Vérifier que l'historique de recherche est rempli
- Consulter les logs console du navigateur

### Erreur "resource limit exceeded"
- Réduire la taille de `limit` dans les requêtes
- Implémenter un système de cache

---

## 📦 Dépendances

| Package | Version | Utilité |
|---------|---------|---------|
| express | ^4.18.2 | Framework web |
| mongoose | ^7.0.0 | ODM MongoDB |
| cors | ^2.8.5 | CORS middleware |
| dotenv | ^16.0.3 | Variables d'environnement |
| natural | ^6.7.0 | Tokenization et stemming |
| levenshtein | ^1.0.5 | Distance d'édition |
| nodemon | ^2.0.20 | Dev only - Auto-reload |

---

## 📝 Développement Futur

- [ ] Authentification et autorisations
- [ ] Système de cache Redis
- [ ] Recherche par facettes
- [ ] Analyse de sentiment
- [ ] Machine Learning pour la pertinence
- [ ] Support multi-langue
- [ ] Synchronisation crawler web
- [ ] Analytics avancées
- [ ] API GraphQL
- [ ] Tests unitaires

---

## 📄 Licence

MIT

---

## 👨‍💻 Auteur

Projet scolaire - Moteur de Recherche Interne

---

## 💬 Support

Pour des questions ou des problèmes:
1. Vérifiez les logs du serveur
2. Consultez la console du navigateur (F12)
3. Vérifiez MongoDB est lancé
4. Testez les endpoints avec curl

---

**Bon développement! 🚀**
