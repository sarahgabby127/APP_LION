#!/usr/bin/env node

/**
 * Script CLI pour tester rapidement le moteur de recherche
 * Usage: node cli.js search "nodejs"
 *        node cli.js stats
 *        node cli.js index "Title" "Description" "Text" "url.com" "tag1,tag2"
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Content = require('./models/Content');
const SearchService = require('./services/search');
const IndexerService = require('./services/indexer');

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/search-engine', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
  } catch (error) {
    console.error('Erreur de connexion:', error.message);
    process.exit(1);
  }
}

async function search(query) {
  try {
    console.log(`\n🔍 Recherche: "${query}"\n`);
    
    const results = await SearchService.search(query, {
      page: 1,
      limit: 5,
      sortBy: 'relevance'
    });

    console.log(`Résultats trouvés: ${results.totalResults}\n`);
    
    if (results.results.length === 0) {
      console.log('Aucun résultat');
      return;
    }

    results.results.forEach((result, i) => {
      console.log(`${i + 1}. ${result.title}`);
      console.log(`   Pertinence: ${Math.round(result.relevanceScore * 100)}%`);
      console.log(`   URL: ${result.url}`);
      console.log(`   Vues: ${result.viewCount}\n`);
    });
  } catch (error) {
    console.error('Erreur:', error.message);
  }
}

async function stats() {
  try {
    console.log('\n📊 Statistiques\n');
    
    const searchStats = await SearchService.getSearchStatistics();
    const indexStats = await IndexerService.getIndexStats();

    console.log('Recherches:');
    console.log(`- Total: ${searchStats.totalSearches}`);
    console.log(`- Uniques: ${searchStats.uniqueQueries}`);
    console.log(`- Résultats moyen: ${Math.round(searchStats.avgResultsPerSearch)}\n`);

    console.log('Index:');
    console.log(`- Documents: ${indexStats.totalContents}`);
    console.log(`- Tags: ${indexStats.totalTags}`);
    console.log(`- Catégories: ${indexStats.categories.join(', ')}\n`);

    if (searchStats.topSearches && searchStats.topSearches.length > 0) {
      console.log('Top 5 recherches:');
      searchStats.topSearches.slice(0, 5).forEach((s, i) => {
        console.log(`${i + 1}. "${s._id}" (${s.count}x)`);
      });
    }
  } catch (error) {
    console.error('Erreur:', error.message);
  }
}

async function indexContent(title, description, text, url, tags) {
  try {
    console.log('\n📝 Indexation d\'un contenu\n');
    
    const content = await IndexerService.indexContent({
      title,
      description,
      text,
      url,
      tags: tags ? tags.split(',').map(t => t.trim()) : [],
      category: 'general'
    });

    console.log('✅ Contenu indexé:');
    console.log(`   Titre: ${content.title}`);
    console.log(`   URL: ${content.url}`);
    console.log(`   Tags: ${content.tags.join(', ')}\n`);
  } catch (error) {
    console.error('Erreur:', error.message);
  }
}

async function list() {
  try {
    console.log('\n📋 Tous les contenus\n');
    
    const contents = await Content.find().limit(10);
    
    contents.forEach((c, i) => {
      console.log(`${i + 1}. ${c.title}`);
      console.log(`   ${c.url}`);
      console.log(`   Vues: ${c.viewCount}\n`);
    });
  } catch (error) {
    console.error('Erreur:', error.message);
  }
}

async function autocomplete(prefix) {
  try {
    console.log(`\n💡 Suggestions pour "${prefix}"\n`);
    
    const suggestions = await SearchService.getAutocompleteSuggestions(prefix, 5);
    
    suggestions.forEach((s, i) => {
      console.log(`${i + 1}. ${s}`);
    });
    console.log('');
  } catch (error) {
    console.error('Erreur:', error.message);
  }
}

async function main() {
  const command = process.argv[2];
  const args = process.argv.slice(3);

  await connectDB();

  switch (command) {
    case 'search':
      if (!args[0]) {
        console.log('Usage: node cli.js search "query"');
        break;
      }
      await search(args[0]);
      break;

    case 'stats':
      await stats();
      break;

    case 'index':
      if (args.length < 4) {
        console.log('Usage: node cli.js index "title" "description" "text" "url" "tag1,tag2"');
        break;
      }
      await indexContent(args[0], args[1], args[2], args[3], args[4]);
      break;

    case 'list':
      await list();
      break;

    case 'autocomplete':
      if (!args[0]) {
        console.log('Usage: node cli.js autocomplete "prefix"');
        break;
      }
      await autocomplete(args[0]);
      break;

    case 'help':
      console.log(`
Commandes disponibles:

  search "query"              - Rechercher
  stats                       - Afficher les statistiques
  index "t" "d" "x" "u" "tags" - Indexer un contenu
  list                        - Lister les contenus
  autocomplete "prefix"       - Autocomplétion
  help                        - Afficher cette aide

Exemples:
  node cli.js search "nodejs"
  node cli.js stats
  node cli.js index "Node.js" "Framework" "Node is..." "url.com" "tech,backend"
      `);
      break;

    default:
      console.log('❓ Commande inconnue. Tapez: node cli.js help');
  }

  mongoose.connection.close();
}

main().catch(console.error);
