# SuperMarket U Tycoon (v7) — 1 200 Vignettes WebP Individuelles, Onglet Produits Épuré & Économie Rentable

## Nouveautés V7
1. **Recadrage radical en 1 200 images individuelles propres (`www/assets/items/p_1.webp` à `p_1200.webp`)**
   - Plus aucun découpage CSS de planches : le script `scripts/build_item_sprites.py` découpe automatiquement les 48 planches 5×5, supprime les bordures de grille, masque les numéros imprimés dans le coin haut-gauche et recentre chaque article dans un carré propre **128 × 128 px WebP**.
   - **En local sur PC Windows** : double-cliquez sur **`preparer_jeu_local.bat`** (télécharge les 48 planches + génère les 1 200 vignettes WebP en 1 clic).
   - **Dans l'APK GitHub** : le workflow `.github/workflows/build-apk.yml` génère automatiquement les 1 200 vignettes WebP puis supprime les 48 grosses planches brutes pour un APK léger et 100 % hors-ligne.
2. **Onglet Produits épuré**
   - Suppression définitive du bouton de renommage (`✏️`), du clic sur les images d'articles, de la visionneuse de planches et du menu déroulant des planches.
   - Seuls l'article et sa vignette propre sont affichés, avec filtres **Recherche**, **Statut** et **Rayon**.
3. **Économie repensée pour garder le magasin facilement rentable**
   - **85 % des fournisseurs réglés automatiquement au fil des ventes** : le solde affiché correspond à votre vraie trésorerie disponible ; seul un **solde de 15 %** reste à régler au Jour 30.
   - **Charges fixes et salaires équilibrés** : chaque employé rapporte au moins 3× son salaire, et les charges annuelles (IS 10 % + CFE/TASCOM plafonnées) ne peuvent jamais couler le magasin.
   - **Indicateur de rentabilité en direct** dans l'onglet **Performance** (`✅ Magasin rentable` + provision exacte avant le Jour 30).
