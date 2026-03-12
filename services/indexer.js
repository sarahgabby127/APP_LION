const natural = require('natural');
const Content = require('../models/Content');

// Initialiser le stemmer (extraction de la racine des mots)
const stemmer = natural.PorterStemmer;

class IndexerService {
  /**
   * Indexe un nouveau contenu dans la base de données
   */
  static async indexContent(contentData) {
    try {
      // Vérifier si l'URL existe déjà
      const existing = await Content.findOne({ url: contentData.url });
      
      if (existing) {
        return await Content.findByIdAndUpdate(existing._id, contentData, { new: true });
      }
      
      const content = new Content(contentData);
      const savedContent = await content.save();
      
      console.log(`Contenu indexé: ${savedContent.title}`);
      return savedContent;
    } catch (error) {
      console.error('Erreur lors de l\'indexation:', error.message);
      throw error;
    }
  }

  /**
   * Indexe plusieurs contenus en masse
   */
  static async indexBulkContent(contentArray) {
    try {
      const results = [];
      
      for (const item of contentArray) {
        const result = await this.indexContent(item);
        results.push(result);
      }
      
      console.log(`${results.length} contenus indexés avec succès`);
      return results;
    } catch (error) {
      console.error('Erreur lors de l\'indexation en masse:', error.message);
      throw error;
    }
  }

  /**
   * Supprime un contenu de l'index
   */
  static async removeContent(url) {
    try {
      const result = await Content.deleteOne({ url });
      return result;
    } catch (error) {
      console.error('Erreur lors de la suppression:', error.message);
      throw error;
    }
  }

  /**
   * Réindexe tous les contenus (utile pour la maintenance)
   */
  static async reindexAll() {
    try {
      const contents = await Content.find();
      console.log(`Réindexation de ${contents.length} contenus...`);
      return contents;
    } catch (error) {
      console.error('Erreur lors de la réindexation:', error.message);
      throw error;
    }
  }

  /**
   * Calcule un score de pertinence pour un contenu par rapport à une requête
   */
  static calculateRelevanceScore(query, content, textScore = 1) {
    let score = textScore;
    
    // Normaliser la requête
    const queryLowerCase = query.toLowerCase();
    const queryTerms = queryLowerCase.split(' ').filter(term => term.length > 0);
    
    // Bonus si les mots clés correspondent au titre
    const titleLowerCase = content.title.toLowerCase();
    queryTerms.forEach(term => {
      if (titleLowerCase.includes(term)) {
        score += 3; // Forte pertinence si le mot est dans le titre
      }
    });

    // Bonus si les tags correspondent
    if (content.tags && content.tags.length > 0) {
      const tagsLowerCase = content.tags.map(tag => tag.toLowerCase());
      queryTerms.forEach(term => {
        if (tagsLowerCase.includes(term)) {
          score += 2;
        }
      });
    }

    // Normaliser par le nombre de mots de la requête
    score = score / Math.sqrt(queryTerms.length);

    // Bonus par vue (contenu populaire)
    score += (content.viewCount / 100);

    return Math.round(score * 100) / 100;
  }

  /**
   * Tokenize et stemme un texte
   */
  static tokenizeAndStem(text) {
    const tokenizer = new natural.WordTokenizer();
    const tokens = tokenizer.tokenize(text.toLowerCase());
    
    return tokens
      .filter(token => token.length > 2) // Filtrer les mots courts
      .map(token => stemmer.stem(token))
      .filter(token => !this.isStopWord(token));
  }

  /**
   * Vérifie si un mot est une stopword (mot vide)
   */
  static isStopWord(word) {
    const stopWords = [
      'et', 'de', 'le', 'la', 'un', 'une', 'des', 'à', 'en', 'pour', 'par',
      'sur', 'avec', 'du', 'au', 'aux', 'plus', 'moins', 'que', 'qui',
      'dans', 'si', 'être', 'avoir', 'faire', 'aller', 'venir', 'the', 'a',
      'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'is'
    ];
    
    return stopWords.includes(word);
  }

  /**
   * Récupère des statistiques sur l'index
   */
  static async getIndexStats() {
    try {
      const totalContents = await Content.countDocuments();
      const totalTags = await Content.distinct('tags');
      const categories = await Content.distinct('category');
      
      return {
        totalContents,
        totalTags: totalTags.length,
        categories,
        lastUpdated: new Date()
      };
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques:', error.message);
      throw error;
    }
  }
}

module.exports = IndexerService;
