const Content = require('../models/Content');
const SearchHistory = require('../models/SearchHistory');
const IndexerService = require('./indexer');
const { Levenshtein } = require('levenshtein');

class SearchService {
  /**
   * Effectue une recherche texte sur la base de données
   */
  static async search(query, options = {}) {
    try {
      const page = options.page || 1;
      const limit = options.limit || 10;
      const skip = (page - 1) * limit;
      const sortBy = options.sortBy || 'relevance'; // relevance ou date
      const category = options.category || null;

      // Valider la requête
      if (!query || query.trim().length === 0) {
        throw new Error('La requête de recherche ne peut pas être vide');
      }

      // Construire le filtre
      let filter = {};
      if (category) {
        filter.category = category;
      }

      // Chercher en utilisant l'index texte MongoDB
      const searchQuery = Content.find(
        {
          $text: { $search: query },
          ...filter
        },
        { score: { $meta: 'textScore' } }
      );

      // Compter les résultats totaux
      const totalResults = await Content.countDocuments({
        $text: { $search: query },
        ...filter
      });

      // Obtenir les documents
      let results = await searchQuery
        .sort(sortBy === 'date' ? { createdAt: -1 } : { score: { $meta: 'textScore' } })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec();

      // Enrichir les résultats avec des scores de pertinence personnalisés
      results = results.map(result => {
        const customScore = IndexerService.calculateRelevanceScore(
          query,
          result,
          result.score || 1
        );
        return {
          ...result,
          relevanceScore: customScore,
          highlightedTitle: this.highlightQuery(result.title, query),
          highlightedDescription: this.highlightQuery(result.description, query)
        };
      });

      // Re-trier par score personnalisé si pertinence
      if (sortBy === 'relevance') {
        results.sort((a, b) => b.relevanceScore - a.relevanceScore);
      }

      // Sauvegarder l'historique de recherche
      await SearchHistory.create({
        query,
        resultsCount: totalResults,
        filter: category || null
      });

      // Incrémenter le compteur de vues des résultats
      const resultIds = results.map(r => r._id);
      await Content.updateMany(
        { _id: { $in: resultIds } },
        { $inc: { viewCount: 1 } }
      );

      return {
        query,
        totalResults,
        pageSize: limit,
        currentPage: page,
        totalPages: Math.ceil(totalResults / limit),
        results
      };
    } catch (error) {
      console.error('Erreur lors de la recherche:', error.message);
      throw error;
    }
  }

  /**
   * Effectue une recherche avec correction orthographique
   */
  static async searchWithSpellCorrection(query, options = {}) {
    try {
      // Essayer d'abord la recherche standard
      let results = await this.search(query, options);

      // Si peu de résultats, essayer de corriger l'orthographe
      if (results.totalResults === 0) {
        const correctedQuery = await this.correctSpelling(query);
        
        if (correctedQuery !== query) {
          console.log(`Requête corrigée: "${query}" -> "${correctedQuery}"`);
          results = await this.search(correctedQuery, options);
          results.originalQuery = query;
          results.correctedQuery = correctedQuery;
        }
      }

      return results;
    } catch (error) {
      console.error('Erreur lors de la recherche avec correction:', error.message);
      throw error;
    }
  }

  /**
   * Corrige les fautes d'orthographe d'une requête
   */
  static async correctSpelling(query) {
    try {
      const words = query.split(' ');
      
      // Pour chaque mot, trouver les contenus qui pourraient correspondre
      const correctedWords = await Promise.all(
        words.map(async (word) => {
          if (word.length < 3) return word; // Ne pas corriger les mots courts

          // Chercher les mots similaires dans les titres et tags
          const similarWords = new Set();
          const contents = await Content.find(
            { $text: { $search: word } },
            { title: 1, tags: 1 }
          ).limit(50);

          contents.forEach(content => {
            if (content.title) {
              const titleWords = content.title.split(/\s+/);
              titleWords.forEach(w => {
                if (this.levenshteinDistance(word, w) <= 2) {
                  similarWords.add(w);
                }
              });
            }
            if (content.tags) {
              content.tags.forEach(tag => {
                if (this.levenshteinDistance(word, tag) <= 1) {
                  similarWords.add(tag);
                }
              });
            }
          });

          // Retourner le mot le plus proche, ou le mot original
          if (similarWords.size > 0) {
            return Array.from(similarWords).sort((a, b) =>
              this.levenshteinDistance(word, a) - this.levenshteinDistance(word, b)
            )[0];
          }

          return word;
        })
      );

      return correctedWords.join(' ');
    } catch (error) {
      console.error('Erreur lors de la correction orthographique:', error.message);
      return query;
    }
  }

  /**
   * Distance de Levenshtein (similitude entre deux mots)
   */
  static levenshteinDistance(str1, str2) {
    const len1 = str1.length;
    const len2 = str2.length;
    const matrix = Array(len1 + 1).fill(null).map(() => Array(len2 + 1).fill(0));

    for (let i = 0; i <= len1; i++) matrix[i][0] = i;
    for (let j = 0; j <= len2; j++) matrix[0][j] = j;

    for (let i = 1; i <= len1; i++) {
      for (let j = 1; j <= len2; j++) {
        const cost = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[i][j] = Math.min(
          matrix[i - 1][j] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j - 1] + cost
        );
      }
    }

    return matrix[len1][len2];
  }

  /**
   * Suggestions automatiques pendant que l'utilisateur tape
   */
  static async getAutocompleteSuggestions(prefix, limit = 5) {
    try {
      if (!prefix || prefix.trim().length < 2) {
        return [];
      }

      const prefixLowerCase = prefix.toLowerCase();

      // Chercher dans l'historique de recherche
      const historySuggestions = await SearchHistory.aggregate([
        {
          $match: {
            query: { $regex: `^${prefixLowerCase}`, $options: 'i' }
          }
        },
        {
          $group: {
            _id: '$query',
            count: { $sum: 1 }
          }
        },
        {
          $sort: { count: -1 }
        },
        {
          $limit: limit
        }
      ]);

      // Chercher dans les titres et tags
      const contentSuggestions = await Content.aggregate([
        {
          $match: {
            $or: [
              { title: { $regex: `^${prefixLowerCase}`, $options: 'i' } },
              { tags: { $regex: `^${prefixLowerCase}`, $options: 'i' } }
            ]
          }
        },
        {
          $limit: limit * 2
        },
        {
          $project: {
            _id: 0,
            text: { $cond: [
              { $regexMatch: { input: '$title', regex: `^${prefixLowerCase}`, options: 'i' } },
              '$title',
              { $arrayElemAt: ['$tags', 0] }
            ] }
          }
        }
      ]);

      // Combiner et dédupliquer
      const suggestions = new Set();
      historySuggestions.forEach(s => suggestions.add(s._id));
      contentSuggestions.forEach(s => suggestions.add(s.text));

      return Array.from(suggestions).slice(0, limit);
    } catch (error) {
      console.error('Erreur lors de l\'autocomplétion:', error.message);
      return [];
    }
  }

  /**
   * Met en surbrillance les termes de recherche dans le texte
   */
  static highlightQuery(text, query) {
    if (!text) return text;

    const words = query.split(' ').filter(w => w.length > 0);
    let highlighted = text;

    words.forEach(word => {
      const regex = new RegExp(`(${word})`, 'gi');
      highlighted = highlighted.replace(regex, '<mark>$1</mark>');
    });

    return highlighted;
  }

  /**
   * Obtient l'historique des recherches
   */
  static async getSearchHistory(limit = 10) {
    try {
      return await SearchHistory.find()
        .sort({ timestamp: -1 })
        .limit(limit)
        .lean();
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'historique:', error.message);
      throw error;
    }
  }

  /**
   * Obtient les recherches les plus fréquentes
   */
  static async getTopSearches(limit = 10) {
    try {
      return await SearchHistory.aggregate([
        {
          $group: {
            _id: '$query',
            count: { $sum: 1 },
            totalResults: { $sum: '$resultsCount' }
          }
        },
        {
          $sort: { count: -1 }
        },
        {
          $limit: limit
        }
      ]);
    } catch (error) {
      console.error('Erreur lors de la récupération des recherches populaires:', error.message);
      throw error;
    }
  }

  /**
   * Obtient des statistiques de recherche
   */
  static async getSearchStatistics() {
    try {
      const totalSearches = await SearchHistory.countDocuments();
      const uniqueQueries = await SearchHistory.distinct('query');
      const avgResultsPerSearch = await SearchHistory.aggregate([
        {
          $group: {
            _id: null,
            avgResults: { $avg: '$resultsCount' }
          }
        }
      ]);

      return {
        totalSearches,
        uniqueQueries: uniqueQueries.length,
        avgResultsPerSearch: avgResultsPerSearch[0]?.avgResults || 0,
        topSearches: await this.getTopSearches(5)
      };
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques:', error.message);
      throw error;
    }
  }
}

module.exports = SearchService;
