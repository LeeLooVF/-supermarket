window.GameState = (function() {
  const SAVE_KEY = 'supermarket_u_tycoon_v7';

  function createDefaultState() {
    const upgrades = {};
    window.GAME_DATA.UPGRADES.forEach(u => { upgrades[u.id] = 1; });

    const employees = {};
    window.GAME_DATA.EMPLOYEES.forEach(e => {
      employees[e.id] = {
        owned: !!e.starterOwned,
        level: 1,
        stars: 0,
        fragments: e.starterOwned ? 2 : 0,
        assignedDept: e.starterOwned ? e.specialty : null,
        equipLevels: [1, 1, 1, 1]
      };
    });

    const implantedProducts = {};
    window.GAME_DATA.PRODUCTS.forEach(p => {
      if (p.starter) implantedProducts[p.id] = true;
    });

    const stocks = {};
    window.GAME_DATA.DEPARTMENTS.forEach(d => {
      if (d.type === 'aisle' || d.type === 'trad') {
        stocks[d.id] = 240;
      }
    });

    return {
      money: 6000,
      xp: 0,
      storeLevel: 1,
      day: 1,
      month: 1,
      year: 1,
      // 03:00 (180) -> 08:30 (510) -> 20:00 (1200) | 10 min réelles = 1 journée
      timeMin: 180,
      speedMult: 1,
      paused: false,
      reserveStock: 1800,
      pendingDeliveries: [],
      driveOrders: [],
      manuQueue: [],
      upgrades,
      employees,
      implantedProducts,
      stocks,
      dailyStats: {
        revenue: 0,
        cogs: 0,
        profit: 0,
        cashIn: 0,
        itemsSold: 0,
        checkouts: 0,
        driveDeliveries: 0,
        wasteLoss: 0,
        byDept: {}
      },
      monthlyStats: {
        revenue: 0,
        cogs: 0,
        suppliersPaidAuto: 0,   // 85% réglé automatiquement au fil des ventes
        suppliersPaidEarly: 0,  // Acomptes anticipés sur les 15% restants
        grossMargin: 0,
        cashIn: 0,
        itemsSold: 0,
        checkouts: 0,
        driveDeliveries: 0,
        wasteLoss: 0,
        byDept: {}
      },
      annualStats: {
        revenue: 0,
        fournisseurs: 0,
        electricite: 0,
        gaz: 0,
        eauEntretien: 0,
        salaires: 0,
        loyerAssurance: 0,
        netBeforeAnnualTax: 0,
        itemsSold: 0,
        checkouts: 0,
        driveDeliveries: 0,
        monthsCompleted: 0
      },
      monthHistory: [],
      annualHistory: [],
      ui: {
        overlayLighting: false,
        overlayThermal: false
      }
    };
  }

  let state = createDefaultState();

  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return state;
      const parsed = JSON.parse(raw);
      const def = createDefaultState();
      state = Object.assign(def, parsed);
      state.upgrades = Object.assign(def.upgrades, parsed.upgrades || {});
      state.employees = Object.assign(def.employees, parsed.employees || {});
      state.implantedProducts = parsed.implantedProducts || def.implantedProducts;
      state.stocks = Object.assign(def.stocks, parsed.stocks || {});
      state.dailyStats = Object.assign(def.dailyStats, parsed.dailyStats || {});
      state.monthlyStats = Object.assign(def.monthlyStats, parsed.monthlyStats || {});
      state.annualStats = Object.assign(def.annualStats, parsed.annualStats || {});
      state.ui = Object.assign(def.ui, parsed.ui || {});
    } catch (e) {
      console.warn('Reset state after load error:', e);
      state = createDefaultState();
    }
    return state;
  }

  function save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Save failed:', e);
    }
  }

  function reset() {
    state = createDefaultState();
    save();
    return state;
  }

  function exportJSON() {
    return JSON.stringify(state, null, 2);
  }

  function importJSON(str) {
    const parsed = JSON.parse(str);
    localStorage.setItem(SAVE_KEY, JSON.stringify(parsed));
    return load();
  }

  function isProductImplanted(prodId) {
    return !!state.implantedProducts[prodId];
  }

  function getImplantedCount() {
    return Object.keys(state.implantedProducts).length;
  }

  function getXPForNextLevel(lvl) {
    return Math.round(320 + (lvl - 1) * 210 + Math.pow(lvl, 1.55) * 45);
  }

  function addXP(amount) {
    if (state.storeLevel >= 50) return false;
    state.xp += amount;
    let leveledUp = false;
    while (state.storeLevel < 50 && state.xp >= getXPForNextLevel(state.storeLevel)) {
      state.xp -= getXPForNextLevel(state.storeLevel);
      state.storeLevel++;
      leveledUp = true;
    }
    return leveledUp;
  }

  function getUpgradeCost(upgDef, currentLvl) {
    const mult = upgDef.costMult || 1.42;
    return Math.round(upgDef.baseCost * Math.pow(mult, currentLvl - 1));
  }

  function getManuDuration(upgDef, targetLvl) {
    const ordBonus = 1 - Math.min(0.35, ((state.upgrades.emp_ordinateur || 1) - 1) * 0.04);
    const raw = upgDef.baseTime * (1 + (targetLvl - 2) * 0.52);
    return Math.max(8, Math.round(raw * ordBonus));
  }

  // Calibrated salaries: each employee generates 3x+ their monthly salary!
  function getEmployeeMonthlySalary(empDef, empState) {
    const baseByRarity = { COMMUN: 110, RARE: 155, EPIQUE: 220, LEGENDAIRE: 310 };
    const base = baseByRarity[empDef.rarity] || 140;
    return Math.round(base + (empState.level - 1) * 4 + empState.stars * 25);
  }

  // Live Monthly Expenses Breakdown (deducted at Day 30 — balanced for comfortable profitability!)
  function getMonthlyExpensesBreakdown() {
    const u = state.upgrades;

    // 1. Solde Fournisseurs fin de mois (seulement 15% différés — 85% déjà réglés au fil des ventes !)
    const fournisseursTotal = Math.round(state.monthlyStats.cogs || 0);
    const fournisseursAuto = Math.round(state.monthlyStats.suppliersPaidAuto || 0);
    const fournisseursDejaPayes = Math.round(state.monthlyStats.suppliersPaidEarly || 0);
    const fournisseurs = Math.max(0, fournisseursTotal - fournisseursAuto - fournisseursDejaPayes);

    // 2. Électricité (modérée, réduite par la rénovation LED globale)
    const ledDiscount = 1 - Math.min(0.35, ((u.ren_eclairage_global || 1) - 1) * 0.08);
    const elecRaw = 140
      + ((u.frais_frigo || 1) - 1) * 18
      + ((u.frais_congelateur || 1) - 1) * 20
      + ((u.gen_clim || 1) - 1) * 15
      + ((u.ext_enseigne || 1) - 1) * 14
      + ((u.drv_equipement || 1) - 1) * 10
      + state.storeLevel * 8;
    const electricite = Math.round(elecRaw * ledDiscount);

    // 3. Gaz & Chauffage (réduit par isolation murs & portes automatiques)
    const gasDiscount = 1 - Math.min(0.35, ((u.gen_murs || 1) - 1) * 0.04 + ((u.gen_porte || 1) - 1) * 0.03);
    const gazRaw = 85
      + ((u.gen_chauffage || 1) - 1) * 18
      + ((u.trad_boulangerie_equipement || 1) - 1) * 14
      + state.storeLevel * 5;
    const gaz = Math.round(gazRaw * gasDiscount);

    // 4. Eau, Entretien & Déchets
    const eauEntretien = Math.round(65
      + ((u.ext_parking_clients || 1) - 1) * 8
      + ((u.trad_poissonnerie_vitrine || 1) - 1) * 10
      + ((u.emp_toilettes || 1) - 1) * 6
      + state.storeLevel * 4);

    // 5. Salaires & Charges Sociales Mensuelles
    let salaires = 0;
    window.GAME_DATA.EMPLOYEES.forEach(empDef => {
      const es = state.employees[empDef.id];
      if (es && es.owned) salaires += getEmployeeMonthlySalary(empDef, es);
    });

    // 6. Loyer, Assurance & Frais Généraux
    const loyerAssurance = Math.round(220
      + ((u.res_agrandissement || 1) - 1) * 26
      + ((u.drv_surface || 1) - 1) * 20
      + state.storeLevel * 12);

    const totalCharges = fournisseurs + electricite + gaz + eauEntretien + salaires + loyerAssurance;
    const totalFixes = electricite + gaz + eauEntretien + salaires + loyerAssurance;
    return {
      fournisseurs,
      fournisseursTotal,
      fournisseursAuto,
      fournisseursDejaPayes,
      electricite,
      gaz,
      eauEntretien,
      salaires,
      loyerAssurance,
      totalFixes,
      totalCharges
    };
  }

  // Live Profitability Helper for Performance Dashboard
  function getProfitabilityStatus() {
    const exp = getMonthlyExpensesBreakdown();
    const cashInMonth = Math.round(state.monthlyStats.cashIn || 0);
    const revMonth = Math.round(state.monthlyStats.revenue || 0);
    const grossMarginMonth = Math.round(state.monthlyStats.grossMargin || 0);
    // True net profit = Gross Margin - Fixed Monthly Costs
    const netMonth = Math.round(grossMarginMonth - exp.totalFixes);
    const marginRate = revMonth > 0 ? Math.round((netMonth / revMonth) * 100) : 0;
    const isProfitable = netMonth >= 0;
    const provisionNeeded = exp.totalCharges;
    const cashSafe = state.money >= provisionNeeded;
    return {
      isProfitable,
      cashSafe,
      netMonth,
      marginRate,
      provisionNeeded,
      cashInMonth,
      grossMarginMonth
    };
  }

  // Non-punitive Annual Corporate Charges (due at end of Month 12)
  // IS = 10% (only on positive profit) + CFE/TASCOM & Cotisations capped at 15% of positive profit!
  function getAnnualChargesBreakdown() {
    const a = state.annualStats;
    const prof = getProfitabilityStatus();
    const projectedNetBeforeTax = Math.round((a.netBeforeAnnualTax || 0) + (a.monthsCompleted < 12 ? prof.netMonth : 0));

    const impotSocietes = projectedNetBeforeTax > 0 ? Math.round(projectedNetBeforeTax * 0.10) : 0;

    const rawCfe = Math.round(650 + state.storeLevel * 95 + ((state.upgrades.res_agrandissement || 1) - 1) * 110);
    const rawCotis = Math.round(450 + getOwnedEmployeeCount() * 75 + state.storeLevel * 50);

    // Cap non-IS annual taxes so total annual corporate charges NEVER exceed 25% of positive annual profit
    const maxNonIs = projectedNetBeforeTax > 0 ? Math.round(projectedNetBeforeTax * 0.15) : 350;
    const rawNonIs = rawCfe + rawCotis;
    const scale = rawNonIs > maxNonIs && rawNonIs > 0 ? (maxNonIs / rawNonIs) : 1;
    const cfeTascom = Math.round(rawCfe * scale);
    const cotisationsEntreprise = Math.round(rawCotis * scale);

    const totalAnnuel = impotSocietes + cfeTascom + cotisationsEntreprise;
    return {
      year: state.year,
      monthsCompleted: a.monthsCompleted,
      annualRevenue: Math.round((a.revenue || 0) + (a.monthsCompleted < 12 ? (state.monthlyStats.revenue || 0) : 0)),
      projectedNetBeforeTax,
      impotSocietes,
      cfeTascom,
      cotisationsEntreprise,
      totalAnnuel,
      netAfterAnnualTax: projectedNetBeforeTax - totalAnnuel
    };
  }

  function getSpecializationInfo(empDef, empState) {
    if (!empState.assignedDept) {
      return { mult: 0, status: 'unassigned', label: 'Non affecté', badgeClass: 'badge-muted' };
    }
    if (empDef.specialty === 'direction' && empState.assignedDept === 'direction') {
      return { mult: 1.25, status: 'specialty', label: 'Spécialiste (+25%)', badgeClass: 'badge-green' };
    }
    if (empState.assignedDept === empDef.specialty) {
      return { mult: 1.25, status: 'specialty', label: 'Spécialité (+25%)', badgeClass: 'badge-green' };
    }
    const specDept = window.GAME_DATA.DEPARTMENTS.find(d => d.id === empDef.specialty);
    const polyvalenceMitigation = Math.min(0.20, (empState.level - 1) * 0.002 + empState.stars * 0.02);
    if (specDept && specDept.related && specDept.related.includes(empState.assignedDept)) {
      const m = Math.min(1.0, 0.85 + polyvalenceMitigation);
      const pct = Math.round((m - 1) * 100);
      return { mult: m, status: 'related', label: `Poste proche (${pct}%)`, badgeClass: 'badge-amber' };
    }
    const m = Math.min(0.95, 0.65 + polyvalenceMitigation);
    const pct = Math.round((m - 1) * 100);
    return { mult: m, status: 'offpost', label: `Hors poste (${pct}%)`, badgeClass: 'badge-red' };
  }

  function getEmployeePower(empDef, empState) {
    const equipSum = (empState.equipLevels || [1,1,1,1]).reduce((a, b) => a + b, 0) - 4;
    return Math.round(empDef.basePower + (empState.level - 1) * (empDef.basePower * 0.045) + empState.stars * empDef.powerPerStar + equipSum * 38);
  }

  function getTeamTotalPower() {
    let sum = 0;
    window.GAME_DATA.EMPLOYEES.forEach(e => {
      const es = state.employees[e.id];
      if (es && es.owned) sum += getEmployeePower(e, es);
    });
    return sum;
  }

  function getEmployeeComputedStats(empDef, empState) {
    const lvlScale = 1 + (empState.level - 1) * 0.04;
    const eq = empState.equipLevels || [1,1,1,1];
    const stars = empState.stars;
    const spec = getSpecializationInfo(empDef, empState);
    const skillTierIdx = Math.min(empDef.skill.tiers.length - 1, stars);
    const skillBonusPct = empDef.skill.tiers[skillTierIdx];
    return {
      vitesse: Math.round((empDef.stats.vitesse * lvlScale + stars * empDef.statGrowth.vitesse + (eq[0] - 1) * 5) * (spec.mult || 1)),
      qualite: Math.round((empDef.stats.qualite * lvlScale + stars * empDef.statGrowth.qualite + (eq[1] - 1) * 5) * (spec.mult || 1)),
      endurance: Math.round((empDef.stats.endurance * lvlScale + stars * empDef.statGrowth.endurance + (eq[2] - 1) * 20) * (spec.mult || 1)),
      efficacite: Math.round((empDef.stats.efficacite * lvlScale + stars * empDef.statGrowth.efficacite) * (spec.mult || 1)),
      satisfaction: Math.round((empDef.stats.satisfaction * lvlScale + stars * empDef.statGrowth.satisfaction + (eq[3] - 1) * 3) * (spec.mult || 1)),
      moral: Math.round((empDef.stats.moral * lvlScale + stars * empDef.statGrowth.moral)),
      salesBonus: ((empDef.bonusSales + stars * empDef.bonusSalesGrowth) * (spec.mult || 0)),
      marginBonus: ((empDef.bonusMargin + stars * empDef.bonusMarginGrowth) * (spec.mult || 0)),
      skillBonusPct,
      spec
    };
  }

  function getOwnedEmployeeCount() {
    return Object.values(state.employees).filter(e => e.owned).length;
  }

  function getEmployeeLevelCap(empDef, empState) {
    const r = window.GAME_DATA.RARITIES[empDef.rarity];
    return Math.min(r.maxLevel, 20 + empState.stars * 20);
  }

  function getEmployeeLevelUpCost(empDef, empState) {
    const r = window.GAME_DATA.RARITIES[empDef.rarity];
    return Math.round(95 * r.mult * Math.pow(1.16, empState.level - 1));
  }

  function getReserveCapacity() {
    let cap = 2000;
    window.GAME_DATA.UPGRADES.forEach(u => {
      if (u.effect && u.effect.reserveCap) {
        cap += ((state.upgrades[u.id] || 1) - 1) * u.effect.reserveCap;
      }
    });
    return cap;
  }

  function getDeptStockCapacity(deptId) {
    let cap = 320;
    cap += ((state.upgrades.ren_rayonnage_global || 1) - 1) * 350;
    window.GAME_DATA.UPGRADES.forEach(u => {
      if (u.dept === deptId && u.effect && u.effect.stockCap) {
        cap += ((state.upgrades[u.id] || 1) - 1) * u.effect.stockCap;
      }
    });
    return cap;
  }

  function getStoreMetrics() {
    let customerFlow = 1.08;
    let attractiveness = 55;
    let satisfaction = 70;
    let morale = 75;
    let basketSize = 1.05;
    let checkoutSpeed = 1.08;
    let checkoutCap = 4;
    let driveSpeed = 1.1;
    let driveCap = 3;
    let driveValue = 1.05;
    let globalRestock = 1.1;
    let globalSalesMult = 1.0;
    let globalMarginBonus = 0;

    window.GAME_DATA.UPGRADES.forEach(u => {
      const lvl = (state.upgrades[u.id] || 1) - 1;
      if (lvl <= 0 || !u.effect) return;
      if (u.effect.customerFlow) customerFlow += lvl * u.effect.customerFlow;
      if (u.effect.attractiveness) attractiveness += lvl * u.effect.attractiveness;
      if (u.effect.satisfaction) satisfaction += lvl * u.effect.satisfaction;
      if (u.effect.morale) morale += lvl * u.effect.morale;
      if (u.effect.basketSize) basketSize += lvl * u.effect.basketSize;
      if (u.effect.checkoutSpeed) checkoutSpeed += lvl * u.effect.checkoutSpeed;
      if (u.effect.checkoutCap) checkoutCap += lvl * u.effect.checkoutCap;
      if (u.effect.driveSpeed) driveSpeed += lvl * u.effect.driveSpeed;
      if (u.effect.driveCap) driveCap += lvl * u.effect.driveCap;
      if (u.effect.driveValue) driveValue += lvl * u.effect.driveValue;
      if (u.effect.globalSalesMult) globalSalesMult += lvl * u.effect.globalSalesMult;
      if (u.dept === 'direction' && u.effect.restockSpeed) globalRestock += lvl * u.effect.restockSpeed;
    });

    const deptBonuses = {};
    window.GAME_DATA.DEPARTMENTS.forEach(d => {
      deptBonuses[d.id] = { salesMult: 1.0, marginBonus: 0, restockSpeed: globalRestock, wasteRed: 0, staffCount: 0 };
    });

    window.GAME_DATA.UPGRADES.forEach(u => {
      const lvl = (state.upgrades[u.id] || 1) - 1;
      if (lvl <= 0 || !u.effect || !deptBonuses[u.dept]) return;
      if (u.effect.salesMult) deptBonuses[u.dept].salesMult += lvl * u.effect.salesMult;
      if (u.effect.marginBonus) deptBonuses[u.dept].marginBonus += lvl * u.effect.marginBonus;
      if (u.effect.restockSpeed && u.dept !== 'direction') deptBonuses[u.dept].restockSpeed += lvl * u.effect.restockSpeed;
      if (u.effect.wasteRed) deptBonuses[u.dept].wasteRed += lvl * u.effect.wasteRed;
    });

    window.GAME_DATA.EMPLOYEES.forEach(empDef => {
      const es = state.employees[empDef.id];
      if (!es || !es.owned || !es.assignedDept) return;
      const stats = getEmployeeComputedStats(empDef, es);
      const d = es.assignedDept;
      if (deptBonuses[d]) deptBonuses[d].staffCount++;
      satisfaction += stats.satisfaction * 0.25;
      morale += stats.moral * 0.05;

      if (d === 'direction') {
        globalSalesMult += stats.salesBonus + (stats.skillBonusPct / 400);
        globalMarginBonus += stats.marginBonus;
      } else if (d === 'caisses') {
        checkoutSpeed += (stats.vitesse / 110) + stats.salesBonus;
      } else if (d === 'drive') {
        driveSpeed += (stats.vitesse / 100) + stats.salesBonus;
        driveValue += stats.marginBonus;
      } else if (d === 'reserve') {
        globalRestock += (stats.vitesse / 120);
      } else if (deptBonuses[d]) {
        deptBonuses[d].salesMult += stats.salesBonus + (stats.skillBonusPct / 450);
        deptBonuses[d].marginBonus += stats.marginBonus;
        deptBonuses[d].restockSpeed += (stats.vitesse / 95);
        deptBonuses[d].wasteRed += Math.min(0.45, stats.qualite / 300);
      }
    });

    const moraleMult = 0.88 + Math.min(0.35, (morale - 50) / 230);
    return {
      customerFlow: customerFlow * moraleMult,
      attractiveness: Math.min(999, Math.round(attractiveness)),
      satisfaction: Math.min(100, Math.round(satisfaction)),
      morale: Math.min(100, Math.round(morale)),
      basketSize,
      checkoutSpeed: checkoutSpeed * moraleMult,
      checkoutCap,
      driveSpeed: driveSpeed * moraleMult,
      driveCap,
      driveValue,
      globalRestock: globalRestock * moraleMult,
      globalSalesMult,
      globalMarginBonus,
      deptBonuses
    };
  }

  return {
    get: () => state,
    load,
    save,
    reset,
    exportJSON,
    importJSON,
    isProductImplanted,
    getImplantedCount,
    getXPForNextLevel,
    addXP,
    getUpgradeCost,
    getManuDuration,
    getEmployeeMonthlySalary,
    getMonthlyExpensesBreakdown,
    getProfitabilityStatus,
    getAnnualChargesBreakdown,
    getSpecializationInfo,
    getEmployeePower,
    getTeamTotalPower,
    getEmployeeComputedStats,
    getOwnedEmployeeCount,
    getEmployeeLevelCap,
    getEmployeeLevelUpCost,
    getReserveCapacity,
    getDeptStockCapacity,
    getStoreMetrics
  };
})();
