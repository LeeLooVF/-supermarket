window.GameSim = (function() {
  const LISTENERS = {
    toast: [],
    floatText: [],
    monthEnd: [],
    yearEnd: [],
    dayEnd: [],
    stateChanged: []
  };

  function on(event, cb) {
    if (LISTENERS[event]) LISTENERS[event].push(cb);
  }

  function emit(event, payload) {
    if (LISTENERS[event]) LISTENERS[event].forEach(fn => fn(payload));
  }

  let saleAccum = 0;
  let restockAccum = 0;
  let driveAccum = 0;
  let saveAccum = 0;
  let uiAccum = 0;

  // 10 min réelles (600s) = 17h en jeu (03:00 -> 20:00)
  const INGAME_MIN_PER_REAL_SEC = 1020 / 600;
  // 85% du coût fournisseurs réglé automatiquement au fil des ventes (trésorerie réelle sans choc fin de mois!)
  const SUPPLIER_AUTO_PAY_RATIO = 0.85;

  function getPhase(timeMin) {
    if (timeMin < 510) return 'PREP';
    if (timeMin < 1200) return 'OPEN';
    return 'CLOSED';
  }

  function formatTime(timeMin) {
    const h = Math.floor(timeMin / 60);
    const m = Math.floor(timeMin % 60);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  function getDayProgress(timeMin) {
    return Math.max(0, Math.min(1, (timeMin - 180) / 1020));
  }

  function getRemainingRealSeconds(timeMin) {
    const remMin = Math.max(0, 1200 - timeMin);
    return Math.ceil(remMin / INGAME_MIN_PER_REAL_SEC);
  }

  function step(dtRealSec) {
    const state = window.GameState.get();
    if (state.paused) return;

    const dt = Math.min(dtRealSec, 0.25) * state.speedMult;
    const metrics = window.GameState.getStoreMetrics();

    const prevPhase = getPhase(state.timeMin);
    state.timeMin += dt * INGAME_MIN_PER_REAL_SEC;
    const newPhase = getPhase(state.timeMin);

    if (prevPhase === 'PREP' && newPhase === 'OPEN') {
      emit('toast', { icon: '🔔', text: '08:30 — Ouverture du magasin aux clients !' });
    }

    // Manu construction queue
    if (state.manuQueue.length > 0) {
      const job = state.manuQueue[0];
      job.remainingTime -= dt;
      if (job.remainingTime <= 0) {
        state.upgrades[job.upgradeId] = job.targetLevel;
        state.manuQueue.shift();
        const xpGain = job.isMajor ? (260 + job.targetLevel * 90) : (65 + job.targetLevel * 20);
        const lvUp = window.GameState.addXP(xpGain);
        emit('toast', { icon: '🔨', text: `Manu a terminé : ${job.name} (Niv. ${job.targetLevel}) !` });
        if (lvUp) emit('toast', { icon: '🎉', text: `Magasin Niveau ${state.storeLevel} atteint ! Nouveaux produits débloqués.` });
        emit('stateChanged');
      }
    }

    // Reserve truck deliveries
    for (let i = state.pendingDeliveries.length - 1; i >= 0; i--) {
      const del = state.pendingDeliveries[i];
      del.remaining -= dt;
      if (del.remaining <= 0) {
        const cap = window.GameState.getReserveCapacity();
        state.reserveStock = Math.min(cap, state.reserveStock + del.qty);
        state.pendingDeliveries.splice(i, 1);
        emit('toast', { icon: '🚛', text: `Livraison quai reçue : +${del.qty} unités en réserve !` });
        emit('stateChanged');
      }
    }

    // Restocking (faster during PREP 03:00-08:30)
    restockAccum += dt;
    const restockInterval = newPhase === 'PREP' ? 0.95 : 1.9;
    if (restockAccum >= restockInterval) {
      restockAccum = 0;
      performRestock(state, metrics, newPhase === 'PREP');
    }

    // Sales & Checkouts + Drive (only OPEN 08:30-20:00)
    if (newPhase === 'OPEN') {
      saleAccum += dt;
      const isRush = (state.timeMin >= 660 && state.timeMin <= 780) || (state.timeMin >= 1020 && state.timeMin <= 1155);
      const baseCadence = Math.max(0.42, 1.85 / (metrics.customerFlow * (isRush ? 1.48 : 1.0)));
      if (saleAccum >= baseCadence) {
        saleAccum = 0;
        processCustomerCheckout(state, metrics);
      }

      driveAccum += dt;
      const driveCadence = Math.max(1.8, 7.2 / metrics.driveSpeed);
      if (driveAccum >= driveCadence) {
        driveAccum = 0;
        processDriveOrder(state, metrics);
      }
    }

    if (state.timeMin >= 1200) {
      finishDay(state, metrics);
    }

    saveAccum += dtRealSec;
    if (saveAccum >= 5) {
      saveAccum = 0;
      window.GameState.save();
    }
    uiAccum += dtRealSec;
    if (uiAccum >= 0.35) {
      uiAccum = 0;
      emit('stateChanged');
    }
  }

  function performRestock(state, metrics, isPrep) {
    if (state.reserveStock <= 0) return;
    const prepBoost = isPrep ? 2.0 : 1.1;
    Object.keys(state.stocks).forEach(deptId => {
      const cap = window.GameState.getDeptStockCapacity(deptId);
      const cur = state.stocks[deptId];
      if (cur < cap && state.reserveStock > 0) {
        const db = metrics.deptBonuses[deptId] || { restockSpeed: 1 };
        const qty = Math.min(cap - cur, state.reserveStock, Math.max(6, Math.round(10 * db.restockSpeed * prepBoost)));
        state.stocks[deptId] += qty;
        state.reserveStock -= qty;
      }
    });
  }

  function getActiveImplantedProducts(state) {
    const out = [];
    const list = window.GAME_DATA.PRODUCTS;
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      if (state.implantedProducts[p.id] && (state.stocks[p.dept] || 0) > 0) {
        out.push(p);
      }
    }
    return out;
  }

  function processCustomerCheckout(state, metrics) {
    const activeProducts = getActiveImplantedProducts(state);
    if (activeProducts.length === 0) return;

    // Generous supermarket baskets (3 to 9 items scaled by caddies/paniers)
    const itemTarget = Math.max(3, Math.min(14, Math.round((3.2 + Math.random() * 5.2) * metrics.basketSize)));
    let basketRev = 0;
    let basketCogs = 0;
    let itemsCount = 0;

    for (let i = 0; i < itemTarget; i++) {
      const prod = activeProducts[Math.floor(Math.random() * activeProducts.length)];
      if ((state.stocks[prod.dept] || 0) <= 0) continue;

      const db = metrics.deptBonuses[prod.dept] || { salesMult: 1, marginBonus: 0 };
      const sellMult = db.salesMult * metrics.globalSalesMult;
      const rev = prod.sellPrice * sellMult * (1 + db.marginBonus + metrics.globalMarginBonus);
      const cogs = prod.buyPrice;

      state.stocks[prod.dept] -= 1;
      basketRev += rev;
      basketCogs += cogs;
      itemsCount++;

      state.dailyStats.byDept[prod.dept] = (state.dailyStats.byDept[prod.dept] || 0) + rev;
      state.monthlyStats.byDept[prod.dept] = (state.monthlyStats.byDept[prod.dept] || 0) + rev;
    }

    if (itemsCount === 0) return;

    const speedBonus = 1 + Math.min(0.28, (metrics.checkoutSpeed - 1) * 0.14);
    const finalRev = Math.round(basketRev * speedBonus * 100) / 100;
    const finalCogs = Math.round(basketCogs * 100) / 100;
    const autoSupplier = Math.round(finalCogs * SUPPLIER_AUTO_PAY_RATIO * 100) / 100;
    const cashGain = Math.max(0.5, Math.round((finalRev - autoSupplier) * 100) / 100);
    const grossMargin = Math.max(0.5, Math.round((finalRev - finalCogs) * 100) / 100);

    // Real available cash goes into treasury (85% of supplier cost settled automatically!)
    state.money = Math.round((state.money + cashGain) * 100) / 100;
    state.dailyStats.revenue += finalRev;
    state.dailyStats.cogs += finalCogs;
    state.dailyStats.profit += grossMargin;
    state.dailyStats.cashIn += cashGain;
    state.dailyStats.itemsSold += itemsCount;
    state.dailyStats.checkouts += 1;

    state.monthlyStats.revenue += finalRev;
    state.monthlyStats.cogs += finalCogs;
    state.monthlyStats.suppliersPaidAuto += autoSupplier;
    state.monthlyStats.grossMargin += grossMargin;
    state.monthlyStats.cashIn += cashGain;
    state.monthlyStats.itemsSold += itemsCount;
    state.monthlyStats.checkouts += 1;

    const lvUp = window.GameState.addXP(Math.max(2, Math.round(itemsCount * 1.4)));
    if (lvUp) {
      emit('toast', { icon: '🎉', text: `Magasin Niveau ${state.storeLevel} atteint !` });
    }
    emit('floatText', { zone: 'caisses', text: `+${grossMargin.toFixed(0)} €`, color: '#fde047' });
  }

  function processDriveOrder(state, metrics) {
    const activeProducts = getActiveImplantedProducts(state);
    if (activeProducts.length === 0) return;

    const count = Math.min(14, Math.round(5 + Math.random() * 6));
    let rev = 0;
    let cogs = 0;
    let actualItems = 0;
    for (let i = 0; i < count; i++) {
      const p = activeProducts[Math.floor(Math.random() * activeProducts.length)];
      if ((state.stocks[p.dept] || 0) <= 0) continue;
      state.stocks[p.dept]--;
      rev += p.sellPrice * metrics.driveValue * metrics.globalSalesMult * (1 + metrics.globalMarginBonus);
      cogs += p.buyPrice;
      actualItems++;
    }
    if (actualItems === 0) return;

    const finalRev = Math.round(rev * 100) / 100;
    const finalCogs = Math.round(cogs * 100) / 100;
    const autoSupplier = Math.round(finalCogs * SUPPLIER_AUTO_PAY_RATIO * 100) / 100;
    const cashGain = Math.max(0.5, Math.round((finalRev - autoSupplier) * 100) / 100);
    const grossMargin = Math.max(0.5, Math.round((finalRev - finalCogs) * 100) / 100);

    state.money = Math.round((state.money + cashGain) * 100) / 100;
    state.dailyStats.revenue += finalRev;
    state.dailyStats.cogs += finalCogs;
    state.dailyStats.profit += grossMargin;
    state.dailyStats.cashIn += cashGain;
    state.dailyStats.itemsSold += actualItems;
    state.dailyStats.driveDeliveries += 1;

    state.monthlyStats.revenue += finalRev;
    state.monthlyStats.cogs += finalCogs;
    state.monthlyStats.suppliersPaidAuto += autoSupplier;
    state.monthlyStats.grossMargin += grossMargin;
    state.monthlyStats.cashIn += cashGain;
    state.monthlyStats.itemsSold += actualItems;
    state.monthlyStats.driveDeliveries += 1;

    state.driveOrders.unshift({
      time: formatTime(state.timeMin),
      items: actualItems,
      amount: finalRev
    });
    if (state.driveOrders.length > 8) state.driveOrders.pop();

    window.GameState.addXP(12);
    emit('floatText', { zone: 'drive', text: `Drive +${grossMargin.toFixed(0)} €`, color: '#4ade80' });
  }

  function finishDay(state, metrics) {
    const freshDepts = ['frais', 'fruits_legumes', 'boucherie', 'fromagerie', 'poissonnerie', 'charcuterie', 'boulangerie'];
    let wasteItems = 0;
    freshDepts.forEach(d => {
      const db = metrics.deptBonuses[d] || { wasteRed: 0 };
      const rate = Math.max(0.01, 0.045 - db.wasteRed * 0.08);
      const lost = Math.floor((state.stocks[d] || 0) * rate);
      state.stocks[d] = Math.max(0, (state.stocks[d] || 0) - lost);
      wasteItems += lost;
    });
    const wasteEuro = Math.round(wasteItems * 1.2);
    state.dailyStats.wasteLoss += wasteEuro;
    state.monthlyStats.wasteLoss += wasteEuro;

    // Morning automated reserve replenishment
    const cap = window.GameState.getReserveCapacity();
    if (state.reserveStock < cap * 0.65) {
      state.reserveStock = Math.min(cap, state.reserveStock + Math.round(cap * 0.50));
    }

    // Daily employee fragment drop
    const unlockedEmps = window.GAME_DATA.EMPLOYEES.filter(e => e.unlockLevel <= state.storeLevel);
    if (unlockedEmps.length > 0) {
      const pick = unlockedEmps[Math.floor(Math.random() * unlockedEmps.length)];
      state.employees[pick.id].fragments += 1;
    }

    emit('dayEnd', { day: state.day, stats: { ...state.dailyStats } });

    // END OF MONTH (Day 30): Settle remaining 15% suppliers + moderated fixed bills!
    if (state.day >= 30) {
      const expenses = window.GameState.getMonthlyExpensesBreakdown();
      const monthRevenue = Math.round(state.monthlyStats.revenue);
      const monthGrossMargin = Math.round(state.monthlyStats.grossMargin);
      const netMonthResult = Math.round(monthGrossMargin - expenses.totalFixes);

      state.money = Math.round((state.money - expenses.totalCharges) * 100) / 100;

      state.annualStats.revenue += monthRevenue;
      state.annualStats.fournisseurs += expenses.fournisseursTotal;
      state.annualStats.electricite += expenses.electricite;
      state.annualStats.gaz += expenses.gaz;
      state.annualStats.eauEntretien += expenses.eauEntretien;
      state.annualStats.salaires += expenses.salaires;
      state.annualStats.loyerAssurance += expenses.loyerAssurance;
      state.annualStats.netBeforeAnnualTax += netMonthResult;
      state.annualStats.itemsSold += state.monthlyStats.itemsSold;
      state.annualStats.checkouts += state.monthlyStats.checkouts;
      state.annualStats.driveDeliveries += state.monthlyStats.driveDeliveries;
      state.annualStats.monthsCompleted += 1;

      const summary = {
        year: state.year,
        month: state.month,
        ...JSON.parse(JSON.stringify(state.monthlyStats)),
        expenses,
        netResult: netMonthResult,
        overdraft: state.money < 0
      };
      state.monthHistory.unshift(summary);
      if (state.monthHistory.length > 12) state.monthHistory.pop();

      const completedMonth = state.month;

      state.monthlyStats = {
        revenue: 0, cogs: 0, suppliersPaidAuto: 0, suppliersPaidEarly: 0,
        grossMargin: 0, cashIn: 0, itemsSold: 0, checkouts: 0, driveDeliveries: 0, wasteLoss: 0, byDept: {}
      };
      state.day = 1;

      if (completedMonth >= 12) {
        const annualBreak = window.GameState.getAnnualChargesBreakdown();
        state.money = Math.round((state.money - annualBreak.totalAnnuel) * 100) / 100;

        const yearReport = {
          ...JSON.parse(JSON.stringify(state.annualStats)),
          charges: annualBreak,
          year: state.year,
          overdraft: state.money < 0
        };
        state.annualHistory.unshift(yearReport);
        if (state.annualHistory.length > 10) state.annualHistory.pop();

        state.year += 1;
        state.month = 1;
        state.annualStats = {
          revenue: 0, fournisseurs: 0, electricite: 0, gaz: 0, eauEntretien: 0,
          salaires: 0, loyerAssurance: 0, netBeforeAnnualTax: 0,
          itemsSold: 0, checkouts: 0, driveDeliveries: 0, monthsCompleted: 0
        };

        emit('monthEnd', summary);
        setTimeout(() => emit('yearEnd', yearReport), 450);
      } else {
        state.month += 1;
        emit('monthEnd', summary);
      }
    } else {
      state.day += 1;
    }

    state.timeMin = 180;
    state.dailyStats = { revenue: 0, cogs: 0, profit: 0, cashIn: 0, itemsSold: 0, checkouts: 0, driveDeliveries: 0, wasteLoss: 0, byDept: {} };
    window.GameState.save();
    emit('stateChanged');
  }

  // ==================== PLAYER ACTIONS ====================
  function startUpgrade(upgradeId) {
    const state = window.GameState.get();
    const upg = window.GAME_DATA.UPGRADES.find(u => u.id === upgradeId);
    if (!upg) return { ok: false, msg: 'Amélioration introuvable.' };

    if (upg.minStoreLevel && state.storeLevel < upg.minStoreLevel) {
      return { ok: false, msg: `Grande rénovation verrouillée : Niveau magasin ${upg.minStoreLevel} requis !` };
    }

    const curLvl = state.upgrades[upgradeId] || 1;
    const queuedCount = state.manuQueue.filter(j => j.upgradeId === upgradeId).length;
    const targetLvl = curLvl + queuedCount + 1;
    if (targetLvl > upg.maxLvl) return { ok: false, msg: 'Niveau maximum déjà atteint !' };
    if (state.manuQueue.length >= 3) return { ok: false, msg: 'Manu a déjà 3 chantiers en file !' };

    const cost = window.GameState.getUpgradeCost(upg, curLvl + queuedCount);
    if (state.money < cost) return { ok: false, msg: `Fonds insuffisants (${cost.toLocaleString('fr-FR')} € requis).` };

    const duration = window.GameState.getManuDuration(upg, targetLvl);
    state.money -= cost;
    state.manuQueue.push({
      upgradeId: upg.id,
      name: upg.name,
      dept: upg.dept,
      isMajor: !!upg.isMajor,
      targetLevel: targetLvl,
      totalTime: duration,
      remainingTime: duration
    });
    window.GameState.save();
    emit('toast', { icon: '👷', text: `Manu démarre : ${upg.name} (${duration}s)` });
    emit('stateChanged');
    return { ok: true };
  }

  function paySuppliersEarly() {
    const state = window.GameState.get();
    const exp = window.GameState.getMonthlyExpensesBreakdown();
    if (exp.fournisseurs <= 0) return { ok: false, msg: 'Solde fournisseurs déjà réglé.' };
    if (state.money < exp.fournisseurs) return { ok: false, msg: `Trésorerie insuffisante (${exp.fournisseurs.toLocaleString('fr-FR')} €).` };
    state.money = Math.round((state.money - exp.fournisseurs) * 100) / 100;
    state.monthlyStats.suppliersPaidEarly = (state.monthlyStats.suppliersPaidEarly || 0) + exp.fournisseurs;
    window.GameState.save();
    emit('toast', { icon: '🧾', text: `Solde fournisseurs réglé en avance (-${exp.fournisseurs.toLocaleString('fr-FR')} €).` });
    emit('stateChanged');
    return { ok: true };
  }

  function orderReserveDelivery(qty, cost) {
    const state = window.GameState.get();
    if (state.money < cost) return { ok: false, msg: 'Trésorerie insuffisante.' };
    const quaiLvl = state.upgrades.gen_quai || 1;
    const time = Math.max(5, Math.round(22 / (1 + (quaiLvl - 1) * 0.12)));
    state.money -= cost;
    state.pendingDeliveries.push({ qty, remaining: time, total: time });
    window.GameState.save();
    emit('toast', { icon: '🚛', text: `Camion commandé (+${qty} stock dans ${time}s)` });
    emit('stateChanged');
    return { ok: true };
  }

  function recruitEmployee(empId) {
    const state = window.GameState.get();
    const empDef = window.GAME_DATA.EMPLOYEES.find(e => e.id === empId);
    const es = state.employees[empId];
    if (!empDef || !es || es.owned) return { ok: false, msg: 'Déjà recruté.' };
    if (state.storeLevel < empDef.unlockLevel) return { ok: false, msg: `Débloqué au Niveau magasin ${empDef.unlockLevel}.` };
    const cost = window.GAME_DATA.RARITIES[empDef.rarity].recruitCost;
    if (state.money < cost) return { ok: false, msg: `${cost.toLocaleString('fr-FR')} € requis.` };
    state.money -= cost;
    es.owned = true;
    es.assignedDept = empDef.specialty;
    window.GameState.addXP(80);
    window.GameState.save();
    emit('toast', { icon: '🤝', text: `${empDef.name} a rejoint l'équipe !` });
    emit('stateChanged');
    return { ok: true };
  }

  function levelUpEmployee(empId) {
    const state = window.GameState.get();
    const empDef = window.GAME_DATA.EMPLOYEES.find(e => e.id === empId);
    const es = state.employees[empId];
    if (!empDef || !es || !es.owned) return { ok: false, msg: 'Employé non recruté.' };
    const cap = window.GameState.getEmployeeLevelCap(empDef, es);
    if (es.level >= cap) return { ok: false, msg: `Palier atteint (${cap}). Faites une Promotion (Étoile) !` };
    const cost = window.GameState.getEmployeeLevelUpCost(empDef, es);
    if (state.money < cost) return { ok: false, msg: `${cost.toLocaleString('fr-FR')} € requis.` };
    state.money -= cost;
    es.level += 1;
    window.GameState.addXP(15);
    window.GameState.save();
    emit('stateChanged');
    return { ok: true };
  }

  function exchangeFragments(empId) {
    const state = window.GameState.get();
    const empDef = window.GAME_DATA.EMPLOYEES.find(e => e.id === empId);
    const es = state.employees[empId];
    if (!empDef || !es) return { ok: false, msg: 'Erreur employé.' };
    const r = window.GAME_DATA.RARITIES[empDef.rarity];
    const cost = Math.round(280 * r.mult);
    if (state.money < cost) return { ok: false, msg: `${cost.toLocaleString('fr-FR')} € requis pour 1 pièce.` };
    state.money -= cost;
    es.fragments += 1;
    window.GameState.save();
    emit('stateChanged');
    return { ok: true };
  }

  function promoteEmployee(empId) {
    const state = window.GameState.get();
    const empDef = window.GAME_DATA.EMPLOYEES.find(e => e.id === empId);
    const es = state.employees[empId];
    if (!empDef || !es || !es.owned) return { ok: false, msg: 'Employé non recruté.' };
    if (es.stars >= 5) return { ok: false, msg: '5 Étoiles maximum atteintes !' };
    const req = empDef.fragReq * (es.stars + 1);
    if (es.fragments < req) return { ok: false, msg: `Il manque ${req - es.fragments} pièce(s).` };
    es.fragments -= req;
    es.stars += 1;
    window.GameState.addXP(120);
    window.GameState.save();
    emit('toast', { icon: '⭐', text: `Promotion ! ${empDef.name} passe à ${es.stars} Étoile(s) !` });
    emit('stateChanged');
    return { ok: true };
  }

  function upgradeEmployeeEquipment(empId, slotIdx) {
    const state = window.GameState.get();
    const empDef = window.GAME_DATA.EMPLOYEES.find(e => e.id === empId);
    const es = state.employees[empId];
    if (!empDef || !es || !es.owned) return { ok: false, msg: 'Employé non recruté.' };
    const cur = es.equipLevels[slotIdx] || 1;
    if (cur >= 10) return { ok: false, msg: 'Équipement niveau max (10).' };
    const cost = Math.round(180 * Math.pow(1.45, cur - 1));
    if (state.money < cost) return { ok: false, msg: `${cost.toLocaleString('fr-FR')} € requis.` };
    state.money -= cost;
    es.equipLevels[slotIdx] = cur + 1;
    window.GameState.save();
    emit('stateChanged');
    return { ok: true };
  }

  function assignEmployee(empId, deptId) {
    const state = window.GameState.get();
    const es = state.employees[empId];
    if (!es || !es.owned) return;
    es.assignedDept = deptId || null;
    window.GameState.save();
    emit('stateChanged');
  }

  function toggleProduct(prodId) {
    const state = window.GameState.get();
    const p = window.GAME_DATA.PRODUCTS.find(x => x.id === prodId);
    if (!p) return { ok: false, msg: 'Produit introuvable.' };
    if (state.storeLevel < p.unlockLvl) return { ok: false, msg: `Débloqué au Niveau ${p.unlockLvl}.` };
    const isImp = !!state.implantedProducts[prodId];
    if (!isImp) {
      if (state.money < p.implantCost) return { ok: false, msg: `${p.implantCost.toLocaleString('fr-FR')} € requis pour implanter.` };
      state.money -= p.implantCost;
      state.implantedProducts[prodId] = true;
      window.GameState.addXP(20);
      emit('toast', { icon: '🛒', text: `${p.name} implanté en rayon !` });
    } else {
      delete state.implantedProducts[prodId];
      emit('toast', { icon: '📦', text: `${p.name} retiré du rayon.` });
    }
    window.GameState.save();
    emit('stateChanged');
    return { ok: true };
  }

  function triggerTestMonthSummary() {
    const state = window.GameState.get();
    const expenses = window.GameState.getMonthlyExpensesBreakdown();
    const prof = window.GameState.getProfitabilityStatus();
    const summary = {
      year: state.year,
      month: state.month,
      ...JSON.parse(JSON.stringify(state.monthlyStats)),
      expenses,
      netResult: prof.netMonth,
      isPreview: true
    };
    emit('monthEnd', summary);
  }

  function triggerTestYearSummary() {
    const state = window.GameState.get();
    const charges = window.GameState.getAnnualChargesBreakdown();
    const yearReport = {
      ...JSON.parse(JSON.stringify(state.annualStats)),
      charges,
      year: state.year,
      isPreview: true
    };
    emit('yearEnd', yearReport);
  }

  return {
    on,
    step,
    getPhase,
    formatTime,
    getDayProgress,
    getRemainingRealSeconds,
    startUpgrade,
    paySuppliersEarly,
    orderReserveDelivery,
    recruitEmployee,
    levelUpEmployee,
    exchangeFragments,
    promoteEmployee,
    upgradeEmployeeEquipment,
    assignEmployee,
    toggleProduct,
    triggerTestMonthSummary,
    triggerTestYearSummary
  };
})();
