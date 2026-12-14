@echo off
chcp 65001 >nul
echo =====================================================================
echo   SuperMarket U Tycoon (v7) - Preparation 100%% locale des 1 200 items
echo =====================================================================
echo.
python --version >nul 2>&1
if errorlevel 1 (
  echo [ERREUR] Python 3 n'est pas installe sur ce PC.
  echo Installez Python depuis python.org puis relancez ce fichier.
  pause
  exit /b 1
)

echo [1/3] Verification de Pillow...
python -m pip install --quiet pillow

echo [2/3] Telechargement des 48 planches Drive (si absentes)...
python scripts\fetch_article_planches.py

echo [3/3] Decoupage automatique en 1 200 vignettes individuelles propres (WebP)...
python scripts\build_item_sprites.py

echo.
echo =====================================================================
echo   TERMINE ! Les 1 200 vignettes sont dans www\assets\items\
echo   Ouvrez maintenant www\index.html pour jouer 100%% en local !
echo =====================================================================
pause
