window.GAME_DATA = window.GAME_DATA || {};

window.GAME_DATA.RARITIES = {
  COMMUN: { id: 'COMMUN', label: 'COMMUN', color: '#64748b', bg: '#334155', maxLevel: 60, starFragReq: 5, recruitCost: 450, mult: 1.0 },
  RARE: { id: 'RARE', label: 'RARE', color: '#38bdf8', bg: '#0369a1', maxLevel: 80, starFragReq: 5, recruitCost: 1200, mult: 1.25 },
  EPIQUE: { id: 'EPIQUE', label: 'ÉPIQUE', color: '#c084fc', bg: '#6b21a8', maxLevel: 90, starFragReq: 5, recruitCost: 2600, mult: 1.55 },
  LEGENDAIRE: { id: 'LEGENDAIRE', label: 'LÉGENDAIRE', color: '#fbbf24', bg: '#b45309', maxLevel: 100, starFragReq: 10, recruitCost: 5200, mult: 2.0 }
};

window.GAME_DATA.ROLE_EQUIPMENTS = {
  epicerie: [
    { id: 'cutter', name: 'Cutter Sécurité Pro', icon: '🔪', stat: 'vitesse' },
    { id: 'scanner', name: 'Scanner Douchette', icon: '📡', stat: 'qualite' },
    { id: 'roll', name: 'Roll de Réassort', icon: '🛒', stat: 'endurance' },
    { id: 'plv', name: 'Kit Balisage Promo', icon: '🏷️', stat: 'satisfaction' }
  ],
  boucherie: [
    { id: 'couteau', name: 'Couteau de Boucher', icon: '🔪', stat: 'vitesse' },
    { id: 'billot', name: 'Billot Pro Hygiène', icon: '🪵', stat: 'qualite' },
    { id: 'tablier', name: 'Tablier Maille Inox', icon: '🦺', stat: 'endurance' },
    { id: 'balance', name: 'Balance Précision', icon: '⚖️', stat: 'satisfaction' }
  ],
  fromagerie: [
    { id: 'lyre', name: 'Lyre à Fromage Pro', icon: '🧀', stat: 'vitesse' },
    { id: 'cave', name: 'Kit Affinage Humide', icon: '🌡️', stat: 'qualite' },
    { id: 'papier', name: 'Papier Parchemin U', icon: '📜', stat: 'endurance' },
    { id: 'degust', name: 'Plateau Dégustation', icon: '🍽️', stat: 'satisfaction' }
  ],
  boulangerie: [
    { id: 'pelle', name: 'Pelle de Boulanger', icon: '🥖', stat: 'vitesse' },
    { id: 'petrin', name: 'Pétrin Artisanal', icon: '🥣', stat: 'qualite' },
    { id: 'gants', name: 'Gants Haute Chaleur', icon: '🧤', stat: 'endurance' },
    { id: 'vitrine_kit', name: 'Paniers Osier Chauds', icon: '🧺', stat: 'satisfaction' }
  ],
  fruits_legumes: [
    { id: 'caisse_fl', name: 'Cagettes Primeur', icon: '🧺', stat: 'vitesse' },
    { id: 'brumisateur', name: 'Brumisateur Fraîcheur', icon: '💧', stat: 'qualite' },
    { id: 'trans_fl', name: 'Diable Léger Alu', icon: '🛒', stat: 'endurance' },
    { id: 'ardoise', name: 'Ardoises Terroir', icon: '🪧', stat: 'satisfaction' }
  ],
  frais: [
    { id: 'thermo', name: 'Sonde Chaîne Froid', icon: '🌡️', stat: 'qualite' },
    { id: 'gants_froid', name: 'Gants Thermiques', icon: '🧤', stat: 'endurance' },
    { id: 'roll_frais', name: 'Roll Isotherme', icon: '🧊', stat: 'vitesse' },
    { id: 'dlc', name: 'Lecteur DLC Rapide', icon: '📡', stat: 'satisfaction' }
  ],
  liquide: [
    { id: 'trans_liq', name: 'Transpalette Électrique', icon: '🚜', stat: 'vitesse' },
    { id: 'ceinture', name: 'Ceinture Ergonomique', icon: '🦺', stat: 'endurance' },
    { id: 'palette', name: 'Filmuse Packs', icon: '📦', stat: 'qualite' },
    { id: 'promo_liq', name: 'Totem Promo Packs', icon: '🏷️', stat: 'satisfaction' }
  ],
  caisses: [
    { id: 'douchette_caisse', name: 'Scanner Bi-Optique', icon: '📡', stat: 'vitesse' },
    { id: 'tapis_pro', name: 'Commande Tapis Tactile', icon: '🎛️', stat: 'qualite' },
    { id: 'siege', name: 'Siège Ergonomique', icon: '💺', stat: 'endurance' },
    { id: 'sourire', name: 'Badge Carte U VIP', icon: '💳', stat: 'satisfaction' }
  ],
  drive: [
    { id: 'pda', name: 'Terminal Picking Vocal', icon: '📱', stat: 'vitesse' },
    { id: 'bacs', name: 'Chariot 8 Bacs Drive', icon: '🛒', stat: 'endurance' },
    { id: 'glaciere', name: 'Sacs Isothermes Pro', icon: '🧊', stat: 'qualite' },
    { id: 'borne', name: 'Borne Accueil Express', icon: '🚦', stat: 'satisfaction' }
  ],
  default: [
    { id: 'outil_1', name: 'Outil Métier Pro', icon: '🛠️', stat: 'vitesse' },
    { id: 'outil_2', name: 'Contrôle Qualité U', icon: '✅', stat: 'qualite' },
    { id: 'outil_3', name: 'Équipement Confort', icon: '🦺', stat: 'endurance' },
    { id: 'outil_4', name: 'Support Client & PLV', icon: '⭐', stat: 'satisfaction' }
  ]
};

window.GAME_DATA.EMPLOYEES = [
  // ---- DÉBLOQUÉS AU DÉPART (NIVEAU 1) ----
  {
    id: 'romain_boulangerie', name: 'Romain', specialty: 'boulangerie', rarity: 'RARE', unlockLevel: 1, starterOwned: true,
    img: 'assets/cards/romain_boulangerie.jpg', driveId: '19iJ1xzMhroWnlY4xqGHjxhfd3TvpTC1q', avatarColors: ['#92400e', '#fef3c7'],
    basePower: 1250, powerPerStar: 350, fragReq: 5,
    stats: { vitesse: 32, qualite: 35, endurance: 200, efficacite: 12, satisfaction: 12, moral: 75 },
    statGrowth: { vitesse: 8, qualite: 9, endurance: 50, efficacite: 3, satisfaction: 3, moral: 18 },
    bonusSales: 0.035, bonusSalesGrowth: 0.01, bonusMargin: 0.035, bonusMarginGrowth: 0.01,
    skill: { name: 'Cuisson Artisanale', icon: '🥖', desc: 'Le pétrissage traditionnel et la cuisson parfaite augmentent les Ventes Boulangerie et limitent les pertes.', tiers: [75, 105, 135, 165, 195] }
  },
  {
    id: 'elyes_frais', name: 'Elyes', specialty: 'frais', rarity: 'RARE', unlockLevel: 1, starterOwned: true,
    img: 'assets/cards/elyes_frais.jpg', driveId: '1MSqBByw_Goa35gM5C424iWtKA-IOPnyn', avatarColors: ['#0284c7', '#e0f2fe'],
    basePower: 1250, powerPerStar: 350, fragReq: 5,
    stats: { vitesse: 32, qualite: 35, endurance: 200, efficacite: 12, satisfaction: 12, moral: 75 },
    statGrowth: { vitesse: 8, qualite: 9, endurance: 50, efficacite: 3, satisfaction: 3, moral: 18 },
    bonusSales: 0.035, bonusSalesGrowth: 0.01, bonusMargin: 0.035, bonusMarginGrowth: 0.01,
    skill: { name: 'Approvisionnement Frais', icon: '❄️', desc: 'Le réassort rapide et le facing soigné augmentent les Ventes Frais et limitent les ruptures.', tiers: [75, 105, 135, 165, 195] }
  },
  {
    id: 'camille_caisses', name: 'Camille', specialty: 'caisses', rarity: 'RARE', unlockLevel: 1, starterOwned: true,
    img: 'assets/cards/camille_caisses.jpg', avatarColors: ['#0ea5e9', '#e0f2fe'],
    basePower: 1120, powerPerStar: 330, fragReq: 5,
    stats: { vitesse: 34, qualite: 32, endurance: 190, efficacite: 12, satisfaction: 15, moral: 72 },
    statGrowth: { vitesse: 9, qualite: 8, endurance: 46, efficacite: 3, satisfaction: 4, moral: 17 },
    bonusSales: 0.035, bonusSalesGrowth: 0.01, bonusMargin: 0.025, bonusMarginGrowth: 0.008,
    skill: { name: 'Encaissement Éclair', icon: '💳', desc: 'Accélère la vitesse de scan et réduit l\'attente en file aux heures de pointe.', tiers: [75, 105, 135, 165, 195] }
  },
  {
    id: 'renaud_fl', name: 'Renaud', specialty: 'fruits_legumes', rarity: 'RARE', unlockLevel: 1, starterOwned: true,
    img: 'assets/cards/renaud_fl.jpg', driveId: '1zpdAIZ5VeGrqpoBnwzi5GF0TcPX0lhF8', avatarColors: ['#16a34a', '#dcfce7'],
    basePower: 970, powerPerStar: 315, fragReq: 5,
    stats: { vitesse: 29, qualite: 33, endurance: 180, efficacite: 11, satisfaction: 14, moral: 70 },
    statGrowth: { vitesse: 7, qualite: 8, endurance: 45, efficacite: 3, satisfaction: 4, moral: 18 },
    bonusSales: 0.03, bonusSalesGrowth: 0.0085, bonusMargin: 0.03, bonusMarginGrowth: 0.0085,
    skill: { name: 'Fraîcheur Locale', icon: '🍎', desc: 'Une sélection rigoureuse augmente les Ventes Fruits & Légumes et réduit les pertes.', tiers: [75, 105, 135, 165, 195] }
  },
  {
    id: 'samir_reserve', name: 'Samir', specialty: 'reserve', rarity: 'COMMUN', unlockLevel: 1, starterOwned: true,
    img: 'assets/cards/samir_reserve.jpg', avatarColors: ['#475569', '#f1f5f9'],
    basePower: 780, powerPerStar: 240, fragReq: 5,
    stats: { vitesse: 26, qualite: 24, endurance: 210, efficacite: 10, satisfaction: 8, moral: 65 },
    statGrowth: { vitesse: 6, qualite: 6, endurance: 52, efficacite: 2, satisfaction: 2, moral: 15 },
    bonusSales: 0.02, bonusSalesGrowth: 0.006, bonusMargin: 0.02, bonusMarginGrowth: 0.006,
    skill: { name: 'Logistique Express', icon: '📦', desc: 'Accélère la réception au quai et prépare les rolls pour tous les rayons.', tiers: [50, 70, 90, 110, 135] }
  },

  // ---- DÉBLOCAGE NIVEAUX 2 À 4 (RARE) ----
  {
    id: 'pierre_boucherie', name: 'Pierre', specialty: 'boucherie', rarity: 'RARE', unlockLevel: 2, starterOwned: false,
    img: 'assets/cards/pierre_boucherie.jpg', driveId: '1cLwoY73tMl0qMUtrh_H63ZeF0y5p2glC', avatarColors: ['#dc2626', '#fee2e2'],
    basePower: 980, powerPerStar: 320, fragReq: 5,
    stats: { vitesse: 28, qualite: 30, endurance: 180, efficacite: 10, satisfaction: 12, moral: 65 },
    statGrowth: { vitesse: 7, qualite: 8, endurance: 45, efficacite: 3, satisfaction: 3, moral: 16 },
    bonusSales: 0.03, bonusSalesGrowth: 0.0085, bonusMargin: 0.03, bonusMarginGrowth: 0.0085,
    skill: { name: 'Découpe Précise', icon: '🥩', desc: 'Une découpe soignée augmente les Ventes Boucherie et réduit les pertes.', tiers: [75, 105, 135, 165, 195] }
  },
  {
    id: 'altin_liquide', name: 'Altin', specialty: 'liquide', rarity: 'RARE', unlockLevel: 2, starterOwned: false,
    img: 'assets/cards/altin_liquide.jpg', driveId: '1-vQRDDs4yiI3v6V9taOJmN0gKSIb_Jv4', avatarColors: ['#2563eb', '#dbeafe'],
    basePower: 970, powerPerStar: 315, fragReq: 5,
    stats: { vitesse: 30, qualite: 28, endurance: 190, efficacite: 11, satisfaction: 11, moral: 64 },
    statGrowth: { vitesse: 8, qualite: 7, endurance: 48, efficacite: 3, satisfaction: 3, moral: 16 },
    bonusSales: 0.03, bonusSalesGrowth: 0.0085, bonusMargin: 0.03, bonusMarginGrowth: 0.0085,
    skill: { name: 'Gestion Boissons', icon: '🥤', desc: 'Un réassort rapide augmente les Ventes Liquide et réduit les ruptures.', tiers: [75, 105, 135, 165, 195] }
  },
  {
    id: 'nathalie_fromagerie', name: 'Nathalie (From.)', specialty: 'fromagerie', rarity: 'RARE', unlockLevel: 2, starterOwned: false,
    img: 'assets/cards/nathalie_fromagerie.jpg', driveId: '1rX17ApiSts8piKrMBy5xLRdX5ywGOIBW', avatarColors: ['#ca8a04', '#fef9c3'],
    basePower: 960, powerPerStar: 310, fragReq: 5,
    stats: { vitesse: 28, qualite: 32, endurance: 175, efficacite: 10, satisfaction: 13, moral: 68 },
    statGrowth: { vitesse: 7, qualite: 8, endurance: 44, efficacite: 3, satisfaction: 3, moral: 17 },
    bonusSales: 0.03, bonusSalesGrowth: 0.0085, bonusMargin: 0.03, bonusMarginGrowth: 0.0085,
    skill: { name: 'Affinage Parfait', icon: '🧀', desc: 'Un affinage maîtrisé augmente les Ventes Fromagerie et réduit les pertes.', tiers: [75, 105, 135, 165, 195] }
  },
  {
    id: 'muriel_boulangerie', name: 'Muriel', specialty: 'boulangerie', rarity: 'RARE', unlockLevel: 3, starterOwned: false,
    img: 'assets/cards/muriel_boulangerie.jpg', driveId: '1tQZcEJTlu_5MXlZN9NJ5fmtnTg8_NDvm', avatarColors: ['#b45309', '#ffedd5'],
    basePower: 1250, powerPerStar: 350, fragReq: 5,
    stats: { vitesse: 32, qualite: 35, endurance: 200, efficacite: 12, satisfaction: 12, moral: 75 },
    statGrowth: { vitesse: 8, qualite: 9, endurance: 50, efficacite: 3, satisfaction: 3, moral: 18 },
    bonusSales: 0.035, bonusSalesGrowth: 0.01, bonusMargin: 0.035, bonusMarginGrowth: 0.01,
    skill: { name: 'Cuisson Dorée', icon: '🥐', desc: 'La cuisson maîtrisée et le pétrissage soigné augmentent les Ventes Boulangerie et réduisent les invendus.', tiers: [75, 105, 135, 165, 195] }
  },
  {
    id: 'theo_drive', name: 'Théo', specialty: 'drive', rarity: 'RARE', unlockLevel: 3, starterOwned: false,
    img: 'assets/cards/theo_drive.jpg', avatarColors: ['#059669', '#d1fae5'],
    basePower: 1180, powerPerStar: 340, fragReq: 5,
    stats: { vitesse: 35, qualite: 32, endurance: 195, efficacite: 12, satisfaction: 13, moral: 72 },
    statGrowth: { vitesse: 9, qualite: 8, endurance: 48, efficacite: 3, satisfaction: 3, moral: 17 },
    bonusSales: 0.035, bonusSalesGrowth: 0.01, bonusMargin: 0.03, bonusMarginGrowth: 0.009,
    skill: { name: 'Picking Turbo', icon: '🚚', desc: 'Réduit le temps de préparation des commandes Drive et garantit zéro article oublié.', tiers: [75, 105, 135, 165, 195] }
  },
  {
    id: 'marc_poissonnerie', name: 'Marc', specialty: 'poissonnerie', rarity: 'RARE', unlockLevel: 3, starterOwned: false,
    img: 'assets/cards/marc_poissonnerie.jpg', avatarColors: ['#0891b2', '#cffafe'],
    basePower: 1150, powerPerStar: 330, fragReq: 5,
    stats: { vitesse: 30, qualite: 36, endurance: 185, efficacite: 11, satisfaction: 13, moral: 70 },
    statGrowth: { vitesse: 7, qualite: 9, endurance: 45, efficacite: 3, satisfaction: 3, moral: 17 },
    bonusSales: 0.032, bonusSalesGrowth: 0.009, bonusMargin: 0.035, bonusMarginGrowth: 0.01,
    skill: { name: 'Marée Fraîche', icon: '🐟', desc: 'Sublime l\'étal glace et augmente fortement les Ventes Poissonnerie sans pertes.', tiers: [75, 105, 135, 165, 195] }
  },
  {
    id: 'julie_charcuterie', name: 'Julie', specialty: 'charcuterie', rarity: 'RARE', unlockLevel: 4, starterOwned: false,
    img: 'assets/cards/julie_charcuterie.jpg', avatarColors: ['#b91c1c', '#fee2e2'],
    basePower: 1140, powerPerStar: 325, fragReq: 5,
    stats: { vitesse: 31, qualite: 34, endurance: 185, efficacite: 11, satisfaction: 14, moral: 71 },
    statGrowth: { vitesse: 8, qualite: 8, endurance: 45, efficacite: 3, satisfaction: 4, moral: 17 },
    bonusSales: 0.032, bonusSalesGrowth: 0.009, bonusMargin: 0.034, bonusMarginGrowth: 0.009,
    skill: { name: 'Plateaux Terroir', icon: '🍖', desc: 'Booste les ventes à la coupe et les plateaux festifs en Charcuterie.', tiers: [75, 105, 135, 165, 195] }
  },
  {
    id: 'julien_alcool', name: 'Julien', specialty: 'alcool', rarity: 'RARE', unlockLevel: 4, starterOwned: false,
    img: 'assets/cards/julien_alcool.jpg', avatarColors: ['#7c3aed', '#ede9fe'],
    basePower: 1200, powerPerStar: 340, fragReq: 5,
    stats: { vitesse: 29, qualite: 36, endurance: 180, efficacite: 12, satisfaction: 14, moral: 72 },
    statGrowth: { vitesse: 7, qualite: 9, endurance: 45, efficacite: 3, satisfaction: 4, moral: 18 },
    bonusSales: 0.035, bonusSalesGrowth: 0.01, bonusMargin: 0.04, bonusMarginGrowth: 0.011,
    skill: { name: 'Conseil Cave & Vins', icon: '🍷', desc: 'Sécurise les bouteilles fragiles et booste les marges sur les vins et spiritueux.', tiers: [75, 105, 135, 165, 195] }
  },

  // ---- DÉBLOCAGE NIVEAUX 5 À 8 (ÉPIQUE) ----
  {
    id: 'sylvie_epicerie', name: 'Sylvie (Épic.)', specialty: 'epicerie', rarity: 'EPIQUE', unlockLevel: 5, starterOwned: false,
    img: 'assets/cards/sylvie_epicerie.jpg', driveId: '13nKnqLuvJpsvGVeP08Z4VVDViEje9ezx', avatarColors: ['#ea580c', '#ffedd5'],
    basePower: 1480, powerPerStar: 480, fragReq: 5,
    stats: { vitesse: 40, qualite: 42, endurance: 250, efficacite: 15, satisfaction: 16, moral: 90 },
    statGrowth: { vitesse: 10, qualite: 11, endurance: 60, efficacite: 4, satisfaction: 4, moral: 22 },
    bonusSales: 0.045, bonusSalesGrowth: 0.0125, bonusMargin: 0.045, bonusMarginGrowth: 0.0125,
    skill: { name: 'Mise en Rayon Parfaite', icon: '🥫', desc: 'Le facing et le réassort rapide augmentent les Ventes Épicerie et réduisent les ruptures.', tiers: [100, 140, 180, 220, 260] }
  },
  {
    id: 'sylvie_fl', name: 'Sylvie (F&L)', specialty: 'fruits_legumes', rarity: 'EPIQUE', unlockLevel: 5, starterOwned: false,
    img: 'assets/cards/sylvie_fl.jpg', driveId: '1_wUhn2Q33xtmYz1OLua0C-swCTWG8nLZ', avatarColors: ['#15803d', '#dcfce7'],
    basePower: 1480, powerPerStar: 480, fragReq: 5,
    stats: { vitesse: 40, qualite: 42, endurance: 250, efficacite: 15, satisfaction: 16, moral: 90 },
    statGrowth: { vitesse: 10, qualite: 11, endurance: 60, efficacite: 4, satisfaction: 4, moral: 22 },
    bonusSales: 0.045, bonusSalesGrowth: 0.0125, bonusMargin: 0.045, bonusMarginGrowth: 0.0125,
    skill: { name: 'Fraîcheur du Terroir', icon: '🥬', desc: 'Le tri rigoureux et la mise en valeur des étals augmentent les Ventes Fruits et Légumes et réduisent les pertes.', tiers: [100, 140, 180, 220, 260] }
  },
  {
    id: 'enzo_boucherie', name: 'Enzo', specialty: 'boucherie', rarity: 'EPIQUE', unlockLevel: 5, starterOwned: false,
    img: 'assets/cards/enzo_boucherie.jpg', driveId: '1wtqrZKCZQX5f03DGuGWPAp7ZBzziChE-', avatarColors: ['#991b1b', '#fecaca'],
    basePower: 1480, powerPerStar: 480, fragReq: 5,
    stats: { vitesse: 40, qualite: 42, endurance: 250, efficacite: 15, satisfaction: 16, moral: 90 },
    statGrowth: { vitesse: 10, qualite: 11, endurance: 60, efficacite: 4, satisfaction: 4, moral: 22 },
    bonusSales: 0.045, bonusSalesGrowth: 0.0125, bonusMargin: 0.045, bonusMarginGrowth: 0.0125,
    skill: { name: 'Préparation Boucherie', icon: '🔪', desc: 'La découpe et préparation soignée augmentent les Ventes Boucherie et réduisent les pertes.', tiers: [100, 140, 180, 220, 260] }
  },
  {
    id: 'jeremi_frais', name: 'Jérémi', specialty: 'frais', rarity: 'EPIQUE', unlockLevel: 6, starterOwned: false,
    img: 'assets/cards/jeremi_frais.jpg', driveId: '1DzqyWc1r1b_m111PFPmEKsFYnxUCQEjt', avatarColors: ['#0369a1', '#bae6fd'],
    basePower: 1480, powerPerStar: 480, fragReq: 5,
    stats: { vitesse: 40, qualite: 42, endurance: 250, efficacite: 15, satisfaction: 16, moral: 90 },
    statGrowth: { vitesse: 10, qualite: 11, endurance: 60, efficacite: 4, satisfaction: 4, moral: 22 },
    bonusSales: 0.045, bonusSalesGrowth: 0.0125, bonusMargin: 0.045, bonusMarginGrowth: 0.0125,
    skill: { name: 'Chaîne du Froid', icon: '🧊', desc: 'La gestion rigoureuse et le contrôle des températures augmentent les Ventes Frais et préservent la fraîcheur.', tiers: [100, 140, 180, 220, 260] }
  },
  {
    id: 'pierre_hygiene', name: 'Pierre (Hyg.)', specialty: 'hygiene', rarity: 'EPIQUE', unlockLevel: 6, starterOwned: false,
    img: 'assets/cards/pierre_hygiene.jpg', driveId: '1z-ISghK-A3qJwQt2xobATEMwtCXR_5Pe', avatarColors: ['#db2777', '#fce7f3'],
    basePower: 1520, powerPerStar: 480, fragReq: 10,
    stats: { vitesse: 42, qualite: 44, endurance: 260, efficacite: 16, satisfaction: 18, moral: 92 },
    statGrowth: { vitesse: 10, qualite: 11, endurance: 62, efficacite: 4, satisfaction: 5, moral: 23 },
    bonusSales: 0.05, bonusSalesGrowth: 0.015, bonusMargin: 0.045, bonusMarginGrowth: 0.0125,
    skill: { name: 'Éclat & Fraîcheur', icon: '🧴', desc: 'Une mise en valeur soignée augmente les Ventes Hygiène & Beauté et réduit les pertes.', tiers: [100, 140, 180, 220, 260] }
  },
  {
    id: 'nathalie_bazar', name: 'Nathalie (Baz.)', specialty: 'bazar', rarity: 'EPIQUE', unlockLevel: 6, starterOwned: false,
    img: 'assets/cards/nathalie_bazar.jpg', driveId: '13rwrtNQYnnQsY4e59Z8UfWDwyyaY7nNf', avatarColors: ['#d97706', '#fef3c7'],
    basePower: 1480, powerPerStar: 480, fragReq: 5,
    stats: { vitesse: 40, qualite: 42, endurance: 250, efficacite: 15, satisfaction: 16, moral: 90 },
    statGrowth: { vitesse: 10, qualite: 11, endurance: 60, efficacite: 4, satisfaction: 4, moral: 22 },
    bonusSales: 0.045, bonusSalesGrowth: 0.0125, bonusMargin: 0.045, bonusMarginGrowth: 0.0125,
    skill: { name: 'Rayonnement Bazar', icon: '🧺', desc: 'L\'agencement attrayant et la mise en valeur des articles augmentent les Ventes Bazar et réduisent les ruptures.', tiers: [100, 140, 180, 220, 260] }
  },
  {
    id: 'manon_bazar', name: 'Manon', specialty: 'bazar', rarity: 'EPIQUE', unlockLevel: 7, starterOwned: false,
    img: 'assets/cards/manon_bazar.jpg', driveId: '1SG35WzUKJmL7847FVtJAWZWPqumuZlVp', avatarColors: ['#f59e0b', '#fef3c7'],
    basePower: 1480, powerPerStar: 480, fragReq: 5,
    stats: { vitesse: 42, qualite: 44, endurance: 255, efficacite: 16, satisfaction: 17, moral: 92 },
    statGrowth: { vitesse: 10, qualite: 11, endurance: 60, efficacite: 4, satisfaction: 4, moral: 22 },
    bonusSales: 0.055, bonusSalesGrowth: 0.015, bonusMargin: 0.045, bonusMarginGrowth: 0.0125,
    skill: { name: 'Mise en Valeur Bazar', icon: '✨', desc: 'L\'agencement créatif et les rayons thématiques augmentent les Ventes Bazar et boostent l\'attractivité.', tiers: [100, 140, 180, 220, 260] }
  },
  {
    id: 'lucas_caisses', name: 'Lucas', specialty: 'caisses', rarity: 'EPIQUE', unlockLevel: 7, starterOwned: false,
    img: 'assets/cards/lucas_caisses.jpg', avatarColors: ['#0284c7', '#e0f2fe'],
    basePower: 1510, powerPerStar: 480, fragReq: 5,
    stats: { vitesse: 46, qualite: 42, endurance: 255, efficacite: 16, satisfaction: 18, moral: 92 },
    statGrowth: { vitesse: 11, qualite: 10, endurance: 60, efficacite: 4, satisfaction: 5, moral: 22 },
    bonusSales: 0.045, bonusSalesGrowth: 0.0125, bonusMargin: 0.035, bonusMarginGrowth: 0.01,
    skill: { name: 'Chef de Ligne Caisse', icon: '⚡', desc: 'Fluidifie toute la ligne de caisses et maximise le rendement des tapis rapides.', tiers: [100, 140, 180, 220, 260] }
  },
  {
    id: 'chloe_drive', name: 'Chloé', specialty: 'drive', rarity: 'EPIQUE', unlockLevel: 7, starterOwned: false,
    img: 'assets/cards/chloe_drive.jpg', avatarColors: ['#047857', '#d1fae5'],
    basePower: 1500, powerPerStar: 480, fragReq: 5,
    stats: { vitesse: 45, qualite: 44, endurance: 260, efficacite: 16, satisfaction: 17, moral: 92 },
    statGrowth: { vitesse: 11, qualite: 11, endurance: 62, efficacite: 4, satisfaction: 4, moral: 22 },
    bonusSales: 0.05, bonusSalesGrowth: 0.015, bonusMargin: 0.04, bonusMarginGrowth: 0.012,
    skill: { name: 'Cadence Drive Express', icon: '🚀', desc: 'Multiplie la capacité de créneaux Drive et booste la satisfaction retrait véhicule.', tiers: [100, 140, 180, 220, 260] }
  },
  {
    id: 'roco', name: 'Roco', specialty: 'direction', rarity: 'EPIQUE', unlockLevel: 8, starterOwned: false,
    img: 'assets/cards/roco.jpg', driveId: '1qZVCYOJBR7pPSzEywvVTtyLIjK0nP0er', avatarColors: ['#6d28d9', '#ede9fe'],
    basePower: 1580, powerPerStar: 500, fragReq: 5,
    stats: { vitesse: 48, qualite: 46, endurance: 280, efficacite: 22, satisfaction: 22, moral: 98 },
    statGrowth: { vitesse: 12, qualite: 11, endurance: 68, efficacite: 5, satisfaction: 5, moral: 24 },
    bonusSales: 0.06, bonusSalesGrowth: 0.015, bonusMargin: 0.045, bonusMarginGrowth: 0.012,
    skill: { name: 'Management Stratégique', icon: '📋', desc: 'Optimise l\'organisation globale du magasin, augmentant les Ventes et boostant la motivation de l\'équipe.', tiers: [100, 140, 180, 220, 260] }
  },

  // ---- DÉBLOCAGE NIVEAUX 9 À 15 (LÉGENDAIRE) ----
  {
    id: 'isabelle_epicerie', name: 'Isabelle', specialty: 'epicerie', rarity: 'LEGENDAIRE', unlockLevel: 9, starterOwned: false,
    img: 'assets/cards/isabelle_epicerie.jpg', driveId: '1EEJdJWpthX8GFqUrJqNg0XOLrbKDcAIH', avatarColors: ['#d97706', '#fef3c7'],
    basePower: 2520, powerPerStar: 680, fragReq: 10,
    stats: { vitesse: 70, qualite: 70, endurance: 420, efficacite: 26, satisfaction: 32, moral: 160 },
    statGrowth: { vitesse: 16, qualite: 16, endurance: 100, efficacite: 7, satisfaction: 8, moral: 40 },
    bonusSales: 0.075, bonusSalesGrowth: 0.02, bonusMargin: 0.10, bonusMarginGrowth: 0.02,
    skill: { name: 'Maîtrise des Rayons', icon: '🌟', desc: 'La maîtrise du réassort augmente la vitesse de réassort et réduit les ruptures de stock dans le rayon Épicerie.', tiers: [15, 20, 25, 30, 35] }
  },
  {
    id: 'christophe_boucherie', name: 'Christophe', specialty: 'boucherie', rarity: 'LEGENDAIRE', unlockLevel: 10, starterOwned: false,
    img: 'assets/cards/christophe_boucherie.jpg', driveId: '1gPcH0yvUGy_XCPyz5idzqHHMb3O0kUSo', avatarColors: ['#b91c1c', '#fee2e2'],
    basePower: 2450, powerPerStar: 750, fragReq: 5,
    stats: { vitesse: 65, qualite: 68, endurance: 400, efficacite: 25, satisfaction: 28, moral: 150 },
    statGrowth: { vitesse: 15, qualite: 16, endurance: 95, efficacite: 6, satisfaction: 7, moral: 35 },
    bonusSales: 0.075, bonusSalesGrowth: 0.02, bonusMargin: 0.075, bonusMarginGrowth: 0.02,
    skill: { name: 'Maîtrise Boucherie', icon: '🥩', desc: 'La découpe légendaire augmente les Ventes Boucherie et réduit les pertes.', tiers: [150, 200, 250, 300, 350] }
  },
  {
    id: 'matthieu_epicerie', name: 'Matthieu', specialty: 'epicerie', rarity: 'LEGENDAIRE', unlockLevel: 11, starterOwned: false,
    img: 'assets/cards/matthieu_epicerie.jpg', driveId: '1HFgAVbsb1rvj1P2_d7bpVmMJ1R55fSuA', avatarColors: ['#c2410c', '#ffedd5'],
    basePower: 2650, powerPerStar: 850, fragReq: 5,
    stats: { vitesse: 75, qualite: 72, endurance: 430, efficacite: 27, satisfaction: 32, moral: 165 },
    statGrowth: { vitesse: 18, qualite: 18, endurance: 105, efficacite: 7, satisfaction: 8, moral: 42 },
    bonusSales: 0.075, bonusSalesGrowth: 0.02, bonusMargin: 0.075, bonusMarginGrowth: 0.02,
    skill: { name: 'Mise en Rayon Légendaire', icon: '🏆', desc: 'L\'approvisionnement et la mise en rayon soignée augmentent les Ventes Épicerie et optimisent les stocks.', tiers: [150, 200, 250, 300, 350] }
  },
  {
    id: 'aurore_fl', name: 'Aurore', specialty: 'fruits_legumes', rarity: 'LEGENDAIRE', unlockLevel: 12, starterOwned: false,
    img: 'assets/cards/aurore_fl.jpg', driveId: '1pDfkyD49RL5yupPaeIzysexjZWrUDhh0', avatarColors: ['#15803d', '#dcfce7'],
    basePower: 2680, powerPerStar: 860, fragReq: 5,
    stats: { vitesse: 74, qualite: 78, endurance: 440, efficacite: 28, satisfaction: 34, moral: 168 },
    statGrowth: { vitesse: 18, qualite: 20, endurance: 110, efficacite: 7, satisfaction: 9, moral: 42 },
    bonusSales: 0.075, bonusSalesGrowth: 0.02, bonusMargin: 0.075, bonusMarginGrowth: 0.02,
    skill: { name: 'Fraîcheur Légendaire', icon: '🌿', desc: 'La sélection et la mise en valeur des produits frais augmentent les Ventes Fruits & Légumes et réduisent les pertes.', tiers: [150, 200, 250, 300, 350] }
  },
  {
    id: 'kevin_liquide', name: 'Kevin', specialty: 'liquide', rarity: 'LEGENDAIRE', unlockLevel: 13, starterOwned: false,
    img: 'assets/cards/kevin_liquide.jpg', driveId: '13kT7HhepTUYS6rCDXyvl3BPnYpxKBuMJ', avatarColors: ['#1d4ed8', '#dbeafe'],
    basePower: 2720, powerPerStar: 880, fragReq: 5,
    stats: { vitesse: 76, qualite: 74, endurance: 450, efficacite: 28, satisfaction: 32, moral: 170 },
    statGrowth: { vitesse: 19, qualite: 18, endurance: 110, efficacite: 7, satisfaction: 8, moral: 42 },
    bonusSales: 0.075, bonusSalesGrowth: 0.02, bonusMargin: 0.075, bonusMarginGrowth: 0.02,
    skill: { name: 'Gestion Liquide Légendaire', icon: '🍺', desc: 'L\'approvisionnement rapide et la mise en avant des boissons augmentent les Ventes Liquide et optimisent les stocks.', tiers: [150, 200, 250, 300, 350] }
  },
  {
    id: 'm_ricoteau', name: 'M. Ricoteau', specialty: 'direction', rarity: 'LEGENDAIRE', unlockLevel: 15, starterOwned: false,
    img: 'assets/cards/m_ricoteau.jpg', driveId: '1La4x2ir17WEgs3HmS9TURGQhlNhXATQg', avatarColors: ['#b45309', '#fef08a'],
    basePower: 1950, powerPerStar: 550, fragReq: 5,
    stats: { vitesse: 50, qualite: 52, endurance: 300, efficacite: 20, satisfaction: 20, moral: 100 },
    statGrowth: { vitesse: 12, qualite: 12, endurance: 75, efficacite: 5, satisfaction: 5, moral: 25 },
    bonusSales: 0.06, bonusSalesGrowth: 0.015, bonusMargin: 0.06, bonusMarginGrowth: 0.015,
    skill: { name: 'Direction Générale', icon: '👑', desc: 'Le leadership stratégique du propriétaire augmente le Chiffre d\'Affaires Global et réduit les coûts d\'exploitation.', tiers: [120, 160, 200, 240, 280] }
  }
];
