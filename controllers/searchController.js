const SearchService = require('../services/search');
const IndexerService = require('../services/indexer');

class SearchController {
  /**
   * Endpoint de recherche principale
   */
  static async search(req, res) {
    try {
      const { q, page = 1, limit = 10, sortBy = 'relevance', category } = req.query;

      if (!q) {
        return res.status(400).json({
          success: false,
          error: 'Le paramètre de recherche (q) est requis'
        });
      }

      const results = await SearchService.search(q, {
        page: parseInt(page),
        limit: parseInt(limit),
        sortBy,
        category
      });

      res.json({
        success: true,
        ...results
      });
    } catch (error) {
      console.error('Erreur dans le contrôleur de recherche:', error.message);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Endpoint de recherche avec correction orthographique
   */
  static async searchWithCorrection(req, res) {
    try {
      const { q, page = 1, limit = 10, sortBy = 'relevance' } = req.query;

      if (!q) {
        return res.status(400).json({
          success: false,
          error: 'Le paramètre de recherche (q) est requis'
        });
      }

      const results = await SearchService.searchWithSpellCorrection(q, {
        page: parseInt(page),
        limit: parseInt(limit),
        sortBy
      });

      res.json({
        success: true,
        ...results
      });
    } catch (error) {
      console.error('Erreur dans la recherche avec correction:', error.message);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Endpoint d'autocomplétion
   */
  static async autocomplete(req, res) {
    try {
      const { prefix, limit = 5 } = req.query;

      if (!prefix) {
        return res.status(400).json({
          success: false,
          error: 'Le paramètre prefix est requis'
        });
      }

      const suggestions = await SearchService.getAutocompleteSuggestions(
        prefix,
        parseInt(limit)
      );

      res.json({
        success: true,
        prefix,
        suggestions
      });
    } catch (error) {
      console.error('Erreur dans l\'autocomplétion:', error.message);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Endpoint d'historique de recherche
   */
  static async history(req, res) {
    try {
      const { limit = 10 } = req.query;

      const history = await SearchService.getSearchHistory(parseInt(limit));

      res.json({
        success: true,
        history
      });
    } catch (error) {
      console.error('Erreur dans la récupération de l\'historique:', error.message);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Endpoint des recherches les plus populaires
   */
  static async topSearches(req, res) {
    try {
      const { limit = 10 } = req.query;

      const topSearches = await SearchService.getTopSearches(parseInt(limit));

      res.json({
        success: true,
        topSearches
      });
    } catch (error) {
      console.error('Erreur dans la récupération des recherches populaires:', error.message);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Endpoint des statistiques de recherche
   */
  static async statistics(req, res) {
    try {
      const stats = await SearchService.getSearchStatistics();
      const indexStats = await IndexerService.getIndexStats();

      res.json({
        success: true,
        searchStatistics: stats,
        indexStatistics: indexStats
      });
    } catch (error) {
      console.error('Erreur dans la récupération des statistiques:', error.message);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Endpoint pour indexer un nouveau contenu
   */
  static async indexContent(req, res) {
    try {
      const { title, description, text, tags = [], url, category, image } = req.body;

      if (!title || !description || !text || !url) {
        return res.status(400).json({
          success: false,
          error: 'Les paramètres requis sont: title, description, text, url'
        });
      }

      const content = await IndexerService.indexContent({
        title,
        description,
        text,
        tags,
        url,
        category,
        image
      });

      res.status(201).json({
        success: true,
        message: 'Contenu indexé avec succès',
        content
      });
    } catch (error) {
      console.error('Erreur lors de l\'indexation:', error.message);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Endpoint pour indexer plusieurs contenus
   */
  static async indexBulkContent(req, res) {
    try {
      const { contents } = req.body;

      if (!Array.isArray(contents) || contents.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Un tableau de contenus est requis'
        });
      }

      const results = await IndexerService.indexBulkContent(contents);

      res.status(201).json({
        success: true,
        message: `${results.length} contenus indexés avec succès`,
        count: results.length
      });
    } catch (error) {
      console.error('Erreur lors de l\'indexation en masse:', error.message);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Endpoint pour supprimer un contenu
   */
  static async deleteContent(req, res) {
    try {
      const { url } = req.body;

      if (!url) {
        return res.status(400).json({
          success: false,
          error: 'Le paramètre URL est requis'
        });
      }

      const result = await IndexerService.removeContent(url);

      if (result.deletedCount === 0) {
        return res.status(404).json({
          success: false,
          error: 'Contenu non trouvé'
        });
      }

      res.json({
        success: true,
        message: 'Contenu supprimé avec succès'
      });
    } catch (error) {
      console.error('Erreur lors de la suppression:', error.message);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Endpoint pour obtenir les statistiques de l'index
   */
  static async indexStats(req, res) {
    try {
      const stats = await IndexerService.getIndexStats();

      res.json({
        success: true,
        stats
      });
    } catch (error) {
      console.error('Erreur dans la récupération des statistiques d\'index:', error.message);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = SearchController;
