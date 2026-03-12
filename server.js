require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./database/connection');
const searchRoutes = require('./routes/search');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir les fichiers statiques
app.use(express.static(path.join(__dirname, 'public')));

// Routes API
app.use('/api', searchRoutes);

// Route de santé pour vérifier l'état du serveur
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Serveur en bonne santé',
    timestamp: new Date().toISOString()
  });
});

// Index HTML pour les autres routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Gestion des erreurs globales
app.use((err, req, res, next) => {
  console.error('Erreur:', err.message);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Erreur interne du serveur'
  });
});

// Route 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route non trouvée'
  });
});

// Démarrer le serveur
async function startServer() {
  try {
    // Connecter à MongoDB
    await connectDB();

    app.listen(PORT, () => {
      console.log(`🚀 Serveur lancé sur http://localhost:${PORT}`);
      console.log(`📝 Interface web disponible sur http://localhost:${PORT}`);
      console.log(`🔍 API disponible sur http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('Erreur au démarrage du serveur:', error.message);
    process.exit(1);
  }
}

startServer();

module.exports = app;
