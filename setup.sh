#!/bin/bash

# 🚀 Script de configuration initiale rapide
# Exécutez: bash setup.sh

echo "=========================================="
echo "  🔍 Moteur de Recherche - Configuration"
echo "=========================================="
echo ""

# Vérifier Node.js
echo "1️⃣  Vérification de Node.js..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js n'est pas installé"
    echo "   Télécharger depuis: https://nodejs.org/"
    exit 1
fi
echo "✅ Node.js: $(node --version)"

# Vérifier npm
echo ""
echo "2️⃣  Vérification de npm..."
if ! command -v npm &> /dev/null; then
    echo "❌ npm n'est pas installé"
    exit 1
fi
echo "✅ npm: $(npm --version)"

# Vérifier MongoDB
echo ""
echo "3️⃣  Vérification de MongoDB..."
if command -v mongod &> /dev/null || command -v mongo &> /dev/null; then
    echo "✅ MongoDB trouvé (véria que le service est lancé)"
else
    echo "⚠️  MongoDB n'est pas détecté"
    echo "   Options:"
    echo "   1. Installer MongoDB: https://www.mongodb.com/try/download/community"
    echo "   2. Utiliser MongoDB Atlas: https://www.mongodb.com/cloud/atlas"
fi

# Installer les dépendances
echo ""
echo "4️⃣  Installation des dépendances npm..."
npm install

# Créer .env s'il n'existe pas
echo ""
echo "5️⃣  Configuration du fichier .env..."
if [ ! -f ".env" ]; then
    echo "PORT=5000" > .env
    echo "MONGODB_URI=mongodb://localhost:27017/search-engine" >> .env
    echo "NODE_ENV=development" >> .env
    echo "✅ Fichier .env créé"
else
    echo "✅ Fichier .env existe déjà"
fi

# Instruction en attente
echo ""
echo "=========================================="
echo "  ✨ Configuration terminée!"
echo "=========================================="
echo ""
echo "Prochaines étapes:"
echo ""
echo "1️⃣  Démarrer MongoDB:"
echo "   - Windows: mongod"
echo "   - macOS: brew services start mongodb-community"
echo "   - Linux: sudo systemctl start mongod"
echo ""
echo "2️⃣  Remplir la base de données:"
echo "   node seedData.js"
echo ""
echo "3️⃣  Lancer le serveur:"
echo "   npm start"
echo ""
echo "4️⃣  Accéder à l'application:"
echo "   http://localhost:5000"
echo ""
echo "=========================================="
