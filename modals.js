window.GameModals = (function() {
  let overviewOpen = false;
  let empOpen = false;
  let overviewFilter = 'all'; // 'all' | 'owned' | 'available' | 'locked' | 'LEGENDAIRE' | 'EPIQUE' | 'RARE'
  let activeEmpId = 'aurore_fl';
  let activeEmpTab = 'stats'; // 'stats' | 'skills' | 'equip'
  let selectedSkillIdx = 0;
  let equipSubMode = 'promo';
  let touchStartX = 0;

  const imgCache = {};
  const CUSTOM_PHOTOS_KEY = 'supermarket_u_custom_emp_photos_v1';

  function getCustomPhotos() {
    try { return JSON.parse(localStorage.getItem(CUSTOM_PHOTOS_KEY) || '{}'); }
    catch { return {}; }
  }

  function saveCustomPhoto(empId, dataUrl) {
    try {
      const map = getCustomPhotos();
      map[empId] = dataUrl;
      localStorage.setItem(CUSTOM_PHOTOS_KEY, JSON.stringify(map));
      imgCache[empId] = { url: dataUrl, cropMode: 'local' };
    } catch (e) {
      window.GameUI.showToast('⚠️', 'Image trop lourde pour le stockage local.');
    }
  }

  const PORTRAIT_TRAITS = {
    aurore_fl:           { fem: true,  hair: '#7c3f1c', skin: '#f7ceb0', glasses: true,  prop: '🥬' },
    romain_boulangerie:  { fem: false, hair: '#4a3222', skin: '#f4c7a4', beard: true,    prop: '🥖' },
    elyes_frais:         { fem: false, hair: '#1e1b18', skin: '#e8b791', beard: true,    prop: '❄️' },
    camille_caisses:     { fem: true,  hair: '#a16207', skin: '#fad5ba', glasses: false, prop: '💳' },
    renaud_fl:           { fem: false, hair: '#57534e', skin: '#f3c3a0', glasses: true,  prop: '🍎' },
    samir_reserve:       { fem: false, hair: '#1c1917', skin: '#d9a47c', beard: true,    prop: '📦' },
    pierre_boucherie:    { fem: false, hair: '#6b4c35', skin: '#f1c19d', beard: true,    prop: '🥩' },
    altin_liquide:       { fem: false, hair: '#27272a', skin: '#f0c29e', beard: false,   prop: '🥤' },
    nathalie_fromagerie: { fem: true,  hair: '#92400e', skin: '#f8d2b6', glasses: false, prop: '🧀' },
    muriel_boulangerie:  { fem: true,  hair: '#b45309', skin: '#f9d4b8', glasses: true,  prop: '🥐' },
    theo_drive:          { fem: false, hair: '#713f12', skin: '#f6cbac', beard: false,   prop: '🚚' },
    marc_poissonnerie:   { fem: false, hair: '#475569', skin: '#efc09a', beard: true,    prop: '🐟' },
    julie_charcuterie:   { fem: true,  hair: '#581c1c', skin: '#fad5bc', glasses: false, prop: '🍖' },
    julien_alcool:       { fem: false, hair: '#3b2618', skin: '#f3c6a4', glasses: true,  prop: '🍷' },
    sylvie_epicerie:     { fem: true,  hair: '#b8763e', skin: '#f8d0b4', glasses: false, prop: '🥫' },
    sylvie_fl:           { fem: true,  hair: '#854d0e', skin: '#f7ceaf', glasses: true,  prop: '🍓' },
    enzo_boucherie:      { fem: false, hair: '#292524', skin: '#f2c3a1', beard: true,    prop: '🔪' },
    jeremi_frais:        { fem: false, hair: '#3f2c1f', skin: '#f5c9a8', beard: false,   prop: '🧊' },
    pierre_hygiene:      { fem: false, hair: '#64748b', skin: '#f4c8a6', glasses: true,  prop: '🧴' },
    nathalie_bazar:      { fem: true,  hair: '#78350f', skin: '#f7cfb2', glasses: false, prop: '🧺' },
    manon_bazar:         { fem: true,  hair: '#d97706', skin: '#fbd9c0', glasses: false, prop: '✨' },
    lucas_caisses:       { fem: false, hair: '#422006', skin: '#f5caa9', beard: false,   prop: '⚡' },
    chloe_drive:         { fem: true,  hair: '#451a03', skin: '#f8d1b5', glasses: false, prop: '📱' },
    roco:                { fem: false, hair: '#27272a', skin: '#ebb994', beard: true,    prop: '📋', suit: true },
    isabelle_epicerie:   { fem: true,  hair: '#7c2d12', skin: '#f9d3b7', glasses: true,  prop: '🌟' },
    christophe_boucherie:{ fem: false, hair: '#44403c', skin: '#f1c09b', beard: true,    prop: '🥩' },
    matthieu_epicerie:   { fem: false, hair: '#3b2819', skin: '#f3c5a3', beard: true,    prop: '🏆' },
    kevin_liquide:       { fem: false, hair: '#1e293b', skin: '#f2c4a2', beard: true,    prop: '🍺' },
    m_ricoteau:          { fem: false, hair: '#94a3b8', skin: '#f4c8a8', glasses: true,  prop: '👑', suit: true }
  };

  function makeFallbackAvatarSVG(empDef) {
    const t = PORTRAIT_TRAITS[empDef.id] || { fem: false, hair: '#4a3222', skin: '#f5c9a8', prop: '🛒' };
    const [c1] = empDef.avatarColors || ['#1e3a5f'];
    const vestCol = t.suit ? '#1e293b' : '#22354f';
    const collarCol = t.suit ? '#f8fafc' : '#14b8a6';
    const hairPath = t.fem
      ? `<path d="M96 104 C96 52 184 52 184 104 C188 134 184 156 172 162 L166 135 C166 96 114 96 114 135 L108 162 C96 156 92 134 96 104 Z" fill="${t.hair}" stroke="#2b170b" stroke-width="2.5"/>`
      : `<path d="M104 98 C106 56 174 56 176 98 C172 80 156 76 140 76 C124 76 108 80 104 98 Z" fill="${t.hair}" stroke="#2b170b" stroke-width="2.5"/>`;
    const glassesSvg = t.glasses
      ? `<circle cx="126" cy="112" r="10.5" fill="rgba(255,255,255,0.22)" stroke="#5c4028" stroke-width="2.2"/>
         <circle cx="154" cy="112" r="10.5" fill="rgba(255,255,255,0.22)" stroke="#5c4028" stroke-width="2.2"/>
         <line x1="136.5" y1="112" x2="143.5" y2="112" stroke="#5c4028" stroke-width="2.2"/>`
      : '';
    const beardSvg = t.beard
      ? `<path d="M116 124 Q140 152 164 124 Q160 144 140 146 Q120 144 116 124 Z" fill="${t.hair}" opacity="0.72"/>`
      : '';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 340">
      <defs><radialGradient id="bgGlow" cx="50%" cy="42%" r="54%"><stop offset="0%" stop-color="#fff8dc"/><stop offset="55%" stop-color="#f5d996"/><stop offset="100%" stop-color="${c1}" stop-opacity="0.35"/></radialGradient></defs>
      <rect width="280" height="340" fill="url(#bgGlow)"/>
      ${t.fem ? `<ellipse cx="140" cy="126" rx="44" ry="48" fill="${t.hair}"/>` : ''}
      <path d="M62 338 L74 202 C78 174 106 160 140 160 C174 160 202 174 206 202 L218 338 Z" fill="${vestCol}" stroke="#111827" stroke-width="3"/>
      <path d="M116 162 L140 198 L164 162 Z" fill="${collarCol}" stroke="#0f172a" stroke-width="2"/>
      <circle cx="164" cy="204" r="11" fill="#ffffff" stroke="#0284c7" stroke-width="2.5"/>
      <text x="164" y="209" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="13" fill="#dc2626">U</text>
      <rect x="128" y="140" width="24" height="26" rx="8" fill="${t.skin}"/>
      <ellipse cx="140" cy="112" rx="30" ry="35" fill="${t.skin}" stroke="#6b3e26" stroke-width="2.2"/>
      ${beardSvg}
      <circle cx="127" cy="111" r="2.6" fill="#2b170b"/>
      <circle cx="153" cy="111" r="2.6" fill="#2b170b"/>
      <path d="M129 127 Q140 135 151 127" fill="none" stroke="#6b3e26" stroke-width="2.4" stroke-linecap="round"/>
      ${glassesSvg}${hairPath}
      <rect x="80" y="252" width="120" height="58" rx="8" fill="#a16c3c" stroke="#4a2e14" stroke-width="3"/>
      <text x="140" y="294" text-anchor="middle" font-size="38">${t.prop}</text>
      <ellipse cx="86" cy="274" rx="13" ry="10" fill="${t.skin}" stroke="#6b3e26" stroke-width="2"/>
      <ellipse cx="194" cy="274" rx="13" ry="10" fill="${t.skin}" stroke="#6b3e26" stroke-width="2"/>
    </svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function getImageCandidates(empDef) {
    const list = [];
    const customs = getCustomPhotos();
    if (customs[empDef.id]) list.push(customs[empDef.id]);
    if (empDef.img) list.push(empDef.img);
    if (empDef.driveId) {
      list.push(`https://lh3.googleusercontent.com/d/${empDef.driveId}=w900`);
      list.push(`https://drive.google.com/thumbnail?id=${empDef.driveId}&sz=w900`);
    }
    list.push(makeFallbackAvatarSVG(empDef));
    return list;
  }

  // mode: 'hero' | 'thumb' | 'overview'
  function applyCropClass(imgEl, cropMode, mode) {
    imgEl.classList.remove('emp-crop-local', 'emp-crop-tall', 'emp-crop-mid', 'thumb-crop-tall', 'thumb-crop-mid', 'ov-crop-tall', 'ov-crop-mid');
    if (mode === 'thumb') {
      if (cropMode === 'tall') imgEl.classList.add('thumb-crop-tall');
      else if (cropMode === 'mid') imgEl.classList.add('thumb-crop-mid');
    } else if (mode === 'overview') {
      if (cropMode === 'tall') imgEl.classList.add('ov-crop-tall');
      else if (cropMode === 'mid') imgEl.classList.add('ov-crop-mid');
    } else {
      if (cropMode === 'tall') imgEl.classList.add('emp-crop-tall');
      else if (cropMode === 'mid') imgEl.classList.add('emp-crop-mid');
      else imgEl.classList.add('emp-crop-local');
    }
  }

  function detectCropMode(imgEl) {
    const w = imgEl.naturalWidth || 1;
    const h = imgEl.naturalHeight || 1;
    const ratio = h / w;
    if (ratio >= 1.92) return 'tall';
    if (ratio >= 1.52) return 'mid';
    return 'local';
  }

  function hydratePortraitImg(imgEl, empDef, mode) {
    if (!imgEl || !empDef) return;
    imgEl.referrerPolicy = 'no-referrer';

    const cached = imgCache[empDef.id];
    if (cached) {
      applyCropClass(imgEl, cached.cropMode, mode);
      imgEl.src = cached.url;
      return;
    }

    const candidates = getImageCandidates(empDef);
    let idx = 0;

    const tryNext = () => {
      if (idx >= candidates.length) return;
      const url = candidates[idx++];
      const probe = new Image();
      probe.referrerPolicy = 'no-referrer';
      probe.onload = () => {
        const cropMode = url.startsWith('data:') ? 'local' : detectCropMode(probe);
        imgCache[empDef.id] = { url, cropMode };
        if (imgEl.dataset.empTarget === empDef.id) {
          applyCropClass(imgEl, cropMode, mode);
          imgEl.src = url;
        }
      };
      probe.onerror = () => tryNext();
      probe.src = url;
    };

    if (!empDef.driveId) {
      const svgUrl = makeFallbackAvatarSVG(empDef);
      applyCropClass(imgEl, 'local', mode);
      imgEl.src = svgUrl;
    }
    tryNext();
  }

  function preloadNeighbors(list, curIdx) {
    [-1, 1, 2].forEach(offset => {
      const e = list[(curIdx + offset + list.length) % list.length];
      if (!e || imgCache[e.id] || !e.driveId) return;
      const candidates = getImageCandidates(e);
      let idx = 0;
      const run = () => {
        if (idx >= candidates.length) return;
        const url = candidates[idx++];
        const im = new Image();
        im.referrerPolicy = 'no-referrer';
        im.onload = () => { imgCache[e.id] = { url, cropMode: url.startsWith('data:') ? 'local' : detectCropMode(im) }; };
        im.onerror = run;
        im.src = url;
      };
      run();
    });
  }

  function buildRarityCrestSVG(rarityId) {
    const map = {
      LEGENDAIRE: { c1: '#fff3a1', c2: '#f59e0b', c3: '#9a3412', lbl: 'LÉGENDAIRE' },
      EPIQUE:     { c1: '#f0abfc', c2: '#9333ea', c3: '#4c1d95', lbl: 'ÉPIQUE' },
      RARE:       { c1: '#bae6fd', c2: '#0284c7', c3: '#1e3a8a', lbl: 'RARE' },
      COMMUN:     { c1: '#e2e8f0', c2: '#64748b', c3: '#1e293b', lbl: 'COMMUN' }
    };
    const r = map[rarityId] || map.RARE;
    return `
      <div class="rarity-gem">
        <svg viewBox="0 0 80 80" width="70" height="70">
          <defs><linearGradient id="rg_${rarityId}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${r.c1}"/><stop offset="50%" stop-color="${r.c2}"/><stop offset="100%" stop-color="${r.c3}"/></linearGradient></defs>
          <polygon points="40,4 52,16 68,14 66,30 76,40 66,50 68,66 52,64 40,76 28,64 12,66 14,50 4,40 14,30 12,14 28,16" fill="url(#rg_${rarityId})" stroke="#fef08a" stroke-width="2.5"/>
          <polygon points="40,14 62,40 40,66 18,40" fill="${r.c2}" stroke="#fff8db" stroke-width="2"/>
        </svg>
        <span class="rarity-gem-label">${r.lbl}</span>
      </div>
    `;
  }

  function buildHaloSVG(rarityId) {
    const stroke = rarityId === 'LEGENDAIRE' ? '#f5c25b' : (rarityId === 'EPIQUE' ? '#d8b4fe' : (rarityId === 'RARE' ? '#7dd3fc' : '#cbd5e1'));
    return `
      <svg class="emp-halo-svg" viewBox="0 0 320 320">
        <defs><radialGradient id="haloBg" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff8d6" stop-opacity="0.9"/><stop offset="72%" stop-color="${stroke}" stop-opacity="0.22"/><stop offset="100%" stop-color="${stroke}" stop-opacity="0"/></radialGradient></defs>
        <circle cx="160" cy="160" r="152" fill="url(#haloBg)"/>
        <circle cx="160" cy="160" r="142" fill="none" stroke="${stroke}" stroke-width="3.5" opacity="0.88"/>
        <circle cx="160" cy="160" r="126" fill="none" stroke="${stroke}" stroke-width="2" stroke-dasharray="12 6" opacity="0.8"/>
        <circle cx="160" cy="160" r="110" fill="none" stroke="#fff7d6" stroke-width="1.5" opacity="0.7"/>
        <polygon points="160,12 174,38 146,38" fill="${stroke}" opacity="0.85"/>
        <polygon points="160,308 174,282 146,282" fill="${stroke}" opacity="0.85"/>
        <polygon points="12,160 38,146 38,174" fill="${stroke}" opacity="0.85"/>
        <polygon points="308,160 282,146 282,174" fill="${stroke}" opacity="0.85"/>
      </svg>
    `;
  }

  function getOrderedEmployees() {
    const withDrive = window.GAME_DATA.EMPLOYEES.filter(e => !!e.driveId);
    const others = window.GAME_DATA.EMPLOYEES.filter(e => !e.driveId);
    const auroreIdx = withDrive.findIndex(e => e.id === 'aurore_fl');
    if (auroreIdx > 0) {
      const [au] = withDrive.splice(auroreIdx, 1);
      withDrive.unshift(au);
    }
    return [...withDrive, ...others];
  }

  // ==================== VUE D'ENSEMBLE DES EMPLOYÉS (AVANT LA VUE INDIVIDUELLE) ====================
  function openEmployeeOverview() {
    empOpen = false;
    document.getElementById('empFullScreen').classList.remove('open');
    overviewOpen = true;
    document.getElementById('empOverviewScreen').classList.add('open');
    renderEmployeeOverview();
  }

  function closeEmployeeOverview() {
    overviewOpen = false;
    empOpen = false;
    document.getElementById('empOverviewScreen').classList.remove('open');
    document.getElementById('empFullScreen').classList.remove('open');
    if (window.GameUI && window.GameUI.clearActiveNav) window.GameUI.clearActiveNav();
  }

  function renderEmployeeOverview() {
    if (!overviewOpen) return;
    const state = window.GameState.get();
    const all = getOrderedEmployees();
    const ownedCount = window.GameState.getOwnedEmployeeCount();
    const teamPower = window.GameState.getTeamTotalPower();
    const exp = window.GameState.getMonthlyExpensesBreakdown();

    const filters = [
      { id: 'all', label: `Tous (${all.length})` },
      { id: 'owned', label: `Recrutés (${ownedCount})` },
      { id: 'available', label: 'À embaucher' },
      { id: 'LEGENDAIRE', label: 'Légendaire' },
      { id: 'EPIQUE', label: 'Épique' },
      { id: 'RARE', label: 'Rare' },
      { id: 'locked', label: 'Verrouillés' }
    ];

    const filtered = all.filter(e => {
      const es = state.employees[e.id];
      if (overviewFilter === 'owned') return es.owned;
      if (overviewFilter === 'available') return !es.owned && state.storeLevel >= e.unlockLevel;
      if (overviewFilter === 'locked') return !es.owned && state.storeLevel < e.unlockLevel;
      if (['LEGENDAIRE', 'EPIQUE', 'RARE'].includes(overviewFilter)) return e.rarity === overviewFilter;
      return true;
    });

    const el = document.getElementById('empOverviewScreen');
    el.innerHTML = `
      <div class="emp-ov-header">
        <button class="emp-back-ribbon" id="btnOvBackStore" title="Retour au magasin 3D">↩</button>
        <div class="emp-title-block">
          <div class="emp-hero-name" style="font-size:18px;">Équipe du Magasin</div>
          <div class="emp-title-ornament">
            <span class="emp-orn-line"></span>
            <span class="emp-u-badge">U</span>
            <span style="font-size:11px;font-weight:900;color:#5c3a14;">Vue d'ensemble</span>
            <span class="emp-orn-line"></span>
          </div>
        </div>
        <div class="fs-money-chip" style="background:rgba(42,29,18,0.88);border-color:#d4a853;">🪙 ${Math.round(state.money).toLocaleString('fr-FR')} €</div>
      </div>

      <div class="emp-ov-stats">
        <div class="emp-ov-statbox">
          <div class="emp-ov-statlbl">Effectif</div>
          <div class="emp-ov-statval">👷 ${ownedCount} / ${all.length}</div>
        </div>
        <div class="emp-ov-statbox">
          <div class="emp-ov-statlbl">Puissance Équipe</div>
          <div class="emp-ov-statval">✊ ${teamPower.toLocaleString('fr-FR')}</div>
        </div>
        <div class="emp-ov-statbox">
          <div class="emp-ov-statlbl">Salaires / Mois</div>
          <div class="emp-ov-statval" style="color:#fca5a5;">-${exp.salaires.toLocaleString('fr-FR')} €</div>
        </div>
      </div>

      <div class="emp-ov-filters">
        ${filters.map(f => `<button class="emp-ov-pill ${overviewFilter === f.id ? 'active' : ''}" data-ovf="${f.id}">${f.label}</button>`).join('')}
      </div>

      <div class="emp-ov-body">
        <div class="emp-ov-grid">
          ${filtered.map(e => {
            const es = state.employees[e.id];
            const rar = window.GAME_DATA.RARITIES[e.rarity];
            const dept = window.GAME_DATA.DEPARTMENTS.find(d => d.id === e.specialty) || { short: e.specialty, icon: '⭐' };
            const assigned = window.GAME_DATA.DEPARTMENTS.find(d => d.id === es.assignedDept);
            const spec = window.GameState.getSpecializationInfo(e, es);
            const power = window.GameState.getEmployeePower(e, es);
            const locked = !es.owned && state.storeLevel < e.unlockLevel;
            const salary = window.GameState.getEmployeeMonthlySalary(e, es);
            return `
              <div class="emp-ov-card ${locked ? 'locked' : ''}" style="border-color:${rar.color}" data-open-emp="${e.id}">
                <div class="emp-ov-card-media">
                  <img class="ov-card-img" data-emp-target="${e.id}" alt="${e.name}"/>
                  <span class="emp-ov-rarity-tag" style="background:${rar.bg}">${rar.label}</span>
                  <span class="emp-ov-lvl-tag">${es.owned ? `Niv.${es.level}` : `Niv.${e.unlockLevel}`}</span>
                </div>
                <div class="emp-ov-card-info">
                  <div class="emp-ov-name">${e.name}</div>
                  <div class="emp-ov-dept">${dept.icon} ${dept.short}${assigned && assigned.id !== e.specialty ? ` → ${assigned.icon}` : ''}</div>
                  <div class="emp-ov-foot">
                    <span>✊ ${power.toLocaleString('fr-FR')}</span>
                    <span>${es.stars}⭐</span>
                  </div>
                  <div style="margin-top:2px;display:flex;justify-content:space-between;align-items:center;gap:4px;">
                    ${es.owned
                      ? `<span class="badge ${spec.badgeClass}">${spec.label}</span><span style="font-size:9px;color:#fca5a5;font-weight:800;">${salary}€/m</span>`
                      : (locked
                        ? `<span class="badge badge-muted">🔒 Mag. Niv.${e.unlockLevel}</span>`
                        : `<span class="badge badge-green">Embaucher ${rar.recruitCost.toLocaleString('fr-FR')} €</span>`)}
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    // Hydrate all visible portraits cleanly (auto-cropped from Drive!)
    el.querySelectorAll('img.ov-card-img').forEach(img => {
      const empDef = all.find(x => x.id === img.dataset.empTarget);
      if (empDef) hydratePortraitImg(img, empDef, 'overview');
    });

    document.getElementById('btnOvBackStore').onclick = closeEmployeeOverview;
    el.querySelectorAll('[data-ovf]').forEach(btn => {
      btn.onclick = () => {
        overviewFilter = btn.dataset.ovf;
        renderEmployeeOverview();
      };
    });
    el.querySelectorAll('[data-open-emp]').forEach(card => {
      card.onclick = () => openEmployeeScreen(card.dataset.openEmp);
    });
  }

  // ==================== VUE INDIVIDUELLE PLEIN ÉCRAN (EXACT 144544/45/46) ====================
  function openEmployeeScreen(empId) {
    if (empId) activeEmpId = empId;
    empOpen = true;
    activeEmpTab = 'stats';
    selectedSkillIdx = 0;
    equipSubMode = 'promo';
    document.getElementById('empFullScreen').classList.add('open');
    renderEmployeeScreen();
  }

  function closeEmployeeScreen(returnToOverview) {
    empOpen = false;
    document.getElementById('empFullScreen').classList.remove('open');
    if (returnToOverview && overviewOpen) {
      renderEmployeeOverview();
    } else if (!overviewOpen) {
      if (window.GameUI && window.GameUI.clearActiveNav) window.GameUI.clearActiveNav();
    }
  }

  function cycleEmployee(dir) {
    const list = getOrderedEmployees();
    const idx = list.findIndex(e => e.id === activeEmpId);
    const next = (idx + dir + list.length) % list.length;
    activeEmpId = list[next].id;
    selectedSkillIdx = 0;
    renderEmployeeScreen();
  }

  function updateDynamicValues() {
    if (!empOpen) return;
    const state = window.GameState.get();
    const empDef = window.GAME_DATA.EMPLOYEES.find(e => e.id === activeEmpId);
    const es = empDef && state.employees[empDef.id];
    if (!empDef || !es) return;

    const btnMain = document.getElementById('btnMainHeroAction');
    if (btnMain && activeEmpTab === 'stats') {
      const rarity = window.GAME_DATA.RARITIES[empDef.rarity];
      const lvlCap = window.GameState.getEmployeeLevelCap(empDef, es);
      const lvlCost = window.GameState.getEmployeeLevelUpCost(empDef, es);
      const canAct = (!es.owned && state.storeLevel >= empDef.unlockLevel && state.money >= rarity.recruitCost)
        || (es.owned && es.level < lvlCap && state.money >= lvlCost);
      const dot = btnMain.querySelector('.red-dot');
      if (canAct && !dot) {
        const d = document.createElement('span');
        d.className = 'red-dot';
        btnMain.prepend(d);
      } else if (!canAct && dot) {
        dot.remove();
      }
    }
  }

  function renderEmployeeScreen() {
    if (!empOpen) return;
    const state = window.GameState.get();
    const list = getOrderedEmployees();
    const empIdx = Math.max(0, list.findIndex(e => e.id === activeEmpId));
    const empDef = list[empIdx];
    const es = state.employees[empDef.id];
    const rarity = window.GAME_DATA.RARITIES[empDef.rarity];
    const dept = window.GAME_DATA.DEPARTMENTS.find(d => d.id === empDef.specialty) || { name: empDef.specialty, short: empDef.specialty, icon: '⭐' };
    const assignedDept = window.GAME_DATA.DEPARTMENTS.find(d => d.id === es.assignedDept);

    const power = window.GameState.getEmployeePower(empDef, es);
    const stats = window.GameState.getEmployeeComputedStats(empDef, es);
    const lvlCap = window.GameState.getEmployeeLevelCap(empDef, es);
    const lvlCost = window.GameState.getEmployeeLevelUpCost(empDef, es);
    const fragReq = empDef.fragReq * (es.stars + 1);
    const fragBuyCost = Math.round(280 * rarity.mult);
    const rayonCap = Math.round(130 + es.level * 12 + es.stars * 45 + (empDef.rarity === 'LEGENDAIRE' ? 128 : (empDef.rarity === 'EPIQUE' ? 60 : 0)));

    const skillNodes = [
      { pos: 'top:13%;left:10%;', icon: dept.icon, lvl: es.stars + 1, name: `${empDef.skill.name} Niv. ${es.stars + 1}`, desc: empDef.skill.desc, tiers: empDef.skill.tiers },
      { pos: 'top:31%;left:4%;',  icon: '🛒', lvl: Math.max(1, es.stars), name: `Gestion & Tri ${dept.short} Niv. ${Math.max(1, es.stars)}`, desc: `Accélère la mise en rayon ${dept.name} et réduit les ruptures lors des heures de pointe.`, tiers: [15, 25, 35, 45, 60] },
      { pos: 'top:47%;left:11%;', icon: '🧺', lvl: Math.max(1, es.stars), name: `Polyvalence Équipe Niv. ${Math.max(1, es.stars)}`, desc: `Augmente la capacité rayon et atténue la pénalité si l'employé aide un autre rayon.`, tiers: [10, 18, 26, 35, 45] },
      { pos: 'top:13%;right:9%;', icon: '🏅', lvl: Math.max(1, es.stars), name: `Qualité U Niv. ${Math.max(1, es.stars)}`, desc: `Préserve la fraîcheur et réduit fortement les pertes / DLC en fin de journée.`, tiers: [12, 20, 28, 36, 45] },
      { pos: 'top:45%;right:9%;', icon: '🏷️', lvl: Math.max(1, es.stars), name: `PROMO & Marges Niv. ${Math.max(1, es.stars)}`, desc: `Booste les têtes de gondole et augmente la marge nette du rayon ${dept.name}.`, tiers: [8, 14, 20, 28, 36] }
    ];

    const starsHtml = Array.from({ length: 5 }, (_, i) =>
      `<span class="star-icon ${i < es.stars ? 'lit' : ''}">✶</span>`
    ).join('');

    let centerOverlay = '';
    if (activeEmpTab === 'skills') {
      centerOverlay = `
        <div class="emp-skill-nodes">
          ${skillNodes.map((sn, i) => `
            <div class="skill-node ${selectedSkillIdx === i ? 'selected' : ''}" style="${sn.pos}" data-skill-idx="${i}">
              <div class="skill-box"><span class="skill-red-tag">⚔</span><span>${sn.icon}</span></div>
              <span class="skill-lvl-pill">Niv. ${sn.lvl}</span>
            </div>
          `).join('')}
        </div>
      `;
    } else if (activeEmpTab === 'equip') {
      if (equipSubMode === 'promo') {
        centerOverlay = `
          <div class="promo-side-panel">
            <div class="promo-panel-header">
              <span>Aperçu de la Promotion</span>
              <button id="btnToggleEquipSub" style="background:#3a1f0b;color:#fde68a;border:1px solid #fef08a;border-radius:7px;padding:2px 6px;font-size:10px;font-weight:900;cursor:pointer;">🛠️ Outils</button>
            </div>
            <div class="promo-panel-body">
              <div class="promo-sec-title">Gestion Rayon</div>
              <div class="promo-stat-line"><span class="promo-stat-lbl">Vitesse Service<br/><b class="promo-stat-val">${stats.vitesse}</b></span><span class="promo-stat-plus">+${empDef.statGrowth.vitesse}</span></div>
              <div class="promo-stat-line"><span class="promo-stat-lbl">Qualité Produit<br/><b class="promo-stat-val">${stats.qualite}</b></span><span class="promo-stat-plus">+${empDef.statGrowth.qualite}</span></div>
              <div class="promo-stat-line"><span class="promo-stat-lbl">Endurance<br/><b class="promo-stat-val">${stats.endurance}</b></span><span class="promo-stat-plus">+${empDef.statGrowth.endurance}</span></div>
              <div class="promo-stat-line"><span class="promo-stat-lbl">Efficacité Équipe<br/><b class="promo-stat-val">${stats.efficacite}</b></span><span class="promo-stat-plus">+${empDef.statGrowth.efficacite}</span></div>
              <div class="promo-stat-line"><span class="promo-stat-lbl">Satisfaction Client<br/><b class="promo-stat-val">${stats.satisfaction}</b></span><span class="promo-stat-plus">+${empDef.statGrowth.satisfaction}</span></div>
              <div class="promo-stat-line"><span class="promo-stat-lbl">Moral Équipe<br/><b class="promo-stat-val">${stats.moral}</b></span><span class="promo-stat-plus">+${empDef.statGrowth.moral}</span></div>
              <div class="promo-sec-title" style="margin-top:6px;">Bonus Magasin</div>
              <div class="promo-stat-line"><span class="promo-stat-lbl">Ventes ${dept.short}<br/><b class="promo-stat-val">+${((empDef.bonusSales + es.stars * empDef.bonusSalesGrowth) * 100).toFixed(2)}%</b></span><span class="promo-stat-plus">+${(empDef.bonusSalesGrowth * 100).toFixed(2)}%</span></div>
              <div class="promo-stat-line"><span class="promo-stat-lbl">Marge Rayon<br/><b class="promo-stat-val">+${((empDef.bonusMargin + es.stars * empDef.bonusMarginGrowth) * 100).toFixed(2)}%</b></span><span class="promo-stat-plus">+${(empDef.bonusMarginGrowth * 100).toFixed(2)}%</span></div>
            </div>
          </div>
        `;
      } else {
        const slots = window.GAME_DATA.ROLE_EQUIPMENTS[empDef.specialty] || window.GAME_DATA.ROLE_EQUIPMENTS.default;
        centerOverlay = `
          <div class="promo-side-panel">
            <div class="promo-panel-header">
              <span>Équipements Métier</span>
              <button id="btnToggleEquipSub" style="background:#3a1f0b;color:#fde68a;border:1px solid #fef08a;border-radius:7px;padding:2px 6px;font-size:10px;font-weight:900;cursor:pointer;">⭐ Promo</button>
            </div>
            <div class="promo-panel-body">
              ${slots.map((slot, idx) => {
                const lv = (es.equipLevels && es.equipLevels[idx]) || 1;
                const cost = Math.round(180 * Math.pow(1.45, lv - 1));
                return `
                  <div style="display:flex;align-items:center;justify-content:space-between;padding:5px 0;border-bottom:1px solid rgba(255,255,255,0.12);gap:4px;">
                    <div style="min-width:0;">
                      <div style="font-size:11px;font-weight:900;color:#fde68a;">${slot.icon} ${slot.name}</div>
                      <div style="font-size:10px;color:#e2d5c1;">Niv. ${lv}/10 • +${slot.stat}</div>
                    </div>
                    ${es.owned ? `<button class="btn-game ${lv >= 10 || state.money < cost ? 'muted' : ''}" style="min-width:56px;padding:5px 6px;font-size:10.5px;" data-equip-slot="${idx}">${lv >= 10 ? 'MAX' : cost + ' €'}</button>` : '<span class="badge badge-muted">🔒</span>'}
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }
    }

    let bottomArea = '';
    if (activeEmpTab === 'stats') {
      const canRecruit = !es.owned && state.storeLevel >= empDef.unlockLevel && state.money >= rarity.recruitCost;
      const canLvlUp = es.owned && es.level < lvlCap && state.money >= lvlCost;
      const btnLabel = !es.owned
        ? (state.storeLevel >= empDef.unlockLevel ? 'Embaucher' : `Débloqué Niv. ${empDef.unlockLevel}`)
        : (es.level >= lvlCap ? 'Promouvoir ⭐' : 'Améliorer');
      const btnSub = !es.owned
        ? `🪙 ${rarity.recruitCost.toLocaleString('fr-FR')} €`
        : (es.level >= lvlCap ? `Palier ${lvlCap} atteint` : `🪙 ${lvlCost.toLocaleString('fr-FR')} € • Niv.${es.level}/${lvlCap}`);

      bottomArea = `
        <div class="power-ribbon" id="btnPowerInfo">
          <span>✊</span><span>${power.toLocaleString('fr-FR')}</span><span class="power-info-diamond"><span>!</span></span>
        </div>
        <div class="stars-row">${starsHtml}<button class="blue-up-btn" id="btnQuickPromo" title="Promotion Étoiles">⬆</button></div>
        <div class="emp-summary-strip">
          <div class="emp-sum-cell" id="btnOpenAssign1">
            <div class="emp-sum-lbl">Équipe / Poste</div>
            <div class="emp-sum-val">${assignedDept ? assignedDept.icon : '💤'} ${es.owned ? '1' : '0'}</div>
            <div class="emp-sum-sub" style="color:${stats.spec.status === 'specialty' ? '#4ade80' : (stats.spec.status === 'offpost' ? '#f87171' : '#fde047')}">${es.owned ? stats.spec.label.split(' ')[0] : 'Non recruté'}</div>
          </div>
          <div class="emp-sum-cell">
            <div class="emp-sum-lbl">Niveau</div>
            <div class="emp-sum-val">${es.level}</div>
            <div class="emp-sum-sub" style="color:#cbd5e1;">Max ${lvlCap}</div>
          </div>
          <div class="emp-sum-cell">
            <div class="emp-sum-lbl">Capacité Rayon</div>
            <div class="emp-sum-val">🗄️ ${rayonCap}</div>
            <div class="emp-sum-sub" style="color:#7dd3fc;">+${(stats.salesBonus * 100).toFixed(1)}% ventes</div>
          </div>
        </div>
        <div class="emp-action-row">
          <button class="gold-ornate-btn ${(!es.owned && state.storeLevel < empDef.unlockLevel) ? 'disabled' : ''}" id="btnMainHeroAction">
            ${(canRecruit || canLvlUp) ? '<span class="red-dot"></span>' : ''}
            <span>${btnLabel}</span>
            <span class="gold-ornate-sub">${btnSub}</span>
          </button>
          <button class="round-menu-btn" id="btnOpenAssign2" title="Affectation de poste & Photo">☰</button>
        </div>
      `;
    } else if (activeEmpTab === 'skills') {
      const sn = skillNodes[selectedSkillIdx] || skillNodes[0];
      const tiersHtml = sn.tiers.map((v, idx) =>
        idx === Math.min(sn.tiers.length - 1, es.stars) ? `<b style="color:#4ade80;">${v} %</b>` : `${v} %`
      ).join(' / ');
      bottomArea = `
        <div class="skill-desc-title">${sn.name}</div>
        <div class="skill-desc-box">
          <div>${sn.desc}</div>
          <div style="margin-top:8px;font-weight:900;color:#ffffff;">Aperçu d'Amélioration</div>
          <div style="margin-top:3px;">Bonus + : ${tiersHtml}</div>
        </div>
        <div class="skill-req-red">${es.stars < 5 ? `Pour améliorer : Promotion à ${es.stars + 1} Étoile(s)` : '<span style="color:#4ade80">Compétence au niveau maximum (5 Étoiles) !</span>'}</div>
      `;
    } else {
      const canPromote = es.owned && es.stars < 5 && es.fragments >= fragReq;
      const pct = es.stars >= 5 ? 100 : Math.min(100, (es.fragments / fragReq) * 100);
      bottomArea = `
        <div class="power-ribbon" id="btnPowerInfo">
          <span>✊</span><span>${power.toLocaleString('fr-FR')} <b style="color:#84cc16;">+${empDef.powerPerStar}</b></span><span class="power-info-diamond"><span>!</span></span>
        </div>
        <div style="margin-top:6px;font-size:14px;font-weight:900;color:#fff8eb;text-shadow:0 1px 3px #000;">${es.stars} Étoile(s) (Échelon ${es.stars})</div>
        <div class="stars-row" style="margin-top:4px;">${starsHtml}</div>
        <div class="frag-bar-row">
          <div class="frag-thumb" style="width:38px;height:38px;border-radius:10px;border:2px solid #fbbf24;flex-shrink:0;background:#1e293b;">
            <img id="empFragImg" data-emp-target="${empDef.id}" alt="" style="width:100%;height:100%;object-fit:cover;"/>
          </div>
          <div class="frag-bar-track">
            <div class="frag-bar-fill" style="width:${pct}%"></div>
            <span class="frag-bar-txt">${es.stars >= 5 ? 'MAX' : `${es.fragments} / ${fragReq}`}</span>
          </div>
          <button class="blue-up-btn" id="btnBuyFragPlus" style="margin:0;font-size:20px;" title="Acheter 1 pièce (${fragBuyCost} €)">+</button>
        </div>
        <div class="emp-action-row" style="justify-content:space-between;padding:0 10px;">
          <button class="purple-exchange-btn" id="btnExchangePurple">
            <span style="font-size:28px;filter:drop-shadow(0 2px 4px rgba(168,85,247,0.8));">🧩</span>
            <span>Échanger (${fragBuyCost} €)</span>
          </button>
          <button class="gold-ornate-btn ${canPromote ? '' : 'disabled'}" id="btnPromoteGold" style="min-width:175px;">
            ${canPromote ? '<span class="red-dot"></span>' : ''}
            <span>${!es.owned ? 'Non recruté' : (es.stars >= 5 ? '5 ⭐ MAX' : 'Promouvoir')}</span>
          </button>
          <div style="width:42px;"></div>
        </div>
      `;
    }

    const screen = document.getElementById('empFullScreen');
    screen.innerHTML = `
      <div class="emp-lower-gradient"></div>
      <div class="emp-top-bar">
        <button class="emp-back-ribbon" id="btnEmpBack" title="Retour à la vue d'ensemble">↩</button>
        <div class="emp-title-block">
          <div class="emp-hero-name">${empDef.name} - ${dept.name}</div>
          <div class="emp-title-ornament">
            <span class="emp-orn-line"></span><span style="font-size:18px;">${dept.icon}</span><span class="emp-u-badge">U</span><span class="emp-orn-line"></span>
          </div>
        </div>
        <button class="emp-book-btn" id="btnEmpRoster" title="Vue d'ensemble des 29 employés">📖</button>
      </div>

      <div class="emp-rarity-crest">
        ${buildRarityCrestSVG(empDef.rarity)}
        <div style="margin-top:2px;font-size:10px;font-weight:900;background:rgba(40,25,12,0.75);color:#fef08a;padding:1px 7px;border-radius:8px;">${empIdx + 1} / ${list.length}</div>
      </div>

      <div class="emp-stage" id="empSwipeZone">
        <div class="emp-visual-layer ${activeEmpTab === 'equip' ? 'shift-left' : ''}">
          ${buildHaloSVG(empDef.rarity)}
          <div class="emp-portrait-wrap">
            <img id="empMainPortrait" data-emp-target="${empDef.id}" alt="${empDef.name}"/>
          </div>
        </div>
        <button class="emp-nav-arrow left" id="btnEmpPrev">❮</button>
        <button class="emp-nav-arrow right" id="btnEmpNext">❯</button>
        ${centerOverlay}
        <div class="emp-bottom-area">${bottomArea}</div>
      </div>

      <div class="emp-rpg-bottom-tabs">
        <button class="emp-rpg-tab ${activeEmpTab === 'stats' ? 'active' : ''}" data-etab="stats">Stats</button>
        <button class="emp-rpg-tab ${activeEmpTab === 'skills' ? 'active' : ''}" data-etab="skills">Compétences</button>
        <button class="emp-rpg-tab ${activeEmpTab === 'equip' ? 'active' : ''}" data-etab="equip">Équipement</button>
      </div>
    `;

    hydratePortraitImg(document.getElementById('empMainPortrait'), empDef, 'hero');
    const fragImg = document.getElementById('empFragImg');
    if (fragImg) hydratePortraitImg(fragImg, empDef, 'thumb');
    preloadNeighbors(list, empIdx);

    // Back ribbon & Book button both return smoothly to the Vue d'Ensemble!
    document.getElementById('btnEmpBack').onclick = () => closeEmployeeScreen(true);
    document.getElementById('btnEmpRoster').onclick = () => openEmployeeOverview();
    document.getElementById('btnEmpPrev').onclick = () => cycleEmployee(-1);
    document.getElementById('btnEmpNext').onclick = () => cycleEmployee(1);

    screen.querySelectorAll('[data-etab]').forEach(b => {
      b.onclick = () => { activeEmpTab = b.dataset.etab; renderEmployeeScreen(); };
    });

    const swipeEl = document.getElementById('empSwipeZone');
    swipeEl.ontouchstart = e => { touchStartX = e.touches[0].clientX; };
    swipeEl.ontouchend = e => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 55) cycleEmployee(dx > 0 ? -1 : 1);
    };

    screen.querySelectorAll('[data-skill-idx]').forEach(node => {
      node.onclick = () => { selectedSkillIdx = Number(node.dataset.skillIdx); renderEmployeeScreen(); };
    });

    const btnToggleSub = document.getElementById('btnToggleEquipSub');
    if (btnToggleSub) btnToggleSub.onclick = () => { equipSubMode = equipSubMode === 'promo' ? 'tools' : 'promo'; renderEmployeeScreen(); };

    screen.querySelectorAll('[data-equip-slot]').forEach(btn => {
      btn.onclick = () => {
        const res = window.GameSim.upgradeEmployeeEquipment(empDef.id, Number(btn.dataset.equipSlot));
        if (!res.ok) window.GameUI.showToast('⚠️', res.msg);
        renderEmployeeScreen();
      };
    });

    const btnQP = document.getElementById('btnQuickPromo');
    if (btnQP) btnQP.onclick = () => { activeEmpTab = 'equip'; equipSubMode = 'promo'; renderEmployeeScreen(); };

    const openAssign = () => openAssignmentSheet(empDef.id);
    const b1 = document.getElementById('btnOpenAssign1');
    const b2 = document.getElementById('btnOpenAssign2');
    const bP = document.getElementById('btnPowerInfo');
    if (b1) b1.onclick = openAssign;
    if (b2) b2.onclick = openAssign;
    if (bP) bP.onclick = openAssign;

    const btnMain = document.getElementById('btnMainHeroAction');
    if (btnMain) {
      btnMain.onclick = () => {
        if (!es.owned) {
          const res = window.GameSim.recruitEmployee(empDef.id);
          if (!res.ok) window.GameUI.showToast('⚠️', res.msg);
        } else if (es.level >= lvlCap) {
          activeEmpTab = 'equip';
          equipSubMode = 'promo';
        } else {
          const res = window.GameSim.levelUpEmployee(empDef.id);
          if (!res.ok) window.GameUI.showToast('⚠️', res.msg);
        }
        renderEmployeeScreen();
      };
    }

    const doBuyFrag = () => {
      const res = window.GameSim.exchangeFragments(empDef.id);
      if (!res.ok) window.GameUI.showToast('⚠️', res.msg);
      else window.GameUI.showToast('🧩', `+1 pièce pour ${empDef.name} !`);
      renderEmployeeScreen();
    };
    const bFragPlus = document.getElementById('btnBuyFragPlus');
    const bExch = document.getElementById('btnExchangePurple');
    if (bFragPlus) bFragPlus.onclick = doBuyFrag;
    if (bExch) bExch.onclick = doBuyFrag;

    const bProm = document.getElementById('btnPromoteGold');
    if (bProm) {
      bProm.onclick = () => {
        const res = window.GameSim.promoteEmployee(empDef.id);
        if (!res.ok) window.GameUI.showToast('⚠️', res.msg);
        renderEmployeeScreen();
      };
    }
  }

  function openAssignmentSheet(empId) {
    const state = window.GameState.get();
    const empDef = window.GAME_DATA.EMPLOYEES.find(e => e.id === empId);
    const es = state.employees[empId];
    const stats = window.GameState.getEmployeeComputedStats(empDef, es);
    const dept = window.GAME_DATA.DEPARTMENTS.find(d => d.id === empDef.specialty) || { name: empDef.specialty, icon: '⭐' };
    const salary = window.GameState.getEmployeeMonthlySalary(empDef, es);

    const opts = window.GAME_DATA.DEPARTMENTS.map(d =>
      `<option value="${d.id}" ${es.assignedDept === d.id ? 'selected' : ''}>${d.icon} ${d.name}${d.id === empDef.specialty ? ' ★ SPÉCIALITÉ (+25%)' : ''}</option>`
    ).join('');

    const el = document.getElementById('sheetModalContent');
    el.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div style="font-size:15.5px;font-weight:900;color:#fde047;">📍 Poste & Spécialisation — ${empDef.name}</div>
        <button class="btn-game blue" style="min-width:auto;padding:5px 10px;" id="btnCloseSheet">✕</button>
      </div>
      <div style="margin-top:8px;font-size:12px;color:#e2e8f0;line-height:1.4;">
        Spécialité : <b>${dept.icon} ${dept.name}</b> • Salaire mensuel : <b style="color:#fca5a5;">${salary} €/mois</b>.<br/>
        • Sur sa spécialité : <b style="color:#4ade80;">+25 % bonus rendement</b>.<br/>
        • Hors spécialité : <b style="color:#f87171;">-15 % à -35 %</b> (atténué par la polyvalence).
      </div>
      <div style="margin-top:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
          <span style="font-size:12px;font-weight:800;">Poste actuel :</span>
          <span class="badge ${stats.spec.badgeClass}">${stats.spec.label}</span>
        </div>
        ${es.owned ? `
          <select class="game-select" id="sheetAssignSel">
            <option value="">-- En repos / Non affecté --</option>
            ${opts}
          </select>
        ` : `<div class="badge badge-muted">Embauchez ${empDef.name} pour l'affecter à un rayon.</div>`}
      </div>
      <div class="kpi-grid" style="margin-top:10px;">
        <div class="kpi-box"><div class="kpi-lbl">Vitesse Service</div><div class="kpi-num">${stats.vitesse}</div></div>
        <div class="kpi-box"><div class="kpi-lbl">Qualité Produit</div><div class="kpi-num">${stats.qualite}</div></div>
        <div class="kpi-box"><div class="kpi-lbl">Bonus Ventes</div><div class="kpi-num">+${(stats.salesBonus * 100).toFixed(1)}%</div></div>
        <div class="kpi-box"><div class="kpi-lbl">Bonus Marge</div><div class="kpi-num">+${(stats.marginBonus * 100).toFixed(1)}%</div></div>
      </div>
      <button class="btn-game blue" style="width:100%;margin-top:6px;" id="btnPickCustomPhoto">📷 Importer une photo personnalisée</button>
    `;
    document.getElementById('sheetModalBackdrop').classList.add('open');
    document.getElementById('btnCloseSheet').onclick = closeSheetModal;
    const sel = document.getElementById('sheetAssignSel');
    if (sel) {
      sel.onchange = e => {
        window.GameSim.assignEmployee(empId, e.target.value);
        openAssignmentSheet(empId);
        renderEmployeeScreen();
      };
    }
    document.getElementById('btnPickCustomPhoto').onclick = () => {
      const inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = 'image/*';
      inp.onchange = e => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => {
          saveCustomPhoto(empId, ev.target.result);
          window.GameUI.showToast('📷', `Portrait mis à jour pour ${empDef.name} !`);
          closeSheetModal();
          renderEmployeeScreen();
        };
        reader.readAsDataURL(file);
      };
      inp.click();
    };
  }

  // ==================== BILAN MENSUEL COMPLET (AVEC FOURNISSEURS, ÉLEC, GAZ, CHARGES) ====================
  function openMonthlyReport(summary) {
    const exp = summary.expenses || window.GameState.getMonthlyExpensesBreakdown();
    const avgBasket = summary.checkouts > 0 ? (summary.revenue / summary.checkouts) : 0;
    let bestDept = 'Aucun', bestVal = 0;
    Object.entries(summary.byDept || {}).forEach(([k, v]) => {
      if (v > bestVal) {
        bestVal = v;
        const d = window.GAME_DATA.DEPARTMENTS.find(x => x.id === k);
        bestDept = d ? `${d.icon} ${d.name}` : k;
      }
    });
    const net = Math.round(summary.netResult ?? (summary.revenue - exp.totalCharges));

    const el = document.getElementById('sheetModalContent');
    el.innerHTML = `
      <div style="text-align:center;margin-bottom:6px;">
        <div style="font-size:11px;font-weight:800;color:#7dd3fc;text-transform:uppercase;">Compte-rendu & Prélèvement Fin de Mois ${summary.isPreview ? '(Aperçu)' : ''}</div>
        <div style="font-size:19px;font-weight:900;color:#fde047;">📊 Bilan Mois ${summary.month} — An ${summary.year || 1}</div>
      </div>
      <div class="sheet-scroll">
        <div class="kpi-grid">
          <div class="kpi-box"><div class="kpi-lbl">📈 Chiffre d'Affaires</div><div class="kpi-num">${Math.round(summary.revenue).toLocaleString('fr-FR')} €</div></div>
          <div class="kpi-box"><div class="kpi-lbl">🛒 Articles vendus</div><div class="kpi-num">${summary.itemsSold.toLocaleString('fr-FR')}</div></div>
          <div class="kpi-box"><div class="kpi-lbl">💳 Passages caisse</div><div class="kpi-num">${summary.checkouts.toLocaleString('fr-FR')}</div></div>
          <div class="kpi-box"><div class="kpi-lbl">🧺 Panier moyen</div><div class="kpi-num">${avgBasket.toFixed(2)} €</div></div>
          <div class="kpi-box"><div class="kpi-lbl">🚚 Livraisons Drive</div><div class="kpi-num">${summary.driveDeliveries.toLocaleString('fr-FR')}</div></div>
          <div class="kpi-box"><div class="kpi-lbl">🏆 Meilleur rayon</div><div class="kpi-num" style="font-size:13px;">${bestDept}</div></div>
        </div>

        <div style="font-size:12.5px;font-weight:900;color:#fca5a5;margin-top:6px;">🧾 Charges & Factures Fin de Mois</div>
        <div class="ledger-list">
          <div class="ledger-row"><span>📦 Solde Fournisseurs (15% différés)</span><b class="neg-money">-${exp.fournisseurs.toLocaleString('fr-FR')} €</b></div>
          <div class="ledger-row"><span>⚡ Facture Électricité (Frigos, LED, Clim)</span><b class="neg-money">-${exp.electricite.toLocaleString('fr-FR')} €</b></div>
          <div class="ledger-row"><span>🔥 Facture Gaz & Chauffage (Fours, Magasin)</span><b class="neg-money">-${exp.gaz.toLocaleString('fr-FR')} €</b></div>
          <div class="ledger-row"><span>💧 Eau, Entretien & Déchets</span><b class="neg-money">-${exp.eauEntretien.toLocaleString('fr-FR')} €</b></div>
          <div class="ledger-row"><span>👥 Salaires & Charges Sociales</span><b class="neg-money">-${exp.salaires.toLocaleString('fr-FR')} €</b></div>
          <div class="ledger-row"><span>🏢 Loyer, Assurance & Frais généraux</span><b class="neg-money">-${exp.loyerAssurance.toLocaleString('fr-FR')} €</b></div>
          <div class="ledger-row total"><span>TOTAL CHARGES PRÉLEVÉES</span><b class="neg-money">-${exp.totalCharges.toLocaleString('fr-FR')} €</b></div>
          <div class="ledger-row ${net >= 0 ? 'net-pos' : 'total'}">
            <span>💰 RÉSULTAT NET DU MOIS</span>
            <b style="color:${net >= 0 ? '#4ade80' : '#f87171'}">${net >= 0 ? '+' : ''}${net.toLocaleString('fr-FR')} €</b>
          </div>
        </div>
        ${summary.overdraft ? `<div style="margin-top:8px;padding:7px;border-radius:10px;background:rgba(153,27,27,0.5);border:1px solid #f87171;font-size:11.5px;font-weight:800;">⚠️ Trésorerie en découvert bancaire après prélèvement des factures ! Pensez à garder une réserve avant chaque fin de mois.</div>` : ''}
      </div>
      <button class="btn-game" style="width:100%;padding:11px;font-size:14px;margin-top:10px;" id="btnCloseSheet">Valider et continuer</button>
    `;
    document.getElementById('sheetModalBackdrop').classList.add('open');
    document.getElementById('btnCloseSheet').onclick = closeSheetModal;
  }

  // ==================== BILAN ANNUEL & CHARGES D'ENTREPRISE (FIN MOIS 12) ====================
  function openAnnualReport(report) {
    const ch = report.charges || window.GameState.getAnnualChargesBreakdown();
    const el = document.getElementById('sheetModalContent');
    el.innerHTML = `
      <div style="text-align:center;margin-bottom:6px;">
        <div style="font-size:11px;font-weight:800;color:#fde047;text-transform:uppercase;">Clôture Comptable Annuelle ${report.isPreview ? '(Estimation en cours)' : ''}</div>
        <div style="font-size:19px;font-weight:900;color:#ffffff;">🏛️ Charges d'Entreprise — Année ${report.year}</div>
      </div>
      <div class="sheet-scroll">
        <div class="kpi-grid">
          <div class="kpi-box"><div class="kpi-lbl">📈 CA Annuel (${ch.monthsCompleted}/12 mois)</div><div class="kpi-num">${ch.annualRevenue.toLocaleString('fr-FR')} €</div></div>
          <div class="kpi-box"><div class="kpi-lbl">💼 Résultat avant impôts</div><div class="kpi-num" style="color:${ch.projectedNetBeforeTax >= 0 ? '#4ade80' : '#f87171'}">${ch.projectedNetBeforeTax.toLocaleString('fr-FR')} €</div></div>
        </div>

        <div style="font-size:12.5px;font-weight:900;color:#fca5a5;margin-top:6px;">🏛️ Prélèvement Annuel des Charges d'Entreprise</div>
        <div class="ledger-list">
          <div class="ledger-row"><span>🏛️ Impôt sur les Sociétés (IS PME 10%)</span><b class="neg-money">-${ch.impotSocietes.toLocaleString('fr-FR')} €</b></div>
          <div class="ledger-row"><span>🏪 CFE & TASCOM (Taxes commerciales)</span><b class="neg-money">-${ch.cfeTascom.toLocaleString('fr-FR')} €</b></div>
          <div class="ledger-row"><span>📑 Cotisations patronales & Bilan annuel</span><b class="neg-money">-${ch.cotisationsEntreprise.toLocaleString('fr-FR')} €</b></div>
          <div class="ledger-row total"><span>TOTAL CHARGES ANNUELLES</span><b class="neg-money">-${ch.totalAnnuel.toLocaleString('fr-FR')} €</b></div>
          <div class="ledger-row ${ch.netAfterAnnualTax >= 0 ? 'net-pos' : 'total'}">
            <span>🏆 BÉNÉFICE NET ANNUEL FINAL</span>
            <b style="color:${ch.netAfterAnnualTax >= 0 ? '#4ade80' : '#f87171'}">${ch.netAfterAnnualTax >= 0 ? '+' : ''}${ch.netAfterAnnualTax.toLocaleString('fr-FR')} €</b>
          </div>
        </div>
      </div>
      <button class="btn-game" style="width:100%;padding:11px;font-size:14px;margin-top:10px;" id="btnCloseSheet">Fermer le bilan annuel</button>
    `;
    document.getElementById('sheetModalBackdrop').classList.add('open');
    document.getElementById('btnCloseSheet').onclick = closeSheetModal;
  }

  function closeSheetModal() {
    document.getElementById('sheetModalBackdrop').classList.remove('open');
  }

  return {
    makeFallbackAvatarSVG,
    openEmployeeOverview,
    closeEmployeeOverview,
    renderEmployeeOverview,
    openEmployeeScreen,
    closeEmployeeScreen,
    renderEmployeeScreen,
    updateDynamicValues,
    openMonthlyReport,
    openAnnualReport,
    isEmployeeScreenOpen: () => empOpen,
    isEmployeeOverviewOpen: () => overviewOpen
  };
})();
