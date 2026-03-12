/**
 * Exemples d'utilisation du moteur de recherche
 * Fichier JavaScript pour tester les appels API
 */

// Configuration
const API_URL = 'http://localhost:5000/api';

// ============ EXEMPLES DE RECHERCHE ============

/**
 * Exemple 1: Recherche simple
 */
async function exemple1_RechercheSample() {
  const response = await fetch(`${API_URL}/search?q=javascript&page=1&limit=5`);
  const data = await response.json();
  
  console.log('Résultats de recherche:', data);
  console.log('Total:', data.totalResults);
  data.results.forEach(result => {
    console.log(`- ${result.title} (Pertinence: ${result.relevanceScore})`);
  });
}

/**
 * Exemple 2: Recherche avec filtres
 */
async function exemple2_RechercheAvecFiltres() {
  const params = {
    q: 'database',
    sortBy: 'date',  // ou 'relevance'
    category: 'tech',
    limit: 10,
    page: 1
  };
  
  const queryString = new URLSearchParams(params).toString();
  const response = await fetch(`${API_URL}/search?${queryString}`);
  const data = await response.json();
  
  return data;
}

/**
 * Exemple 3: Correction orthographique
 */
async function exemple3_CorrectionOrthographique() {
  const response = await fetch(`${API_URL}/search-with-correction?q=datbase`);
  const data = await response.json();
  
  if (data.correctedQuery) {
    console.log(`Requête corrigée: "${data.originalQuery}" -> "${data.correctedQuery}"`);
  }
  
  return data;
}

/**
 * Exemple 4: Autocomplétion
 */
async function exemple4_Autocomplétion() {
  const prefix = 'data';
  const response = await fetch(`${API_URL}/autocomplete?prefix=${prefix}&limit=5`);
  const data = await response.json();
  
  console.log(`Suggestions pour "${prefix}":`, data.suggestions);
  return data.suggestions;
}

/**
 * Exemple 5: Historique et statistiques
 */
async function exemple5_HistoriqueStatistiques() {
  // Historique
  const historyResponse = await fetch(`${API_URL}/history?limit=10`);
  const history = await historyResponse.json();
  console.log('Historique:', history);
  
  // Recherches populaires
  const topResponse = await fetch(`${API_URL}/top-searches?limit=5`);
  const topSearches = await topResponse.json();
  console.log('Recherches populaires:', topSearches);
  
  // Statistiques détaillées
  const statsResponse = await fetch(`${API_URL}/statistics`);
  const stats = await statsResponse.json();
  console.log('Statistiques:', stats);
}

// ============ EXEMPLES D'INDEXATION ============

/**
 * Exemple 6: Indexer un contenu
 */
async function exemple6_IndexerContenu() {
  const contenu = {
    title: 'Mon Article Incroyable',
    description: 'Description courte et attrayante',
    text: 'Contenu complet de l\'article avec tous les détails importants...',
    url: 'https://example.com/mon-article',
    tags: ['tag1', 'tag2', 'tag3'],
    category: 'tech',
    image: 'https://example.com/image.jpg'
  };
  
  const response = await fetch(`${API_URL}/index`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(contenu)
  });
  
  const data = await response.json();
  console.log('Contenu indexé:', data);
  return data;
}

/**
 * Exemple 7: Indexer plusieurs contenus
 */
async function exemple7_IndexerMultipleContenus() {
  const contenus = [
    {
      title: 'Article 1',
      description: 'Description 1',
      text: 'Texte 1',
      url: 'https://example.com/article1',
      tags: ['tag1'],
      category: 'tech'
    },
    {
      title: 'Article 2',
      description: 'Description 2',
      text: 'Texte 2',
      url: 'https://example.com/article2',
      tags: ['tag2'],
      category: 'news'
    }
  ];
  
  const response = await fetch(`${API_URL}/index-bulk`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: contenus })
  });
  
  const data = await response.json();
  console.log('Contenus indexés:', data);
  return data;
}

/**
 * Exemple 8: Supprimer un contenu
 */
async function exemple8_SupprimerContenu() {
  const response = await fetch(`${API_URL}/content`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: 'https://example.com/article-old' })
  });
  
  const data = await response.json();
  console.log('Contenu supprimé:', data);
  return data;
}

/**
 * Exemple 9: Récupérer les stats de l'index
 */
async function exemple9_StatsIndex() {
  const response = await fetch(`${API_URL}/index-stats`);
  const data = await response.json();
  
  console.log('Statistiques de l\'index:');
  console.log(`- Total: ${data.stats.totalContents} documents`);
  console.log(`- Tags: ${data.stats.totalTags}`);
  console.log(`- Catégories: ${data.stats.categories.join(', ')}`);
  
  return data;
}

// ============ EXEMPLE COMPLET D'UTILISATION ============

/**
 * Scénario complet: Recherche utilisateur
 */
async function scenarioComplet_RechercheUtilisateur() {
  try {
    console.log('=== SCÉNARIO COMPLET ===');
    
    // 1. L'utilisateur tape "databas"
    console.log('\n1. Utilisateur tape "databas"...');
    const suggestions = await exemple4_Autocomplétion_Prefix('databas');
    
    // 2. L'utilisateur corrige et cherche
    console.log('\n2. Résultats de recherche (avec correction)...');
    const results = await exemple3_CorrectionOrthographique();
    
    // 3. Afficher les statistiques
    console.log('\n3. Statistiques des recherches...');
    await exemple5_HistoriqueStatistiques();
    
  } catch (error) {
    console.error('Erreur:', error);
  }
}

/**
 * Autocomplétion avec préfixe personnalisé
 */
async function exemple4_Autocomplétion_Prefix(prefix) {
  const response = await fetch(`${API_URL}/autocomplete?prefix=${encodeURIComponent(prefix)}&limit=5`);
  const data = await response.json();
  console.log(`Suggestions pour "${prefix}":`, data.suggestions);
  return data.suggestions;
}

// Exporter les fonctions pour utilisation en module
export {
  exemple1_RechercheSample,
  exemple2_RechercheAvecFiltres,
  exemple3_CorrectionOrthographique,
  exemple4_Autocomplétion,
  exemple5_HistoriqueStatistiques,
  exemple6_IndexerContenu,
  exemple7_IndexerMultipleContenus,
  exemple8_SupprimerContenu,
  exemple9_StatsIndex,
  scenarioComplet_RechercheUtilisateur
};

// ============ INSTRUCTIONS D'UTILISATION ============
/*
Pour utiliser ce fichier:

1. Copier le contenu dans la console du navigateur (F12)
2. Ou importer dans un autre fichier JavaScript

Exemples:
- exemple1_RechercheSample()
- exemple4_Autocomplétion()
- exemple6_IndexerContenu()

Le serveur doit être lancé sur http://localhost:5000
*/
