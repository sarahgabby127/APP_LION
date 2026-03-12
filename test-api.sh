#!/bin/bash
# Script de test API - Exécutez les commandes curl pour tester l'API

BASE_URL="http://localhost:5000/api"

echo "🔍 Moteur de Recherche - Tests API"
echo "===================================="

# Test 1: Vérifier la santé du serveur
echo ""
echo "1️⃣  Test de santé du serveur:"
curl -s "${BASE_URL%/api}/api/health" | jq '.'

# Test 2: Recherche simple
echo ""
echo "2️⃣  Recherche simple (nodejs):"
curl -s "${BASE_URL}/search?q=nodejs" | jq '.results[0] | {title, relevanceScore, url}'

# Test 3: Autocomplétion
echo ""
echo "3️⃣  Autocomplétion (prefix: node):"
curl -s "${BASE_URL}/autocomplete?prefix=node&limit=5" | jq '.suggestions'

# Test 4: Recherche avec pertinence
echo ""
echo "4️⃣  Recherche avec tri par date:"
curl -s "${BASE_URL}/search?q=javascript&sortBy=date&limit=3" | jq '.results[0] | {title, createdAt}'

# Test 5: Filtrage par catégorie
echo ""
echo "5️⃣  Recherche filtrée par catégorie (tech):"
curl -s "${BASE_URL}/search?q=framework&category=tech&limit=2" | jq '.results[0] | {title, category}'

# Test 6: Historique
echo ""
echo "6️⃣  Historique des recherches:"
curl -s "${BASE_URL}/history?limit=3" | jq '.history[0] | {query, timestamp}'

# Test 7: Recherches populaires
echo ""
echo "7️⃣  Recherches les plus populaires:"
curl -s "${BASE_URL}/top-searches?limit=3" | jq '.topSearches[0] | {query: ._id, count}'

# Test 8: Statistiques
echo ""
echo "8️⃣  Statistiques globales:"
curl -s "${BASE_URL}/statistics" | jq '.searchStatistics | {totalSearches, uniqueQueries, avgResultsPerSearch}'

# Test 9: Stats de l'index
echo ""
echo "9️⃣  Statistiques de l'index:"
curl -s "${BASE_URL}/index-stats" | jq '.stats'

# Test 10: Correction orthographique
echo ""
echo "🔟 Recherche avec correction (typo: "nod"):"
curl -s "${BASE_URL}/search-with-correction?q=nod" | jq '{originalQuery: .originalQuery, correctedQuery: .correctedQuery, totalResults: .totalResults}'

# Test 11: Indexer un nouveau contenu
echo ""
echo "1️⃣1️⃣  Indexer un nouveau contenu:"
curl -s -X POST "${BASE_URL}/index" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Article Curl",
    "description": "Article créé via curl",
    "text": "Ceci est un article de test créé via script curl pour tester l'\''indexation",
    "url": "https://example.com/test-curl-' $(date +%s) '",
    "tags": ["test", "curl", "api"],
    "category": "tech"
  }' | jq '.message'

echo ""
echo "✅ Tests terminés!"
echo ""
echo "💡 Pour modifier les requêtes, éditez les paramètres dans ce script."
