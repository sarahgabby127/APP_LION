/**
 * Script de test et de remplissage initial de la base de données
 * Exécutez: node seedData.js
 */

require('dotenv').config();
const connectDB = require('./database/connection');
const Content = require('./models/Content');
const IndexerService = require('./services/indexer');

const sampleContents = [
  {
    title: 'Introduction à Node.js',
    description: 'Apprenez les bases de Node.js et créez des applications serveur performantes',
    text: 'Node.js est une plateforme JavaScript pour construire des applications réseau rapides et scalables. Il utilise une architecture orientée événements et non-bloquante pour servir les données efficacement. Node.js est idéal pour les applications en temps réel, les APIs et les serveurs web.',
    tags: ['nodejs', 'javascript', 'backend', 'tutorial'],
    url: 'https://example.com/nodejs-intro',
    category: 'tech',
    image: 'https://via.placeholder.com/200'
  },
  {
    title: 'Express.js Guide Complet',
    description: 'Framework minimaliste pour créer des applications web et des APIs',
    text: 'Express.js est un framework web minimal et flexible qui fournit un ensemble robuste de fonctionnalités pour les applications web et mobile. Il est connu pour son middleware, son routage et ses performances.',
    tags: ['express', 'nodejs', 'api', 'framework'],
    url: 'https://example.com/express-guide',
    category: 'tech',
    image: 'https://via.placeholder.com/200'
  },
  {
    title: 'MongoDB: Base de Données NoSQL',
    description: 'Stockez vos données de façon flexible avec MongoDB',
    text: 'MongoDB est une base de données NoSQL orientée documents qui stocke les données en format JSON-like (BSON). Elle offre une flexibilité de schéma, une scalabilité horizontale et une querylanguage puissante.',
    tags: ['mongodb', 'nosql', 'database', 'backend'],
    url: 'https://example.com/mongodb-guide',
    category: 'tech',
    image: 'https://via.placeholder.com/200'
  },
  {
    title: 'JavaScript ES6: Les Nouveautés',
    description: 'Découvrez les features modernes de JavaScript',
    text: 'ES6 a introduit des fonctionnalités révolutionnaires comme les arrow functions, les classes, les promises, async/await, destructuring et bien d\'autres. Ces features font de JavaScript un langage plus puissant et expressif.',
    tags: ['javascript', 'es6', 'programming', 'tutorial'],
    url: 'https://example.com/javascript-es6',
    category: 'tech',
    image: 'https://via.placeholder.com/200'
  },
  {
    title: 'REST API Best Practices',
    description: 'Principes et bonnes pratiques pour construire des APIs REST',
    text: 'Une bonne API REST doit suivre les conventions HTTP, utiliser les bons status codes, implémenter la pagination, la validation, l\'authentification et l\'autorisation correctement. Elle doit aussi être bien documentée et versionnée.',
    tags: ['api', 'rest', 'architecture', 'best-practices'],
    url: 'https://example.com/rest-api-best-practices',
    category: 'tech',
    image: 'https://via.placeholder.com/200'
  },
  {
    title: 'Git et GitHub pour les Développeurs',
    description: 'Maîtrisez le contrôle de version avec Git',
    text: 'Git est un système de contrôle de version distribué essentiellement pour tout développeur. GitHub est la plateforme populaire pour héberger des repos Git. Apprenez les commandes essentielles, le workflow branching et la collaboration.',
    tags: ['git', 'github', 'version-control', 'devops'],
    url: 'https://example.com/git-github',
    category: 'tech',
    image: 'https://via.placeholder.com/200'
  },
  {
    title: 'Sécurité des Applications Web',
    description: 'Protégez vos applications contre les vulnérabilités courantes',
    text: 'La sécurité est critique pour toutes les applications web. Les menaces incluent l\'injection SQL, XSS, CSRF, authentification faible, et exposition de données sensibles. Implémentez des mesures de sécurité comme le hashing de mots de passe, HTTPS, les headers de sécurité.',
    tags: ['security', 'web', 'protection', 'best-practices'],
    url: 'https://example.com/web-security',
    category: 'tech',
    image: 'https://via.placeholder.com/200'
  },
  {
    title: 'Optimisation des Performances Web',
    description: 'Rendez votre site web plus rapide et plus efficace',
    text: 'La performance est essentielle pour l\'experience utilisateur. Optimisez avec la minification, la compression, le lazy loading, la mise en cache, le CDN, la compression d\'images et l\'élimination du CSS non utilisé.',
    tags: ['performance', 'optimization', 'web', 'frontend'],
    url: 'https://example.com/web-performance',
    category: 'tech',
    image: 'https://via.placeholder.com/200'
  },
  {
    title: 'Docker et Containerization',
    description: 'Containerisez vos applications avec Docker',
    text: 'Docker permet d\'empaqueter votre application et toutes ses dépendances dans un conteneur léger et portable. Cela garantit la cohérence entre l\'environnement de développement, de test et de production.',
    tags: ['docker', 'containerization', 'devops', 'infrastructure'],
    url: 'https://example.com/docker-guide',
    category: 'tech',
    image: 'https://via.placeholder.com/200'
  },
  {
    title: 'React.js: Bibliothèque de Frontend',
    description: 'Créez des interfaces utilisateur interactives avec React',
    text: 'React est une bibliothèque JavaScript pour construire des interfaces utilisateur avec des composants réutilisables. Elle utilise le Virtual DOM pour optimiser les mises à jour du DOM et offre un flux de données unidirectionnel.',
    tags: ['react', 'javascript', 'frontend', 'library'],
    url: 'https://example.com/react-guide',
    category: 'tech',
    image: 'https://via.placeholder.com/200'
  }
];

async function seedDatabase() {
  try {
    console.log('📊 Démarrage du remplissage de la base de données...');

    // Connecter à MongoDB
    await connectDB();

    // Vérifier si des contenus existent déjà
    const existingCount = await Content.countDocuments();
    if (existingCount > 0) {
      console.log(`ℹ️  La base de données contient déjà ${existingCount} document(s).`);
      const response = await new Promise((resolve) => {
        process.stdout.write('Voulez-vous continuer et ajouter de nouveaux contenus? (y/n): ');
        process.stdin.once('data', (data) => {
          resolve(data.toString().trim().toLowerCase());
        });
      });

      if (response !== 'y') {
        console.log('Opération annulée.');
        process.exit(0);
      }

      // Supprimer les anciens contenus
      await Content.deleteMany({});
      console.log('✅ Anciens contenus supprimés');
    }

    // Indexer les contenus d'exemple
    console.log(`🔍 Indexation de ${sampleContents.length} contenus...`);
    const results = await IndexerService.indexBulkContent(sampleContents);

    console.log(`✅ ${results.length} contenus ont été indexés avec succès!`);

    // Afficher les statistiques
    const stats = await IndexerService.getIndexStats();
    console.log('\n📈 Statistiques de l\'index:');
    console.log(`   - Nombre total de contenus: ${stats.totalContents}`);
    console.log(`   - Nombre de tags uniques: ${stats.totalTags}`);
    console.log(`   - Catégories: ${stats.categories.join(', ')}`);

    console.log('\n✨ Remplissage initial terminé!');
    console.log('Vous pouvez maintenant démarrer le serveur avec: npm start');

    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur lors du remplissage de la base de données:', error.message);
    process.exit(1);
  }
}

// Exécuter le seed
seedDatabase();
