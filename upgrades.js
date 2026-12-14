window.GAME_DATA = window.GAME_DATA || {};

window.GAME_DATA.DEPARTMENTS = [
  { id: 'direction', name: 'Direction / Magasin', short: 'Direction', icon: '👑', color: '#f59e0b', type: 'global', related: [] },
  { id: 'epicerie', name: 'Épicerie', short: 'Épicerie', icon: '🥫', color: '#ea580c', type: 'aisle', related: ['bazar', 'hygiene', 'liquide'] },
  { id: 'frais', name: 'Frais', short: 'Frais', icon: '🥛', color: '#0284c7', type: 'aisle', related: ['fromagerie', 'charcuterie', 'fruits_legumes'] },
  { id: 'fruits_legumes', name: 'Fruits & Légumes', short: 'Fruits & Lég.', icon: '🍎', color: '#16a34a', type: 'aisle', related: ['frais', 'boulangerie'] },
  { id: 'liquide', name: 'Liquide', short: 'Liquide', icon: '🥤', color: '#2563eb', type: 'aisle', related: ['alcool', 'epicerie', 'reserve'] },
  { id: 'alcool', name: 'Alcool', short: 'Alcool', icon: '🍷', color: '#7c3aed', type: 'aisle', related: ['liquide', 'epicerie'] },
  { id: 'hygiene', name: 'Hygiène & Beauté', short: 'Hygiène', icon: '🧴', color: '#ec4899', type: 'aisle', related: ['bazar', 'epicerie'] },
  { id: 'bazar', name: 'Bazar', short: 'Bazar', icon: '🧺', color: '#d97706', type: 'aisle', related: ['hygiene', 'epicerie'] },
  { id: 'boucherie', name: 'Boucherie', short: 'Boucherie', icon: '🥩', color: '#dc2626', type: 'trad', related: ['charcuterie', 'poissonnerie'] },
  { id: 'fromagerie', name: 'Fromagerie', short: 'Fromagerie', icon: '🧀', color: '#ca8a04', type: 'trad', related: ['frais', 'charcuterie'] },
  { id: 'poissonnerie', name: 'Poissonnerie', short: 'Poissonnerie', icon: '🐟', color: '#0891b2', type: 'trad', related: ['boucherie', 'frais'] },
  { id: 'charcuterie', name: 'Charcuterie', short: 'Charcuterie', icon: '🍖', color: '#b91c1c', type: 'trad', related: ['boucherie', 'fromagerie'] },
  { id: 'boulangerie', name: 'Boulangerie', short: 'Boulangerie', icon: '🥖', color: '#b45309', type: 'trad', related: ['fruits_legumes', 'epicerie'] },
  { id: 'caisses', name: 'Caisses', short: 'Caisses', icon: '🛒', color: '#0ea5e9', type: 'service', related: ['drive', 'direction'] },
  { id: 'drive', name: 'Drive', short: 'Drive', icon: '🚚', color: '#059669', type: 'service', related: ['reserve', 'caisses'] },
  { id: 'reserve', name: 'Réserve', short: 'Réserve', icon: '📦', color: '#64748b', type: 'service', related: ['drive', 'liquide'] }
];

window.GAME_DATA.UPGRADE_CATEGORIES = [
  { id: 'renovations', name: 'Grandes Rénovations', icon: '🏗️', desc: 'Sol complet, Éclairage LED intégral et Rayonnage/Gondoles de TOUT le magasin (gros travaux chers débloqués plus tard).' },
  { id: 'exterieur', name: 'Extérieur & Abords', icon: '🏪', desc: 'Enseigne lumineuse, parking clients/personnel et abris caddies.' },
  { id: 'general', name: 'Magasin Général', icon: '🏢', desc: 'Climatisation, chauffage, portes, caddies, paniers, quais, cour, tenues, murs et gerbeurs.' },
  { id: 'employes_space', name: 'Espace Employés', icon: '☕', desc: 'Vestiaire, ordinateur, toilettes, espace fumeur, salle de pause, machine à café.' },
  { id: 'reserve', name: 'Réserve', icon: '📦', desc: 'Racks palettes et agrandissement de la réserve.' },
  { id: 'drive', name: 'Drive', icon: '🚚', desc: 'Surface de travail, capacité personnel Drive, équipement préparation.' },
  { id: 'caisses', name: 'Caisses', icon: '💳', desc: 'Longueur des tapis, vitesse des tapis, signalisation Ouvert/Fermé.' },
  { id: 'frais', name: 'Rayon Frais', icon: '❄️', desc: 'Frigos, congélateurs, escabeaux, têtes de rayon, balisage, transpalettes.' },
  { id: 'epicerie', name: 'Rayon Épicerie', icon: '🥫', desc: 'Escabeaux, têtes de rayon, balisage publicitaire, transpalettes.' },
  { id: 'fruits_legumes', name: 'Fruits & Légumes', icon: '🍎', desc: 'Étals primeur bois, têtes de rayon saison, balisage, balances & brumisateurs.' },
  { id: 'bazar', name: 'Rayon Bazar', icon: '🧺', desc: 'Escabeaux, têtes de rayon, balisage, transpalettes.' },
  { id: 'hygiene', name: 'Hygiène & Beauté', icon: '🧴', desc: 'Escabeaux, têtes de rayon, balisage, transpalettes.' },
  { id: 'alcool', name: 'Alcool & Liquides', icon: '🍷', desc: 'Escabeaux, têtes de rayon, balisage cave, transpalettes.' },
  { id: 'trad_boucherie', name: 'Boucherie', icon: '🥩', desc: 'Vitrine réfrigérée, balisage publicitaire et équipement boucher.' },
  { id: 'trad_fromagerie', name: 'Fromagerie', icon: '🧀', desc: 'Vitrine affinage, balisage publicitaire et équipement fromager.' },
  { id: 'trad_poissonnerie', name: 'Poissonnerie', icon: '🐟', desc: 'Étal glace / vitrine, balisage et équipement poissonnier.' },
  { id: 'trad_charcuterie', name: 'Charcuterie', icon: '🍖', desc: 'Vitrine coupe, balisage et équipement trancheuse.' },
  { id: 'trad_boulangerie', name: 'Boulangerie', icon: '🥖', desc: 'Vitrine chaude, balisage et fours/pétrins professionnels.' }
];

function makeAisleUpgrades(cat, deptId, baseCost, includeFrigo) {
  const list = [];
  if (includeFrigo) {
    list.push(
      { id: `${cat}_frigo`, cat, dept: deptId, name: 'Frigos multi-niveaux', icon: '🧊', maxLvl: 10, baseCost: baseCost * 1.4, baseTime: 35, effect: { stockCap: 85, wasteRed: 0.03, attractiveness: 4 }, desc: 'Conservation optimale et capacité rayon frais accrue.' },
      { id: `${cat}_congelateur`, cat, dept: deptId, name: 'Congélateurs', icon: '❄️', maxLvl: 10, baseCost: baseCost * 1.5, baseTime: 40, effect: { stockCap: 95, marginBonus: 0.02, attractiveness: 4 }, desc: 'Meilleurs bacs surgelés basse consommation.' }
    );
  }
  list.push(
    { id: `${cat}_escabeau`, cat, dept: deptId, name: 'Escabeaux sécurité', icon: '🪜', maxLvl: 8, baseCost: baseCost * 0.7, baseTime: 16, effect: { restockSpeed: 0.06 }, desc: 'Accès rapide et sécurisé aux tablettes hautes.' },
    { id: `${cat}_tete_rayon`, cat, dept: deptId, name: 'Têtes de rayon (TG)', icon: '🏷️', maxLvl: 10, baseCost: baseCost * 1.2, baseTime: 25, effect: { salesMult: 0.07, attractiveness: 4 }, desc: 'Mise en avant promo en bout de gondole.' },
    { id: `${cat}_balisage`, cat, dept: deptId, name: 'Balisage publicitaire', icon: '📢', maxLvl: 10, baseCost: baseCost * 0.85, baseTime: 18, effect: { attractiveness: 6, marginBonus: 0.015 }, desc: 'Stop-rayons, PLV et affichages promotionnels.' },
    { id: `${cat}_transpalette`, cat, dept: deptId, name: 'Transpalettes électriques', icon: '🚜', maxLvl: 8, baseCost: baseCost * 1.3, baseTime: 28, effect: { restockSpeed: 0.09, stockCap: 40 }, desc: 'Déplacement rapide des palettes de la réserve au rayon.' }
  );
  return list;
}

function makeTradUpgrades(cat, deptId, label, baseCost) {
  return [
    { id: `${cat}_vitrine`, cat, dept: deptId, name: `Vitrine ${label}`, icon: '🪟', maxLvl: 10, baseCost: baseCost * 1.45, baseTime: 40, effect: { attractiveness: 7, salesMult: 0.07, wasteRed: 0.025 }, desc: `Vitrine métier haut de gamme pour ${label}.` },
    { id: `${cat}_balisage`, cat, dept: deptId, name: `Balisage pub ${label}`, icon: '📢', maxLvl: 10, baseCost: baseCost * 0.8, baseTime: 18, effect: { attractiveness: 5, marginBonus: 0.02 }, desc: 'Ardoises, étiquettes origine France et affiches promos.' },
    { id: `${cat}_equipement`, cat, dept: deptId, name: `Équipement ${label}`, icon: '🔪', maxLvl: 10, baseCost: baseCost * 1.35, baseTime: 35, effect: { restockSpeed: 0.09, wasteRed: 0.03, marginBonus: 0.02 }, desc: 'Outils professionnels (trancheuse, four, balance, billot).' }
  ];
}

window.GAME_DATA.UPGRADES = [
  // =========================================================================
  // GRANDES RÉNOVATIONS GLOBALES (TRÈS CHÈRES, LONG CHANTIER, VERROUILLÉES AU DÉBUT)
  // =========================================================================
  {
    id: 'ren_eclairage_global',
    cat: 'renovations',
    dept: 'direction',
    isMajor: true,
    minStoreLevel: 6,
    costMult: 1.70,
    name: 'Éclairage LED Intégral (Tout le magasin)',
    icon: '💡',
    maxLvl: 5,
    baseCost: 18500,
    baseTime: 110,
    effect: { attractiveness: 24, globalSalesMult: 0.07, elecReduction: 0.08, morale: 6 },
    desc: 'Remplace tout l\'éclairage de la surface de vente, réserve et caisses par des LED haute efficacité (-8% facture électricité / niv., +7% ventes globales).'
  },
  {
    id: 'ren_sol_global',
    cat: 'renovations',
    dept: 'direction',
    isMajor: true,
    minStoreLevel: 8,
    costMult: 1.75,
    name: 'Rénovation Sol Complet (Tout le magasin)',
    icon: '🧱',
    maxLvl: 5,
    baseCost: 28000,
    baseTime: 150,
    effect: { satisfaction: 12, restockSpeed: 0.12, attractiveness: 18, globalSalesMult: 0.05 },
    desc: 'Refait intégralement le carrelage grand trafic de tout le magasin, caisses et allées : roulage ultra-fluide (+12% réassort global) et image haut de gamme.'
  },
  {
    id: 'ren_rayonnage_global',
    cat: 'renovations',
    dept: 'direction',
    isMajor: true,
    minStoreLevel: 10,
    costMult: 1.80,
    name: 'Rayonnage & Gondoles Haute Capacité (Tout le magasin)',
    icon: '🗄️',
    maxLvl: 5,
    baseCost: 42000,
    baseTime: 190,
    effect: { allDeptStockCap: 350, globalSalesMult: 0.10, attractiveness: 20 },
    desc: 'Remplace et rehausse l\'ensemble des gondoles du supermarché : +350 capacité de stock sur CHAQUE rayon et +10% chiffre d\'affaires global !'
  },

  // EXTÉRIEUR & ABORDS
  { id: 'ext_enseigne', cat: 'exterieur', dept: 'direction', name: 'Enseigne évolutive (Grande & Lumineuse)', icon: '🚨', maxLvl: 10, baseCost: 1100, baseTime: 40, effect: { customerFlow: 0.10, attractiveness: 10 }, desc: 'Niv 1-3: Meilleure enseigne • Niv 4-6: Plus grosse enseigne • Niv 7-10: Enseigne lumineuse LED.' },
  { id: 'ext_parking_clients', cat: 'exterieur', dept: 'direction', name: 'Parking clients (Capacité & Propreté)', icon: '🅿️', maxLvl: 10, baseCost: 1250, baseTime: 45, effect: { customerFlow: 0.09, satisfaction: 5 }, desc: 'Plus de places, enrobé neuf et parking impeccable.' },
  { id: 'ext_parking_perso', cat: 'exterieur', dept: 'direction', name: 'Parking personnel', icon: '🚗', maxLvl: 8, baseCost: 750, baseTime: 30, effect: { morale: 6, restockSpeed: 0.03 }, desc: 'Places réservées aux équipes dès 3h00 du matin.' },
  { id: 'ext_abris_caddies', cat: 'exterieur', dept: 'direction', name: 'Emplacements caddies parking', icon: '🛒', maxLvl: 10, baseCost: 680, baseTime: 25, effect: { customerFlow: 0.05, satisfaction: 4 }, desc: 'Plus d\'abris à caddies sur le parking pour fluidifier les arrivées.' },

  // MAGASIN GÉNÉRAL
  { id: 'gen_clim', cat: 'general', dept: 'direction', name: 'Climatiseur magasin', icon: '❄️', maxLvl: 10, baseCost: 900, baseTime: 35, effect: { satisfaction: 6, morale: 4 }, desc: 'Confort thermique frais en été (augmente légèrement la conso électrique).' },
  { id: 'gen_chauffage', cat: 'general', dept: 'direction', name: 'Chauffage gaz magasin', icon: '🔥', maxLvl: 10, baseCost: 900, baseTime: 35, effect: { satisfaction: 6, morale: 4 }, desc: 'Chaleur homogène dès 3h00 et aux entrées (conso gaz).' },
  { id: 'gen_porte', cat: 'general', dept: 'direction', name: 'Porte d\'entrée automatique', icon: '🚪', maxLvl: 8, baseCost: 780, baseTime: 30, effect: { customerFlow: 0.06, satisfaction: 3, gasReduction: 0.03 }, desc: 'Sas rapide réduisant les pertes de chaleur (-3% gaz/niv.) et les bouchons.' },
  { id: 'gen_caddies', cat: 'general', dept: 'direction', name: 'Caddies clients', icon: '🛒', maxLvl: 10, baseCost: 620, baseTime: 20, effect: { basketSize: 0.06, satisfaction: 3 }, desc: 'Caddies plus grands et plus maniables = paniers moyens plus gros.' },
  { id: 'gen_paniers', cat: 'general', dept: 'direction', name: 'Meilleurs paniers clients', icon: '🧺', maxLvl: 10, baseCost: 480, baseTime: 18, effect: { basketSize: 0.04, customerFlow: 0.03 }, desc: 'Paniers à roulettes ergonomiques pour achats rapides.' },
  { id: 'gen_quai', cat: 'general', dept: 'reserve', name: 'Quai de chargement', icon: '🚛', maxLvl: 10, baseCost: 1300, baseTime: 45, effect: { reserveCap: 280, deliverySpeed: 0.12 }, desc: 'Déchargement rapide des camions de livraison.' },
  { id: 'gen_cour', cat: 'general', dept: 'reserve', name: 'Cour de stockage temporaire', icon: '🏗️', maxLvl: 8, baseCost: 1050, baseTime: 40, effect: { reserveCap: 220, restockSpeed: 0.05 }, desc: 'Zone tampon extérieure pour palettes et cartons.' },
  { id: 'gen_tenue', cat: 'general', dept: 'direction', name: 'Tenue des employés', icon: '👕', maxLvl: 8, baseCost: 580, baseTime: 15, effect: { satisfaction: 5, morale: 5 }, desc: 'Polos Super U soignés, chaussures de sécurité et confort.' },
  { id: 'gen_murs', cat: 'general', dept: 'direction', name: 'Murs, isolation & décoration', icon: '🎨', maxLvl: 8, baseCost: 1200, baseTime: 35, effect: { attractiveness: 6, satisfaction: 4, gasReduction: 0.04 }, desc: 'Revêtements muraux modernes et meilleure isolation thermique (-4% gaz/niv.).' },
  { id: 'gen_gerbeurs', cat: 'general', dept: 'reserve', name: 'Gerbeurs électriques', icon: '🏗️', maxLvl: 8, baseCost: 1350, baseTime: 35, effect: { restockSpeed: 0.08, reserveCap: 160 }, desc: 'Manutention en hauteur des palettes lourdes.' },

  // ESPACE EMPLOYÉS
  { id: 'emp_vestiaire', cat: 'employes_space', dept: 'direction', name: 'Vestiaire employés', icon: '🧥', maxLvl: 8, baseCost: 520, baseTime: 25, effect: { morale: 7, endurance: 8 }, desc: 'Casiers spacieux et propres pour toute l\'équipe.' },
  { id: 'emp_ordinateur', cat: 'employes_space', dept: 'direction', name: 'Ordinateur de gestion', icon: '💻', maxLvl: 8, baseCost: 680, baseTime: 20, effect: { restockSpeed: 0.05, wasteRed: 0.02 }, desc: 'Suivi informatisé des stocks, factures et chantiers de Manu.' },
  { id: 'emp_toilettes', cat: 'employes_space', dept: 'direction', name: 'Toilettes personnel', icon: '🚻', maxLvl: 8, baseCost: 480, baseTime: 25, effect: { morale: 6, satisfaction: 2 }, desc: 'Sanitaires impeccables et entretenus.' },
  { id: 'emp_fumeur', cat: 'employes_space', dept: 'direction', name: 'Espace fumeur abrité', icon: '🚬', maxLvl: 6, baseCost: 420, baseTime: 20, effect: { morale: 5 }, desc: 'Zone extérieure couverte et aménagée.' },
  { id: 'emp_pause', cat: 'employes_space', dept: 'direction', name: 'Salle de pause', icon: '🛋️', maxLvl: 10, baseCost: 780, baseTime: 35, effect: { morale: 10, endurance: 12 }, desc: 'Récupération accélérée entre les rushs.' },
  { id: 'emp_cafe', cat: 'employes_space', dept: 'direction', name: 'Machine à café pro', icon: '☕', maxLvl: 10, baseCost: 560, baseTime: 18, effect: { restockSpeed: 0.06, morale: 8 }, desc: 'Boost d\'énergie immédiat pour la prépa de 3h00 !' },

  // RÉSERVE
  { id: 'res_racks', cat: 'reserve', dept: 'reserve', name: 'Racks pour palettes', icon: '🪵', maxLvl: 10, baseCost: 950, baseTime: 35, effect: { reserveCap: 380, restockSpeed: 0.04 }, desc: 'Stockage vertical sécurisé des palettes.' },
  { id: 'res_agrandissement', cat: 'reserve', dept: 'reserve', name: 'Agrandissement réserve', icon: '📐', maxLvl: 10, baseCost: 1750, baseTime: 55, effect: { reserveCap: 650, deliverySpeed: 0.08 }, desc: 'Extension des m² pour absorber les gros arrivages.' },

  // DRIVE
  { id: 'drv_surface', cat: 'drive', dept: 'drive', name: 'Surface de travail Drive', icon: '🏗️', maxLvl: 10, baseCost: 1150, baseTime: 40, effect: { driveCap: 3, driveSpeed: 0.08 }, desc: 'Plus de zones de préparation et quais de retrait.' },
  { id: 'drv_personnel', cat: 'drive', dept: 'drive', name: 'Postes personnel Drive', icon: '👥', maxLvl: 8, baseCost: 980, baseTime: 30, effect: { driveCap: 2, driveSpeed: 0.12 }, desc: 'Permet de traiter plus de commandes Drive en parallèle.' },
  { id: 'drv_equipement', cat: 'drive', dept: 'drive', name: 'Équipement prépa commande Drive', icon: '📱', maxLvl: 10, baseCost: 880, baseTime: 28, effect: { driveSpeed: 0.14, driveValue: 0.08 }, desc: 'Douchettes vocales, chariots multi-bacs et frigos Drive.' },

  // CAISSES
  { id: 'cai_longueur', cat: 'caisses', dept: 'caisses', name: 'Longueur des tapis de caisse', icon: '📏', maxLvl: 10, baseCost: 820, baseTime: 30, effect: { checkoutCap: 3, satisfaction: 4 }, desc: 'Tapis plus longs pour accueillir de gros caddies sans bloquer.' },
  { id: 'cai_vitesse', cat: 'caisses', dept: 'caisses', name: 'Vitesse des tapis de caisse', icon: '⚡', maxLvl: 10, baseCost: 920, baseTime: 28, effect: { checkoutSpeed: 0.12, satisfaction: 4 }, desc: 'Défilement fluide accélérant chaque passage en caisse.' },
  { id: 'cai_signalisation', cat: 'caisses', dept: 'caisses', name: 'Signalisation Ouvert / Fermé', icon: '🚦', maxLvl: 8, baseCost: 520, baseTime: 18, effect: { checkoutSpeed: 0.06, satisfaction: 5 }, desc: 'Panneaux lumineux verts/rouges guidant efficacement la file.' },

  // RAYONS LIBRE-SERVICE (Équipements spécifiques, Sol/Lumière/Rayonnage regroupés en Grandes Rénovations)
  ...makeAisleUpgrades('frais', 'frais', 780, true),
  ...makeAisleUpgrades('epicerie', 'epicerie', 680, false),
  ...makeAisleUpgrades('bazar', 'bazar', 720, false),
  ...makeAisleUpgrades('hygiene', 'hygiene', 740, false),
  ...makeAisleUpgrades('alcool', 'alcool', 860, false),

  // FRUITS & LÉGUMES
  { id: 'fl_etalage', cat: 'fruits_legumes', dept: 'fruits_legumes', name: 'Étals primeur en bois', icon: '🪵', maxLvl: 10, baseCost: 780, baseTime: 30, effect: { stockCap: 90, attractiveness: 6, salesMult: 0.06 }, desc: 'Étals inclinés façon primeur mettant en valeur la fraîcheur.' },
  { id: 'fl_tete_rayon', cat: 'fruits_legumes', dept: 'fruits_legumes', name: 'Têtes de rayon saison', icon: '🏷️', maxLvl: 10, baseCost: 780, baseTime: 25, effect: { salesMult: 0.07, attractiveness: 5 }, desc: 'Îlots saisonniers et offres locales.' },
  { id: 'fl_balisage', cat: 'fruits_legumes', dept: 'fruits_legumes', name: 'Balisage publicitaire', icon: '📢', maxLvl: 10, baseCost: 560, baseTime: 18, effect: { attractiveness: 5, marginBonus: 0.02 }, desc: 'Ardoises producteurs locaux et origines France.' },
  { id: 'fl_equipement', cat: 'fruits_legumes', dept: 'fruits_legumes', name: 'Balances & brumisateurs', icon: '⚖️', maxLvl: 8, baseCost: 740, baseTime: 26, effect: { restockSpeed: 0.08, wasteRed: 0.04 }, desc: 'Balances intelligentes, brumisateurs et caisses pliables.' },

  // RAYONS TRADITIONNELS / MÉTIERS
  ...makeTradUpgrades('trad_boucherie', 'boucherie', 'Boucherie', 920),
  ...makeTradUpgrades('trad_fromagerie', 'fromagerie', 'Fromagerie', 860),
  ...makeTradUpgrades('trad_poissonnerie', 'poissonnerie', 'Poissonnerie', 960),
  ...makeTradUpgrades('trad_charcuterie', 'charcuterie', 'Charcuterie', 860),
  ...makeTradUpgrades('trad_boulangerie', 'boulangerie', 'Boulangerie', 900)
];
