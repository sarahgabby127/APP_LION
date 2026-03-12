@echo off
REM Script de configuration initiale rapide pour Windows
REM Double-cliquez sur ce fichier pour exécuter

echo.
echo ==========================================
echo   Moteur de Recherche - Configuration
echo ==========================================
echo.

REM Vérifier Node.js
echo 1. Verification de Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo X Node.js n'est pas installe
    echo   Telechargez depuis: https://nodejs.org/
    pause
    exit /b 1
)
echo OK Node.js: 
node --version

REM Vérifier npm
echo.
echo 2. Verification de npm...
npm --version >nul 2>&1
if errorlevel 1 (
    echo X npm n'est pas installe
    pause
    exit /b 1
)
echo OK npm:
npm --version

REM Installer les dépendances
echo.
echo 3. Installation des dependances npm...
call npm install

REM Créer .env s'il n'existe pas
echo.
echo 4. Configuration du fichier .env...
if not exist ".env" (
    (
        echo PORT=5000
        echo MONGODB_URI=mongodb://localhost:27017/search-engine
        echo NODE_ENV=development
    ) > .env
    echo OK Fichier .env cree
) else (
    echo OK Fichier .env existe deja
)

REM Instruction en attente
echo.
echo ==========================================
echo   Configuration terminnee!
echo ==========================================
echo.
echo Prochaines etapes:
echo.
echo 1. Demarrer MongoDB:
echo    mongod
echo.
echo 2. Remplir la base de donnees:
echo    node seedData.js
echo.
echo 3. Lancer le serveur:
echo    npm start
echo.
echo 4. Acceder a l'application:
echo    http://localhost:5000
echo.
echo ==========================================
echo.
pause
