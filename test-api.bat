@echo off
REM Script de test API pour Windows - Exécutez pour tester l'API

setlocal enabledelayedexpansion

set BASE_URL=http://localhost:5000/api

echo.
echo ==== Moteur de Recherche - Tests API ====
echo.

REM Test 1: Recherche simple
echo.
echo 1. Recherche simple ^(nodejs^):
curl -s "%BASE_URL%/search?q=nodejs" ^| jq ".results[0] | {title, relevanceScore, url}"

REM Test 2: Autocomplétion
echo.
echo 2. Autocomplétion ^(prefix: node^):
curl -s "%BASE_URL%/autocomplete?prefix=node&limit=5" ^| jq ".suggestions"

REM Test 3: Historique
echo.
echo 3. Historique des recherches:
curl -s "%BASE_URL%/history?limit=3" ^| jq ".history"

REM Test 4: Statistiques
echo.
echo 4. Statistiques globales:
curl -s "%BASE_URL%/statistics" ^| jq ".searchStatistics"

echo.
echo Tests termines!
echo.
