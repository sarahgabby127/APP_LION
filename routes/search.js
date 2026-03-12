const express = require('express');
const router = express.Router();
const SearchController = require('../controllers/searchController');

// Routes de recherche
router.get('/search', SearchController.search);
router.get('/search-with-correction', SearchController.searchWithCorrection);
router.get('/autocomplete', SearchController.autocomplete);

// Routes d'historique et statistiques
router.get('/history', SearchController.history);
router.get('/top-searches', SearchController.topSearches);
router.get('/statistics', SearchController.statistics);

// Routes d'indexation
router.post('/index', SearchController.indexContent);
router.post('/index-bulk', SearchController.indexBulkContent);
router.delete('/content', SearchController.deleteContent);

// Routes d'information
router.get('/index-stats', SearchController.indexStats);

module.exports = router;
