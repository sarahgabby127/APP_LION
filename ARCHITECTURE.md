# 📐 Architecture et Documentation Technique

## 🏗️ Architecture Générale

```
┌─────────────┐
│   Client    │  (Navigateur Web)
│  HTML/JS    │
└──────┬──────┘
       │
       │ HTTP/JSON
       ▼
┌─────────────────────────────────────┐
│      Express Server (Node.js)       │
│                                     │
│  ┌─────────────────────────────┐   │
│  │  Route Handlers             │   │
│  │  - /api/search              │   │
│  │  - /api/autocomplete        │   │
│  │  - /api/index               │   │
│  └──────────┬──────────────────┘   │
│             │                       │
│  ┌──────────▼──────────────────┐   │
│  │  Controllers                │   │
│  │  - searchController.js      │   │
│  └──────────┬──────────────────┘   │
│             │                       │
│  ┌──────────▼──────────────────┐   │
│  │  Business Logic (Services)  │   │
│  │  - search.js                │   │
│  │  - indexer.js               │   │
│  └──────────┬──────────────────┘   │
└─────────────┼──────────────────────┘
              │
              │ MongoDB Query/Insert
              ▼
    ┌─────────────────┐
    │    MongoDB      │
    │  (Base de       │
    │   Données)      │
    └─────────────────┘
```

---

## 📊 Flux de Recherche Détaillé

### 1. Recherche Utilisateur

```
User Input "nodejs framework"
        │
        ▼
┌──────────────────────┐
│ Validate Query       │
│ (non vide, trim)     │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────────────┐
│ MongoDB Text Search          │
│ $text: { $search: query }    │
│ (utilise les indexes textes) │
└──────────┬───────────────────┘
           │
           ▼
┌──────────────────────────────┐
│ Calculate Relevance Score    │
│ - Text Score (MongoDB)       │
│ - Title Match Bonus          │
│ - Tag Match Bonus            │
│ - View Count Factor          │
└──────────┬───────────────────┘
           │
           ▼
┌──────────────────────────────┐
│ Sort by Relevance            │
│ (highest score first)        │
└──────────┬───────────────────┘
           │
           ▼
┌──────────────────────────────┐
│ Pagination & Return Results  │
│ (JSON response)              │
└──────────────────────────────┘
```

### 2. Processus d'Indexation

```
New Content / Bulk Import
        │
        ▼
┌──────────────────────────┐
│ Validation               │
│ - Required fields check  │
│ - URL uniqueness         │
└──────────┬───────────────┘
           │
           ▼
┌──────────────────────────────┐
│ Create Mongoose Document     │
│ (Content Model)              │
└──────────┬───────────────────┘
           │
           ▼
┌──────────────────────────────┐
│ Save to MongoDB              │
│ (trigère les indexes textes) │
└──────────┬───────────────────┘
           │
           ▼
┌──────────────────────────────┐
│ Return Success Response      │
│ + Document ID                │
└──────────────────────────────┘
```

---

## 🗄️ Schéma de Base de Données

### Collection: Content

```javascript
{
  _id: ObjectId,
  
  // Champs de base
  title: String,              // Titre du contenu
  description: String,        // Description courte
  text: String,              // Contenu complet
  url: String,               // URL unique du contenu
  
  // Classification
  category: String,          // Catégorie (tech, news, etc.)
  tags: [String],           // Tags pour classification
  
  // Média
  image: String,            // URL de l'image
  
  // Statistiques
  viewCount: Number,        // Nombre de vues
  relevanceScore: Number,   // Score de pertinence calculé
  
  // Timestamps
  createdAt: Date,          // Date de création
  updatedAt: Date           // Dernière modification
}

// Indexes
- Text Indexes: title, description, text, tags
- Regular Indexes: url (unique), category, tags
```

### Collection: SearchHistory

```javascript
{
  _id: ObjectId,
  
  query: String,            // Requête de recherche
  resultsCount: Number,     // Nombre de résultats trouvés
  filter: String,           // Filtre appliqué (catégorie)
  timestamp: Date           // Quand la recherche a été faite
}

// Indexes
- query (pour l'autocomplétion et les stats)
- timestamp (pour l'historique)
```

---

## 🔍 Algorithme de Pertinence

```javascript
function calculateRelevanceScore(query, content, textScore) {
  let score = textScore;  // Score initial de MongoDB (0-1)
  
  // 1. Bonus si le mot est dans le titre (très important)
  queryTerms.forEach(term => {
    if (title.includes(term)) {
      score += 3;  // Forte pertinence
    }
  });
  
  // 2. Bonus si le mot est dans les tags
  queryTerms.forEach(term => {
    if (tags.includes(term)) {
      score += 2;
    }
  });
  
  // 3. Normaliser par la longueur de la requête
  score = score / sqrt(queryTerms.length);
  
  // 4. Facteur de popularité (vues)
  score += (viewCount / 100);
  
  // 5. Retourner le score final (0-100)
  return round(score * 100);
}
```

**Exemple:**
- Requête: "javascript programming"
- Contenu 1: Title contient "javascript", 100 vues
  - Score: 3 (title) + 1 (text) + 1 (popularité) = ~4.2 → 84%
  
- Contenu 2: Juste dans le texte, 10 vues
  - Score: 1 (text) + 0.1 (popularité) = 1.1 → 55%

---

## 🔄 Flux d'Autocomplétion

```
User Typing "nod"
        │
        ▼
┌──────────────────────────────────┐
│ Minimum 2 caractères?            │
│ (optimiser requêtes DB)          │
└──────────┬───────────────────────┘
           │
           ▼
┌──────────────────────────────────┐
│ Database Queries (parallel)      │
│ 1. SearchHistory                 │
│    query REGEX "^nod"            │
│ 2. Content titles                │
│    title REGEX "^nod"            │
│ 3. Content tags                  │
│    tags REGEX "^nod"             │
└──────────┬───────────────────────┘
           │
           ▼
┌──────────────────────────────────┐
│ Deduplicate Results              │
│ (utiliser Set)                   │
└──────────┬───────────────────────┘
           │
           ▼
┌──────────────────────────────────┐
│ Sort by Frequency/Relevance      │
│ (les plus populaires en premier) │
└──────────┬───────────────────────┘
           │
           ▼
┌──────────────────────────────────┐
│ Return Top 5 Suggestions         │
│ (JSON array)                     │
└──────────────────────────────────┘
```

---

## ✏️ Correction Orthographique (Levenshtein)

```javascript
function levenshteinDistance(str1, str2) {
  // Crée une matrice de comparaison
  const matrix = Array(len1 + 1)
                .fill(null)
                .map(() => Array(len2 + 1).fill(0));
  
  // Remplit la matrice
  for (i = 1; i <= len1; i++) {
    for (j = 1; j <= len2; j++) {
      const cost = str1[i-1] === str2[j-1] ? 0 : 1;
      matrix[i][j] = min(
        matrix[i-1][j] + 1,      // Suppression
        matrix[i][j-1] + 1,      // Insertion
        matrix[i-1][j-1] + cost  // Substitution
      );
    }
  }
  
  // Retourne la distance (nombre d'éditions)
  return matrix[len1][len2];
}

// Exemple:
levenshteinDistance("nodejs", "nod");  // = 3 (trop grand)
levenshteinDistance("express", "expres"); // = 1 (correction OK)
```

---

## 🔐 Pipeline de Traitement du Texte

```
Raw Text Input
        │
        ▼
┌──────────────────────┐
│ Tokenization         │
│ "hello world" →      │
│ ["hello", "world"]   │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ Lowercase            │
│ ["Hello"] →          │
│ ["hello"]            │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ Remove Stopwords     │
│ Filter common words  │
│ (de, le, la, etc)    │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ Stemming             │
│ "running" →          │
│ "run"                │
└──────────┬───────────┘
           │
           ▼
Indexed Terms (Database Index)
```

---

## 🌐 Endpoints API Détaillés

### GET /api/search

```
Request:
GET /api/search?q=mongodb&page=1&limit=10&sortBy=relevance

Flow:
1. Extract query parameters
2. Validate required fields (q)
3. Build MongoDB query with:
   - Text search filter
   - Category filter (if provided)
4. Execute search
5. Calculate relevance scores
6. Apply pagination (skip/limit)
7. Return results

Response:
{
  success: true,
  query: "mongodb",
  totalResults: 45,
  pageSize: 10,
  currentPage: 1,
  totalPages: 5,
  results: [...]
}
```

### POST /api/index

```
Request:
POST /api/index
{
  title, description, text, url, 
  tags, category, image
}

Flow:
1. Validate all required fields
2. Check if URL already exists
3. If exists: update document
4. If new: create new document
5. Save to MongoDB (triggers indexes)
6. Return created document

Response:
{
  success: true,
  message: "Contenu indexé...",
  content: { _id, title, ... }
}
```

---

## 💾 Stratégies de Caching (À Implémenter)

```javascript
// Exemple avec Redis
const redis = require('redis');
const client = redis.createClient();

async function searchWithCache(query) {
  // 1. Vérifier le cache
  const cached = await client.get(`search:${query}`);
  if (cached) return JSON.parse(cached);
  
  // 2. Chercher en BD
  const results = await searchDatabase(query);
  
  // 3. Mettre en cache (5 minutes TTL)
  await client.setex(
    `search:${query}`, 
    300, 
    JSON.stringify(results)
  );
  
  return results;
}
```

---

## 🚨 Gestion des Erreurs

```javascript
// Types d'erreurs principales

1. Validation Error (400)
   - Champs manquants
   - Valeurs invalides
   → Return: { success: false, error: "..." }

2. Not Found Error (404)
   - Ressource n'existe pas
   → Return: { success: false, error: "Non trouvé" }

3. Conflict Error (409)
   - Violation d'unicité (URL dupliquée)
   → Return: { success: false, error: "Existant" }

4. Server Error (500)
   - Erreur intérieure
   → Log + Return: { success: false, error: "..." }
```

---

## 📈 Améliorations de Performance

### Index Optimization
```javascript
// MongoDB indexes actuels
db.contents.createIndex({ title: "text" });
db.contents.createIndex({ description: "text" });
db.contents.createIndex({ text: "text" });
db.contents.createIndex({ tags: "text" });
db.contents.createIndex({ url: 1 }, { unique: true });
db.contents.createIndex({ category: 1 });

// Vérifier les indexes
db.contents.getIndexes();
```

### Query Optimization
- Utiliser `.lean()` pour les queries en lecture seule
- Utiliser `.select()` pour limiter les champs
- Utiliser la pagination pour limiter les résultats

```javascript
// Optimisé
Content.find({ ... })
  .select('title description relevanceScore')
  .skip(0)
  .limit(10)
  .lean()
  .exec()

// vs. Non-optimisé
Content.find({ ... })
  .exec()
```

---

## 🧪 Tests et Débogage

### Commandes MongoDB Utiles
```bash
# Connexion
mongo mongodb://localhost:27017/search-engine

# Compter les documents
db.contents.countDocuments()

# Voir les indexes
db.contents.getIndexes()

# Exécuter une recherche texte
db.contents.find({ $text: { $search: "nodejs" } })

# Clearing
db.contents.deleteMany({})
```

### Logs Utiles
```javascript
// Dans le code
console.log('Query:', query);
console.log('Results:', results.length);
console.log('Time:', Date.now() - startTime, 'ms');

// Dans .env
NODE_ENV=debug  // Pour plus de logs
```

---

## 🎯 Résumé de la Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Client** | HTML/CSS/JavaScript | interface + interactions |
| **Network** | HTTP/REST | Communication |
| **Backend** | Node.js + Express | Serveur + logique |
| **Business** | Services JS | Recherche + Indexation |
| **Data Access** | Mongoose | ODM MongoDB |
| **Database** | MongoDB | Persistence |

---

Cette documentation continue peut être mise à jour avec vos besoins spécifiques!
