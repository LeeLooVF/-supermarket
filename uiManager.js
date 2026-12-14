window.GameUI = (function() {
  let activeTab = null;
  let activeUpgradeCat = 'renovations';
  let activeProdDept = 'all';
  let activeProdStatus = 'all'; // 'all' | 'implanted' | 'unlocked' | 'locked'
  let prodSearchQuery = '';
  let prodPageLimit = 40;

  function showToast(icon, text) {
    const wrap = document.getElementById('toastWrap');
    const div = document.createElement('div');
    div.className = 'toast';
    div.textContent = `${icon} ${text}`;
    wrap.appendChild(div);
    setTimeout(() => div.remove(), 3300);
  }

  function updateHUD() {
    const state = window.GameState.get();
    const phase = window.GameSim.getPhase(state.timeMin);
    const timeStr = window.GameSim.formatTime(state.timeMin);
    const remSec = window.GameSim.getRemainingRealSeconds(state.timeMin);
    const remMin = Math.floor(remSec / 60);
    const remS = remSec % 60;

    const hours = (state.timeMin / 60) % 12;
    const mins = state.timeMin % 60;
    document.getElementById('handH').style.transform = `rotate(${hours * 30}deg)`;
    document.getElementById('handM').style.transform = `rotate(${mins * 6}deg)`;

    document.getElementById('hudTime').textContent = timeStr;
    const pb = document.getElementById('hudPhase');
    pb.textContent = phase === 'PREP' ? 'PRÉPARATION' : 'OUVERT';
    pb.className = 'phase-badge' + (phase === 'OPEN' ? ' open' : '');
    document.getElementById('hudTimer').textContent = `⏱ ${remMin}:${String(remS).padStart(2, '0')} • J${state.day} M${state.month}`;

    document.getElementById('hudEmpCount').textContent = `${window.GameState.getOwnedEmployeeCount()}`;
    const moneyRounded = Math.round(state.money);
    const moneyStr = `${moneyRounded.toLocaleString('fr-FR')} €`;
    const moneyEl = document.getElementById('hudMoney');
    moneyEl.textContent = moneyStr;
    moneyEl.classList.toggle('neg-money', moneyRounded < 0);
    document.getElementById('hudDailyGain').textContent = `+${Math.round(state.dailyStats.profit).toLocaleString('fr-FR')} € marge`;

    const fsMoney = document.getElementById('fsMoney');
    if (fsMoney) {
      fsMoney.textContent = `🪙 ${moneyStr}`;
      fsMoney.classList.toggle('neg-money', moneyRounded < 0);
    }

    const manuChip = document.getElementById('hudManuChip');
    if (state.manuQueue.length > 0) {
      const j = state.manuQueue[0];
      manuChip.style.display = 'flex';
      manuChip.textContent = `🔨 Manu: ${j.name.slice(0, 15)}… (${Math.ceil(j.remainingTime)}s)`;
    } else {
      manuChip.style.display = 'none';
    }

    document.getElementById('btnSpeed').textContent = `${state.speedMult}x`;
    document.getElementById('btnPause').textContent = state.paused ? '▶️' : '⏸️';
    document.getElementById('btnLight').classList.toggle('active', !!state.ui.overlayLighting);
    document.getElementById('btnThermal').classList.toggle('active', !!state.ui.overlayThermal);

    const bUpg = document.getElementById('badgeAmelioration');
    if (state.manuQueue.length > 0) {
      bUpg.style.display = 'inline-block';
      bUpg.textContent = state.manuQueue.length;
    } else {
      bUpg.style.display = 'none';
    }
  }

  function clearActiveNav() {
    activeTab = null;
    document.getElementById('fsScreen').classList.remove('open');
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
  }

  function openTab(tabId) {
    if (activeTab === tabId) {
      closeFullScreen();
      return;
    }

    if (tabId === 'employes') {
      document.getElementById('fsScreen').classList.remove('open');
      activeTab = 'employes';
      document.querySelectorAll('.nav-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === 'employes'));
      window.GameModals.openEmployeeOverview();
      return;
    }

    if (window.GameModals.isEmployeeOverviewOpen() || window.GameModals.isEmployeeScreenOpen()) {
      window.GameModals.closeEmployeeOverview();
    }
    activeTab = tabId;
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tabId));
    document.getElementById('fsScreen').classList.add('open');
    renderFullScreen();
  }

  function closeFullScreen() {
    if (window.GameModals.isEmployeeOverviewOpen() || window.GameModals.isEmployeeScreenOpen()) {
      window.GameModals.closeEmployeeOverview();
    }
    activeTab = null;
    document.getElementById('fsScreen').classList.remove('open');
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
  }

  function renderFullScreen() {
    if (!activeTab || activeTab === 'employes') return;
    const titleEl = document.getElementById('fsTitle');
    const bodyEl = document.getElementById('fsBody');

    if (activeTab === 'amelioration') {
      titleEl.textContent = '⚙️ Améliorations & Manu';
      renderUpgradesTab(bodyEl);
    } else if (activeTab === 'produits') {
      titleEl.textContent = `📦 Produits (${window.GameState.getImplantedCount()}/${window.GAME_DATA.PRODUCTS.length})`;
      renderProductsTab(bodyEl);
    } else if (activeTab === 'drive') {
      titleEl.textContent = '🚚 Drive & Réserve';
      renderDriveStockTab(bodyEl);
    } else if (activeTab === 'performance') {
      titleEl.textContent = '📊 Finances, Charges & Bilans';
      renderPerformanceTab(bodyEl);
    }
  }

  // ---- TAB 1: AMÉLIORATION + GRANDES RÉNOVATIONS + MANU ----
  function renderUpgradesTab(bodyEl) {
    const state = window.GameState.get();
    const manuHtml = state.manuQueue.length > 0 ? `
      <div class="item-card" style="border-color:#facc15;background:rgba(120,53,15,0.42);">
        <div class="item-icon">🔨</div>
        <div class="item-info">
          <div class="item-name">Chantiers de Manu (${state.manuQueue.length}/3)</div>
          ${state.manuQueue.map((j, idx) => `
            <div class="item-desc">${idx === 0 ? '🟢 En cours' : '⏳ File'} : <b>${j.name} → Niv. ${j.targetLevel}</b> (${Math.ceil(j.remainingTime)}s)</div>
            ${idx === 0 ? `<div class="progress-track"><div class="progress-fill" style="width:${Math.min(100, (1 - j.remainingTime / j.totalTime) * 100)}%"></div></div>` : ''}
          `).join('')}
        </div>
      </div>
    ` : `
      <div class="item-card" style="border-color:#38bdf8;">
        <div class="item-icon">👷</div>
        <div class="item-info">
          <div class="item-name">Manu (Homme à tout faire) disponible • Magasin Niv. ${state.storeLevel}</div>
          <div class="item-desc">Le Sol, l'Éclairage LED et le Rayonnage s'appliquent à <b>tout le magasin</b> dans <b>🏗️ Grandes Rénovations</b> (niveaux 6, 8 et 10).</div>
        </div>
      </div>
    `;

    const catsHtml = window.GAME_DATA.UPGRADE_CATEGORIES.map(c =>
      `<button class="cat-pill ${activeUpgradeCat === c.id ? 'active' : ''}" data-ucat="${c.id}">${c.icon} ${c.name}</button>`
    ).join('');

    const upgs = window.GAME_DATA.UPGRADES.filter(u => u.cat === activeUpgradeCat);
    const listHtml = upgs.map(u => {
      const lvl = state.upgrades[u.id] || 1;
      const queued = state.manuQueue.filter(j => j.upgradeId === u.id).length;
      const effLvl = lvl + queued;
      const isMax = effLvl >= u.maxLvl;
      const isLocked = u.minStoreLevel && state.storeLevel < u.minStoreLevel;
      const cost = window.GameState.getUpgradeCost(u, effLvl);
      const dur = window.GameState.getManuDuration(u, effLvl + 1);
      const cardCls = u.isMajor ? (isLocked ? 'item-card major-renovation major-locked' : 'item-card major-renovation') : 'item-card';
      return `
        <div class="${cardCls}">
          <div class="item-icon">${u.icon}</div>
          <div class="item-info">
            <div class="item-name">
              ${u.name}
              <span class="badge ${isLocked ? 'badge-red' : 'badge-amber'}">${isLocked ? `🔒 Niv.${u.minStoreLevel}` : `Niv. ${lvl}/${u.maxLvl}`}</span>
            </div>
            <div class="item-desc">${u.desc}</div>
            <div class="item-meta">
              <span>🔨 Manu: ${dur}s</span>
              ${u.isMajor ? `<span style="color:#fde047">• 🌟 Rénovation globale</span>` : ''}
              ${queued > 0 ? `<span style="color:#4ade80">• ${queued} en chantier</span>` : ''}
            </div>
          </div>
          <button class="btn-game ${isLocked || isMax || state.money < cost ? 'muted' : ''}" data-upg-id="${u.id}">
            ${isLocked ? `🔒 Niv.${u.minStoreLevel}` : (isMax ? 'MAX' : `${cost.toLocaleString('fr-FR')} €`)}
          </button>
        </div>
      `;
    }).join('');

    bodyEl.innerHTML = `${manuHtml}<div class="cat-strip">${catsHtml}</div>${listHtml}`;
    bodyEl.querySelectorAll('[data-ucat]').forEach(b => {
      b.onclick = () => { activeUpgradeCat = b.dataset.ucat; renderFullScreen(); };
    });
    bodyEl.querySelectorAll('[data-upg-id]').forEach(b => {
      b.onclick = () => {
        const res = window.GameSim.startUpgrade(b.dataset.upgId);
        if (!res.ok) showToast('⚠️', res.msg);
        renderFullScreen();
        updateHUD();
      };
    });
  }

  // ---- TAB 3: PRODUITS — IMAGES INDIVIDUELLES PROPRES (SANS CLIC, SANS RENOMMAGE, SANS PLANCHES) ----
  function renderProductsTab(bodyEl) {
    const state = window.GameState.get();
    const nextXp = window.GameState.getXPForNextLevel(state.storeLevel);
    const allProds = window.GAME_DATA.PRODUCTS;
    const implantedTotal = window.GameState.getImplantedCount();
    const unlockedTotal = allProds.filter(p => p.unlockLvl <= state.storeLevel).length;

    const depts = [
      { id: 'all', name: `Tous (${allProds.length})`, icon: '🛒' },
      ...window.GAME_DATA.DEPARTMENTS.filter(d => d.type === 'aisle' || d.type === 'trad')
    ];

    const q = prodSearchQuery.trim().toLowerCase();
    const filtered = allProds.filter(p => {
      if (activeProdDept !== 'all' && p.dept !== activeProdDept) return false;
      const isImp = !!state.implantedProducts[p.id];
      const isLocked = state.storeLevel < p.unlockLvl;
      if (activeProdStatus === 'implanted' && !isImp) return false;
      if (activeProdStatus === 'unlocked' && (isLocked || isImp)) return false;
      if (activeProdStatus === 'locked' && !isLocked) return false;
      if (q && !p.name.toLowerCase().includes(q) && !String(p.num).includes(q)) return false;
      return true;
    });

    const visible = filtered.slice(0, prodPageLimit);
    const listHtml = visible.map(p => {
      const implanted = !!state.implantedProducts[p.id];
      const locked = state.storeLevel < p.unlockLvl;
      const margin = p.sellPrice - p.buyPrice;
      const dept = window.GAME_DATA.DEPARTMENTS.find(d => d.id === p.dept) || { short: p.dept };
      return `
        <div class="item-card" style="${locked ? 'opacity:0.65' : ''}">
          <div class="prod-item-thumb">
            <img src="assets/items/p_${p.num}.webp" alt="${p.name}" loading="lazy"
                 onerror="this.style.display='none';this.nextElementSibling.style.display='inline';"/>
            <span class="prod-emoji-fb" style="display:none;">${p.icon}</span>
          </div>
          <div class="item-info">
            <div class="item-name">
              <span style="color:#94a3b8;font-size:11px;">#${p.num}</span> ${p.name}
              <span class="badge ${implanted ? 'badge-green' : (locked ? 'badge-muted' : 'badge-amber')}">${implanted ? 'En rayon' : `Niv. ${p.unlockLvl}`}</span>
            </div>
            <div class="item-meta">
              <span>${dept.short}</span>
              <span>• Vente: ${p.sellPrice.toFixed(2)} €</span>
              <span style="color:#4ade80">• Marge ${p.marginPct}% (+${margin.toFixed(2)} €)</span>
            </div>
          </div>
          <button class="btn-game ${locked ? 'muted' : (implanted ? 'blue' : 'green')}" data-prod-id="${p.id}">
            ${locked ? `🔒 Niv.${p.unlockLvl}` : (implanted ? 'Retirer' : (p.implantCost > 0 ? `Implanter\n${p.implantCost} €` : 'Implanter'))}
          </button>
        </div>
      `;
    }).join('');

    const statuses = [
      { id: 'all', label: `Tous (${allProds.length})` },
      { id: 'implanted', label: `En rayon (${implantedTotal})` },
      { id: 'unlocked', label: `Débloqués (${Math.max(0, unlockedTotal - implantedTotal)})` },
      { id: 'locked', label: `Verrouillés (${allProds.length - unlockedTotal})` }
    ];

    bodyEl.innerHTML = `
      <div class="item-card" style="flex-direction:column;align-items:stretch;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div class="item-name">⭐ Magasin Niv. ${state.storeLevel}/50 • ${implantedTotal} / ${allProds.length} implantés</div>
          <span class="badge badge-amber">XP ${Math.round(state.xp)}/${nextXp}</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${Math.min(100, (state.xp / nextXp) * 100)}%"></div></div>
      </div>

      <input type="search" class="search-input" id="prodSearchInput" placeholder="🔍 Rechercher un produit (nom ou numéro)..." value="${prodSearchQuery.replace(/"/g, '&quot;')}"/>

      <div class="cat-strip" style="margin-bottom:4px;">
        ${statuses.map(s => `<button class="cat-pill ${activeProdStatus === s.id ? 'active' : ''}" data-pstat="${s.id}">${s.label}</button>`).join('')}
      </div>
      <div class="cat-strip">
        ${depts.map(d => `<button class="cat-pill ${activeProdDept === d.id ? 'active' : ''}" data-pdept="${d.id}">${d.icon} ${d.short || d.name}</button>`).join('')}
      </div>

      <div style="font-size:11px;color:#94a3b8;margin-bottom:6px;">Affichage : <b>${visible.length}</b> sur <b>${filtered.length}</b> articles</div>
      ${listHtml || '<div class="item-card"><div class="item-desc">Aucun article trouvé pour ce filtre.</div></div>'}
      ${visible.length < filtered.length ? `<button class="btn-game blue" style="width:100%;padding:11px;margin-top:4px;" id="btnLoadMoreProds">Afficher +40 produits (${filtered.length - visible.length} restants)</button>` : ''}
    `;

    const searchInp = document.getElementById('prodSearchInput');
    if (searchInp) {
      searchInp.oninput = e => {
        prodSearchQuery = e.target.value;
        prodPageLimit = 40;
        const pos = e.target.selectionStart;
        renderFullScreen();
        const fresh = document.getElementById('prodSearchInput');
        if (fresh) { fresh.focus(); fresh.setSelectionRange(pos, pos); }
      };
    }
    bodyEl.querySelectorAll('[data-pstat]').forEach(b => {
      b.onclick = () => { activeProdStatus = b.dataset.pstat; prodPageLimit = 40; renderFullScreen(); };
    });
    bodyEl.querySelectorAll('[data-pdept]').forEach(b => {
      b.onclick = () => { activeProdDept = b.dataset.pdept; prodPageLimit = 40; renderFullScreen(); };
    });
    bodyEl.querySelectorAll('[data-prod-id]').forEach(b => {
      b.onclick = () => {
        const res = window.GameSim.toggleProduct(b.dataset.prodId);
        if (!res.ok) showToast('⚠️', res.msg);
        renderFullScreen();
        updateHUD();
      };
    });
    const btnMore = document.getElementById('btnLoadMoreProds');
    if (btnMore) {
      btnMore.onclick = () => { prodPageLimit += 40; renderFullScreen(); };
    }
  }

  // ---- TAB 4: DRIVE & STOCK ----
  function renderDriveStockTab(bodyEl) {
    const state = window.GameState.get();
    const resCap = window.GameState.getReserveCapacity();
    const resPct = Math.min(100, Math.round((state.reserveStock / resCap) * 100));

    const stocksHtml = Object.keys(state.stocks).map(deptId => {
      const d = window.GAME_DATA.DEPARTMENTS.find(x => x.id === deptId);
      const cur = state.stocks[deptId];
      const cap = window.GameState.getDeptStockCapacity(deptId);
      const pct = Math.min(100, Math.round((cur / cap) * 100));
      return `
        <div style="margin-bottom:7px;">
          <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:800;">
            <span>${d ? d.icon + ' ' + d.name : deptId}</span>
            <span style="color:${pct < 20 ? '#f87171' : '#7dd3fc'}">${cur} / ${cap}</span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%;background:${pct < 20 ? '#ef4444' : ''}"></div></div>
        </div>
      `;
    }).join('');

    const driveLog = state.driveOrders.length > 0
      ? state.driveOrders.map(o => `<div style="display:flex;justify-content:space-between;font-size:12px;padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.08);"><span>🕒 ${o.time} • ${o.items} articles</span><b style="color:#4ade80">+${o.amount.toFixed(2)} €</b></div>`).join('')
      : `<div style="font-size:11.5px;color:#94a3b8;">Les commandes Drive s'expédient dès l'ouverture (08:30–20:00).</div>`;

    bodyEl.innerHTML = `
      <div class="item-card" style="flex-direction:column;align-items:stretch;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div class="item-name">📦 Réserve centrale (${state.reserveStock} / ${resCap})</div>
          <span class="badge badge-amber">${resPct}%</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${resPct}%"></div></div>
        <div style="display:flex;gap:8px;margin-top:9px;">
          <button class="btn-game green" style="flex:1" id="btnDelSmall">🚛 Livraison +500 (150 €)</button>
          <button class="btn-game" style="flex:1" id="btnDelBig">🚚 Semi +1500 (400 €)</button>
        </div>
        ${state.pendingDeliveries.length > 0 ? `<div class="item-meta">⏳ ${state.pendingDeliveries.length} camion(s) en approche (${Math.ceil(state.pendingDeliveries[0].remaining)}s)</div>` : ''}
      </div>

      <div class="item-card" style="flex-direction:column;align-items:stretch;">
        <div class="item-name" style="margin-bottom:6px;">🚚 Activité Drive (Auj: ${state.dailyStats.driveDeliveries} • Mois: ${state.monthlyStats.driveDeliveries})</div>
        ${driveLog}
      </div>

      <div class="item-card" style="flex-direction:column;align-items:stretch;">
        <div class="item-name" style="margin-bottom:8px;">🗄️ Stocks par rayon (Réassort auto dès 03:00)</div>
        ${stocksHtml}
      </div>
    `;

    document.getElementById('btnDelSmall').onclick = () => {
      const r = window.GameSim.orderReserveDelivery(500, 150);
      if (!r.ok) showToast('⚠️', r.msg);
      renderFullScreen(); updateHUD();
    };
    document.getElementById('btnDelBig').onclick = () => {
      const r = window.GameSim.orderReserveDelivery(1500, 400);
      if (!r.ok) showToast('⚠️', r.msg);
      renderFullScreen(); updateHUD();
    };
  }

  // ---- TAB 5: PERFORMANCE, RENTABILITÉ & CHARGES MENSUELLES / ANNUELLES ----
  function renderPerformanceTab(bodyEl) {
    const state = window.GameState.get();
    const metrics = window.GameState.getStoreMetrics();
    const exp = window.GameState.getMonthlyExpensesBreakdown();
    const prof = window.GameState.getProfitabilityStatus();
    const ann = window.GameState.getAnnualChargesBreakdown();
    const dAvg = state.dailyStats.checkouts > 0 ? state.dailyStats.revenue / state.dailyStats.checkouts : 0;

    bodyEl.innerHTML = `
      <div class="profit-banner ${prof.isProfitable && prof.cashSafe ? '' : 'warn'}">
        <div class="profit-banner-title">
          ${prof.isProfitable
            ? `✅ Magasin rentable (${prof.netMonth >= 0 ? '+' : ''}${prof.netMonth.toLocaleString('fr-FR')} € net estimé ce mois)`
            : `⚠️ Début de mois : ventes en cours (${prof.netMonth.toLocaleString('fr-FR')} € net actuel)`}
        </div>
        <div class="profit-banner-sub">
          85 % des fournisseurs sont réglés automatiquement au fil des ventes • Provision à garder avant le Jour 30 :
          <b style="color:${prof.cashSafe ? '#86efac' : '#fde047'}">${prof.provisionNeeded.toLocaleString('fr-FR')} €</b>
          ${prof.cashSafe ? '(Trésorerie OK)' : '(Pensez à garder un peu de cash)'}
        </div>
      </div>

      <div class="item-card" style="flex-direction:column;align-items:stretch;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div class="item-name">📅 Journée en cours (J${state.day}/30 • M${state.month}/12 • An ${state.year})</div>
          <span class="badge badge-green">Satisf. ${metrics.satisfaction}%</span>
        </div>
        <div class="kpi-grid">
          <div class="kpi-box"><div class="kpi-lbl">Marge Brute Jour</div><div class="kpi-num" style="color:#4ade80;">+${Math.round(state.dailyStats.profit).toLocaleString('fr-FR')} €</div></div>
          <div class="kpi-box"><div class="kpi-lbl">CA du Jour</div><div class="kpi-num">${Math.round(state.dailyStats.revenue).toLocaleString('fr-FR')} €</div></div>
          <div class="kpi-box"><div class="kpi-lbl">Articles / Caisses</div><div class="kpi-num">${state.dailyStats.itemsSold} / ${state.dailyStats.checkouts}</div></div>
          <div class="kpi-box"><div class="kpi-lbl">Panier moyen</div><div class="kpi-num">${dAvg.toFixed(2)} €</div></div>
        </div>
      </div>

      <div class="item-card" style="flex-direction:column;align-items:stretch;border-color:#60a5fa;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <div class="item-name">🧾 Factures Fin de Mois (Jour 30 — M${state.month})</div>
          <button class="btn-game blue" style="min-width:auto;padding:5px 9px;font-size:11px;" id="btnPreviewMonth">Bilan Mois</button>
        </div>
        <div class="ledger-list">
          <div class="ledger-row"><span>💰 Marge brute cumulée du mois</span><b style="color:#4ade80;">+${prof.grossMarginMonth.toLocaleString('fr-FR')} €</b></div>
          <div class="ledger-row"><span>📦 Solde Fournisseurs (15% différés)</span><b class="neg-money">-${exp.fournisseurs.toLocaleString('fr-FR')} €</b></div>
          <div class="ledger-row"><span>⚡ Électricité (Frigos, LED, Clim)</span><b class="neg-money">-${exp.electricite.toLocaleString('fr-FR')} €</b></div>
          <div class="ledger-row"><span>🔥 Gaz & Chauffage (Magasin & Fours)</span><b class="neg-money">-${exp.gaz.toLocaleString('fr-FR')} €</b></div>
          <div class="ledger-row"><span>💧 Eau, Entretien & Déchets</span><b class="neg-money">-${exp.eauEntretien.toLocaleString('fr-FR')} €</b></div>
          <div class="ledger-row"><span>👥 Salaires & Charges Sociales</span><b class="neg-money">-${exp.salaires.toLocaleString('fr-FR')} €</b></div>
          <div class="ledger-row"><span>🏢 Loyer, Assurance & Frais généraux</span><b class="neg-money">-${exp.loyerAssurance.toLocaleString('fr-FR')} €</b></div>
          <div class="ledger-row total"><span>TOTAL PRÉLEVÉ AU JOUR 30</span><b class="neg-money">-${exp.totalCharges.toLocaleString('fr-FR')} €</b></div>
          <div class="ledger-row ${prof.netMonth >= 0 ? 'net-pos' : 'total'}">
            <span>🏆 BÉNÉFICE NET DU MOIS</span>
            <b style="color:${prof.netMonth >= 0 ? '#4ade80' : '#f87171'}">${prof.netMonth >= 0 ? '+' : ''}${prof.netMonth.toLocaleString('fr-FR')} €</b>
          </div>
        </div>
        ${exp.fournisseurs > 0 ? `<button class="btn-game" style="width:100%;margin-top:8px;" id="btnPaySuppliers">🧾 Solder les 15% fournisseurs en avance (-${exp.fournisseurs.toLocaleString('fr-FR')} €)</button>` : ''}
      </div>

      <div class="item-card" style="flex-direction:column;align-items:stretch;border-color:#fbbf24;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <div class="item-name">🏛️ Charges d'Entreprise Annuelles (An ${state.year} • M${state.month}/12)</div>
          <button class="btn-game" style="min-width:auto;padding:5px 9px;font-size:11px;" id="btnPreviewYear">Bilan Annuel</button>
        </div>
        <div class="item-desc">Plafonnées et proportionnelles à votre bénéfice annuel (fin Mois 12) :</div>
        <div class="ledger-list">
          <div class="ledger-row"><span>🏛️ Impôt sur les Sociétés (IS PME 10%)</span><b class="neg-money">-${ann.impotSocietes.toLocaleString('fr-FR')} €</b></div>
          <div class="ledger-row"><span>🏪 CFE & TASCOM (plafonnées)</span><b class="neg-money">-${ann.cfeTascom.toLocaleString('fr-FR')} €</b></div>
          <div class="ledger-row"><span>📑 Cotisations & Bilan annuel</span><b class="neg-money">-${ann.cotisationsEntreprise.toLocaleString('fr-FR')} €</b></div>
          <div class="ledger-row total"><span>PROVISION ANNUELLE ESTIMÉE</span><b class="neg-money">-${ann.totalAnnuel.toLocaleString('fr-FR')} €</b></div>
        </div>
      </div>

      <div class="item-card" style="flex-direction:column;align-items:stretch;">
        <div class="item-name" style="margin-bottom:8px;">🧪 Outils de test local & Sauvegarde</div>
        <div style="display:flex;flex-wrap:wrap;gap:7px;">
          <button class="btn-game green" id="btnTestCash">+15 000 € & +1 200 XP</button>
          <button class="btn-game blue" id="btnExportSave">Exporter JSON</button>
          <button class="btn-game blue" id="btnImportSave">Importer JSON</button>
          <button class="btn-game" style="background:#dc2626;color:#fff;border-color:#fca5a5;" id="btnResetGame">Réinitialiser</button>
        </div>
      </div>
    `;

    document.getElementById('btnPreviewMonth').onclick = () => window.GameSim.triggerTestMonthSummary();
    document.getElementById('btnPreviewYear').onclick = () => window.GameSim.triggerTestYearSummary();
    const btnPaySup = document.getElementById('btnPaySuppliers');
    if (btnPaySup) {
      btnPaySup.onclick = () => {
        const res = window.GameSim.paySuppliersEarly();
        if (!res.ok) showToast('⚠️', res.msg);
        renderFullScreen(); updateHUD();
      };
    }
    document.getElementById('btnTestCash').onclick = () => {
      state.money += 15000;
      window.GameState.addXP(1200);
      window.GameState.save();
      showToast('🧪', '+15 000 € et +1 200 XP ajoutés (Niv. ' + state.storeLevel + ') !');
      updateHUD();
      renderFullScreen();
    };
    document.getElementById('btnExportSave').onclick = () => {
      const blob = new Blob([window.GameState.exportJSON()], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'supermarket-u-save-v7.json';
      a.click();
    };
    document.getElementById('btnImportSave').onclick = () => {
      const inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = '.json';
      inp.onchange = e => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => {
          try {
            window.GameState.importJSON(ev.target.result);
            showToast('✅', 'Sauvegarde importée !');
            updateHUD();
            renderFullScreen();
          } catch (err) {
            showToast('⚠️', 'Fichier JSON invalide.');
          }
        };
        reader.readAsText(file);
      };
      inp.click();
    };
    document.getElementById('btnResetGame').onclick = () => {
      if (confirm('Réinitialiser toute la partie locale ?')) {
        window.GameState.reset();
        showToast('🔄', 'Partie réinitialisée.');
        updateHUD();
        renderFullScreen();
      }
    };
  }

  function init() {
    window.GameState.load();

    window.IsoRenderer.init(document.getElementById('isoCanvas'), zone => {
      activeUpgradeCat = zone.cat;
      openTab('amelioration');
      showToast('📍', `Zone ouverte : ${zone.name}`);
    });

    document.getElementById('hudPillEmp').onclick = () => openTab('employes');
    document.getElementById('hudPillMoney').onclick = () => openTab('performance');
    document.getElementById('hudManuChip').onclick = () => openTab('amelioration');
    document.getElementById('btnFsBack').onclick = closeFullScreen;

    document.querySelectorAll('.nav-tab').forEach(btn => {
      btn.onclick = () => openTab(btn.dataset.tab);
    });

    document.getElementById('btnSpeed').onclick = () => {
      const s = window.GameState.get();
      const speeds = [1, 2, 5, 10];
      s.speedMult = speeds[(speeds.indexOf(s.speedMult) + 1) % speeds.length];
      updateHUD();
      showToast('⏩', `Vitesse : ${s.speedMult}x`);
    };
    document.getElementById('btnPause').onclick = () => {
      const s = window.GameState.get();
      s.paused = !s.paused;
      updateHUD();
    };
    document.getElementById('btnLight').onclick = () => {
      const s = window.GameState.get();
      s.ui.overlayLighting = !s.ui.overlayLighting;
      updateHUD();
    };
    document.getElementById('btnThermal').onclick = () => {
      const s = window.GameState.get();
      s.ui.overlayThermal = !s.ui.overlayThermal;
      updateHUD();
    };
    document.getElementById('btnZoomIn').onclick = () => window.IsoRenderer.zoomBy(1.15);
    document.getElementById('btnZoomOut').onclick = () => window.IsoRenderer.zoomBy(0.87);
    document.getElementById('btnCamReset').onclick = () => {
      window.IsoRenderer.resetCamera();
      document.querySelectorAll('.cam-chip').forEach(c => c.classList.toggle('active', c.dataset.cam === 'magasin'));
    };
    document.querySelectorAll('.cam-chip').forEach(chip => {
      chip.onclick = () => {
        window.IsoRenderer.focusCamera(chip.dataset.cam, false);
        document.querySelectorAll('.cam-chip').forEach(c => c.classList.toggle('active', c === chip));
      };
    });

    window.GameSim.on('toast', p => showToast(p.icon, p.text));
    window.GameSim.on('floatText', p => window.IsoRenderer.spawnFloatText(p.zone, p.text, p.color));
    window.GameSim.on('monthEnd', summary => window.GameModals.openMonthlyReport(summary));
    window.GameSim.on('yearEnd', report => window.GameModals.openAnnualReport(report));
    window.GameSim.on('dayEnd', d => showToast('🌙', `Fin Jour ${d.day} : Marge +${Math.round(d.stats.profit)} € • ${d.stats.itemsSold} articles`));
    window.GameSim.on('stateChanged', () => {
      updateHUD();
      if (activeTab && activeTab !== 'employes') {
        if (activeTab === 'produits') return;
        const bodyEl = document.getElementById('fsBody');
        const prevScroll = bodyEl ? bodyEl.scrollTop : 0;
        renderFullScreen();
        if (bodyEl) bodyEl.scrollTop = prevScroll;
      }
      if (window.GameModals.isEmployeeScreenOpen()) {
        window.GameModals.updateDynamicValues();
      }
    });

    updateHUD();

    let lastTs = performance.now();
    function loop(now) {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      window.GameSim.step(dt);
      window.IsoRenderer.render(dt);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  return { init, showToast, openTab, closeFullScreen, clearActiveNav };
})();

window.addEventListener('DOMContentLoaded', () => window.GameUI.init());
