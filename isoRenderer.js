window.IsoRenderer = (function() {
  let canvas, ctx;
  let width = 0, height = 0, dpr = 1;

  // Isometric tile base dimensions (2:1 crisp isometric angle matching 144581_2.jpg)
  const TW = 54;
  const TH = 27;

  // Camera state (world-space pan + zoom + smooth target lerp)
  let camX = 0, camY = -280, zoom = 0.88;
  let targetCamX = 0, targetCamY = -280, targetZoom = 0.88;
  let velX = 0, velY = 0;

  // Multi-touch pointer tracking (1-finger pan + 2-finger pinch zoom)
  const pointers = new Map();
  let lastDragX = 0, lastDragY = 0, dragDist = 0;
  let pinchStartDist = 0, pinchStartZoom = 1;

  // Animation timers & dynamic entities
  let animTime = 0;
  let conveyorPhase = 0;
  const workers = [];
  const shoppers = [];
  const roadCars = [];
  const floatTexts = [];
  const sparks = [];

  // Camera presets (instant smooth flight to any zone of the full map)
  const CAMERA_PRESETS = {
    magasin:  { gx: 11.8, gy: 11.8, zoom: 0.92 },
    parking:  { gx: 2.0,  gy: 9.5,  zoom: 0.85 },
    reserve:  { gx: 10.2, gy: 2.8,  zoom: 0.96 },
    drive:    { gx: 17.2, gy: 3.2,  zoom: 0.96 },
    employes: { gx: 18.8, gy: 16.0, zoom: 1.02 },
    global:   { gx: 10.5, gy: 9.2,  zoom: 0.54 }
  };

  // Clickable zones on the unified 3D map -> opens matching upgrade category
  const ZONES = [
    { id: 'exterieur',       name: 'Parking Clients & Enseigne', gx: -2.8, gy: 4.0,  w: 8.6, h: 11.8, cat: 'exterieur' },
    { id: 'parking_perso',   name: 'Parking Personnel',          gx: -2.8, gy: 0.0,  w: 8.0, h: 3.8,  cat: 'exterieur' },
    { id: 'reserve',         name: 'Réserve & Quai',             gx: 6.2,  gy: 0.4,  w: 7.8, h: 5.0,  cat: 'reserve' },
    { id: 'drive',           name: 'Zone Drive',                 gx: 14.4, gy: 0.4,  w: 6.4, h: 5.0,  cat: 'drive' },
    { id: 'fruits_legumes',  name: 'Fruits & Légumes',           gx: 7.2,  gy: 6.0,  w: 6.2, h: 2.0,  cat: 'fruits_legumes' },
    { id: 'trad_boulangerie',name: 'Boulangerie & Stands Trad',  gx: 13.8, gy: 6.0,  w: 6.6, h: 8.6,  cat: 'trad_boulangerie' },
    { id: 'epicerie',        name: 'Rayon Épicerie',             gx: 8.0,  gy: 8.4,  w: 4.6, h: 4.0,  cat: 'epicerie' },
    { id: 'hygiene',         name: 'Hygiène & Beauté',           gx: 8.0,  gy: 13.2, w: 4.6, h: 1.8,  cat: 'hygiene' },
    { id: 'alcool',          name: 'Alcool & Liquides',          gx: 8.0,  gy: 15.6, w: 4.2, h: 1.8,  cat: 'alcool' },
    { id: 'frais',           name: 'Rayon Frais & Surgelés',     gx: 6.3,  gy: 11.8, w: 1.6, h: 6.0,  cat: 'frais' },
    { id: 'bazar',           name: 'Îlot Bazar & Promos',        gx: 13.4, gy: 13.2, w: 2.0, h: 2.0,  cat: 'bazar' },
    { id: 'caisses',         name: 'Ligne de Caisses',           gx: 14.3, gy: 8.6,  w: 4.2, h: 4.8,  cat: 'caisses' },
    { id: 'employes_space',  name: 'Espace Employés',            gx: 17.6, gy: 14.4, w: 3.8, h: 4.0,  cat: 'employes_space' },
    { id: 'general',         name: 'Entrée, Caddies & Portiques',gx: 12.2, gy: 16.0, w: 5.2, h: 2.4,  cat: 'general' }
  ];

  // Exact department anchor coordinates for employees, Manu & floating revenue text
  const DEPT_ANCHORS = {
    direction:      { gx: 7.4,  gy: 10.4, role: 'walk' },
    reserve:        { gx: 9.8,  gy: 3.4,  role: 'pallet' },
    drive:          { gx: 17.0, gy: 3.6,  role: 'trolley' },
    fruits_legumes: { gx: 10.4, gy: 8.0,  role: 'stand' },
    epicerie:       { gx: 10.4, gy: 10.5, role: 'trolley' },
    liquide:        { gx: 10.4, gy: 12.8, role: 'trolley' },
    hygiene:        { gx: 10.4, gy: 15.1, role: 'box' },
    alcool:         { gx: 9.8,  gy: 17.3, role: 'box' },
    frais:          { gx: 7.8,  gy: 14.5, role: 'box' },
    bazar:          { gx: 13.2, gy: 14.2, role: 'box' },
    boulangerie:    { gx: 15.2, gy: 7.7,  role: 'stand' },
    boucherie:      { gx: 17.8, gy: 7.7,  role: 'stand' },
    charcuterie:    { gx: 18.4, gy: 9.6,  role: 'stand' },
    fromagerie:     { gx: 18.4, gy: 11.6, role: 'stand' },
    poissonnerie:   { gx: 18.4, gy: 13.4, role: 'stand' },
    caisses:        { gx: 16.2, gy: 10.8, role: 'cashier' }
  };

  // Walkable corridor waypoint network so customers NEVER walk through shelves or walls!
  const WALK_NODES = {
    park1:    { gx: 2.2,  gy: 7.8 },
    park2:    { gx: 2.2,  gy: 12.4 },
    cross:    { gx: 4.8,  gy: 10.2 },
    doorOut:  { gx: 5.5,  gy: 10.2 },
    doorIn:   { gx: 6.9,  gy: 10.2 },
    westTop:  { gx: 7.5,  gy: 8.1 },
    westMid1: { gx: 7.5,  gy: 10.5 },
    westMid2: { gx: 7.5,  gy: 12.9 },
    westBot:  { gx: 7.5,  gy: 15.3 },
    aisle1M:  { gx: 10.2, gy: 8.1 },
    aisle2M:  { gx: 10.2, gy: 10.5 },
    aisle3M:  { gx: 10.2, gy: 12.9 },
    aisle4M:  { gx: 10.2, gy: 15.3 },
    eastTop:  { gx: 13.1, gy: 8.1 },
    eastMid1: { gx: 13.1, gy: 10.5 },
    eastMid2: { gx: 13.1, gy: 12.9 },
    eastBot:  { gx: 13.1, gy: 15.4 },
    trad1:    { gx: 15.8, gy: 8.0 },
    chk1:     { gx: 14.5, gy: 9.5 },
    chk2:     { gx: 14.5, gy: 11.2 },
    chk3:     { gx: 14.5, gy: 12.7 },
    afterChk: { gx: 16.8, gy: 14.8 },
    gates:    { gx: 14.8, gy: 16.8 },
    exitPath: { gx: 6.9,  gy: 11.4 }
  };

  let onZoneClickCb = null;

  function gridToWorld(gx, gy, gz = 0) {
    return {
      x: (gx - gy) * (TW * 0.5),
      y: (gx + gy) * (TH * 0.5) - gz
    };
  }

  function iso(gx, gy, gz = 0) {
    const w = gridToWorld(gx, gy, gz);
    return {
      x: width * 0.5 + (w.x + camX) * zoom,
      y: height * 0.5 + (w.y + camY) * zoom
    };
  }

  function screenToGrid(sx, sy) {
    const wx = (sx - width * 0.5) / zoom - camX;
    const wy = (sy - height * 0.5) / zoom - camY;
    const gx = (wx / (TW * 0.5) + wy / (TH * 0.5)) * 0.5;
    const gy = (wy / (TH * 0.5) - wx / (TW * 0.5)) * 0.5;
    return { gx, gy };
  }

  function focusCamera(presetKey, instant) {
    const p = CAMERA_PRESETS[presetKey] || CAMERA_PRESETS.magasin;
    const w = gridToWorld(p.gx, p.gy, 0);
    targetCamX = -w.x;
    targetCamY = -w.y;
    const responsive = Math.max(0.76, Math.min(1.15, width / 410));
    targetZoom = p.zoom * responsive;
    velX = 0;
    velY = 0;
    if (instant) {
      camX = targetCamX;
      camY = targetCamY;
      zoom = targetZoom;
    }
  }

  // ==================== LOW-LEVEL 3D ISOMETRIC DRAWING PRIMITIVES ====================
  function drawIsoQuad(gx, gy, w, d, z, fill, stroke, lineW) {
    const p0 = iso(gx, gy, z);
    const p1 = iso(gx + w, gy, z);
    const p2 = iso(gx + w, gy + d, z);
    const p3 = iso(gx, gy + d, z);
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = (lineW || 0.9) * Math.max(0.7, zoom);
      ctx.stroke();
    }
  }

  function drawCastShadow(gx, gy, w, d, h) {
    const shiftX = Math.min(1.1, h * 0.014);
    const shiftY = Math.min(0.65, h * 0.008);
    drawIsoQuad(gx + shiftX * 0.45, gy + shiftY * 0.55, w, d, 0.2, 'rgba(65, 44, 24, 0.16)');
  }

  function drawIsoBox(gx, gy, w, d, z0, h, topCol, leftCol, rightCol, strokeCol, castShadow) {
    if (castShadow) drawCastShadow(gx, gy, w, d, h);

    const p0 = iso(gx, gy, z0);
    const p1 = iso(gx + w, gy, z0);
    const p2 = iso(gx + w, gy + d, z0);
    const p3 = iso(gx, gy + d, z0);

    const t0 = iso(gx, gy, z0 + h);
    const t1 = iso(gx + w, gy, z0 + h);
    const t2 = iso(gx + w, gy + d, z0 + h);
    const t3 = iso(gx, gy + d, z0 + h);

    // Front-Left face (along +gx at gy+d)
    ctx.beginPath();
    ctx.moveTo(p3.x, p3.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(t2.x, t2.y);
    ctx.lineTo(t3.x, t3.y);
    ctx.closePath();
    ctx.fillStyle = leftCol;
    ctx.fill();
    if (strokeCol) { ctx.strokeStyle = strokeCol; ctx.lineWidth = 0.85 * Math.max(0.7, zoom); ctx.stroke(); }

    // Front-Right face (along +gy at gx+w)
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(t2.x, t2.y);
    ctx.lineTo(t1.x, t1.y);
    ctx.closePath();
    ctx.fillStyle = rightCol;
    ctx.fill();
    if (strokeCol) { ctx.strokeStyle = strokeCol; ctx.lineWidth = 0.85 * Math.max(0.7, zoom); ctx.stroke(); }

    // Top face
    ctx.beginPath();
    ctx.moveTo(t0.x, t0.y);
    ctx.lineTo(t1.x, t1.y);
    ctx.lineTo(t2.x, t2.y);
    ctx.lineTo(t3.x, t3.y);
    ctx.closePath();
    ctx.fillStyle = topCol;
    ctx.fill();
    if (strokeCol) { ctx.strokeStyle = strokeCol; ctx.lineWidth = 0.85 * Math.max(0.7, zoom); ctx.stroke(); }
  }

  // ==================== SPECIALIZED 3D PROPS (MATCHING 144581_2.JPG) ====================
  function drawTree(gx, gy, scale) {
    const s = (scale || 1) * zoom;
    const base = iso(gx, gy, 0);
    // Ground shadow
    ctx.fillStyle = 'rgba(25, 50, 20, 0.22)';
    ctx.beginPath();
    ctx.ellipse(base.x + 5 * s, base.y + 2 * s, 16 * s, 8 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    // Trunk
    ctx.fillStyle = '#784826';
    ctx.fillRect(base.x - 3 * s, base.y - 16 * s, 6 * s, 16 * s);
    // Layered stylized rounded 3D foliage
    const puffs = [
      { dx: -7, dy: -20, r: 11, col: '#15803d' },
      { dx: 7,  dy: -19, r: 10, col: '#166534' },
      { dx: 0,  dy: -28, r: 13, col: '#22c55e' },
      { dx: -4, dy: -31, r: 7,  col: '#4ade80' }
    ];
    puffs.forEach(pf => {
      ctx.fillStyle = pf.col;
      ctx.beginPath();
      ctx.arc(base.x + pf.dx * s, base.y + pf.dy * s, pf.r * s, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawPottedPlant(gx, gy) {
    const s = zoom;
    drawIsoBox(gx, gy, 0.5, 0.5, 0, 10, '#c87c4b', '#a85f32', '#824622', 'rgba(60,30,10,0.35)', true);
    const p = iso(gx + 0.25, gy + 0.25, 13);
    ctx.fillStyle = '#15803d';
    ctx.beginPath(); ctx.arc(p.x, p.y, 9 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath(); ctx.arc(p.x - 3 * s, p.y - 3 * s, 6.5 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#86efac';
    ctx.beginPath(); ctx.arc(p.x - 2 * s, p.y - 5 * s, 3.5 * s, 0, Math.PI * 2); ctx.fill();
  }

  function drawCar(gx, gy, dir, bodyCol, roofCol, isTruck) {
    const w = dir === 'x' ? (isTruck ? 2.8 : 1.7) : (isTruck ? 1.25 : 1.05);
    const d = dir === 'x' ? (isTruck ? 1.25 : 1.05) : (isTruck ? 2.8 : 1.7);
    if (isTruck) {
      // Cargo box + cab
      drawIsoBox(gx, gy, w * 0.72, d, 3, 24, '#f8fafc', '#e2e8f0', '#cbd5e1', 'rgba(30,41,59,0.4)', true);
      drawIsoBox(gx + w * 0.72, gy + 0.08, w * 0.28, d - 0.16, 3, 18, '#ef4444', '#dc2626', '#991b1b', 'rgba(30,41,59,0.4)', false);
      drawIsoBox(gx + w * 0.85, gy + 0.16, w * 0.16, d - 0.32, 12, 6, '#bae6fd', '#38bdf8', '#0284c7');
      // SUPER U logo on truck side
      const tp = iso(gx + w * 0.35, gy + d, 16);
      ctx.save();
      ctx.fillStyle = '#dc2626';
      ctx.font = `900 ${Math.max(7, Math.round(9 * zoom))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('SUPER U', tp.x, tp.y);
      ctx.restore();
      return;
    }
    // Car chassis
    drawIsoBox(gx, gy, w, d, 2.5, 9, bodyCol, bodyCol, '#1e293b', 'rgba(15,23,42,0.38)', true);
    // Cabin / windows
    const padX = dir === 'x' ? 0.34 : 0.14;
    const padY = dir === 'x' ? 0.14 : 0.34;
    drawIsoBox(gx + padX, gy + padY, w - padX * 2, d - padY * 2, 11.5, 7, roofCol || '#f8fafc', '#7dd3fc', '#38bdf8', 'rgba(15,23,42,0.35)');
  }

  function drawGondola(gx, gy, len, heightLvl, palette, hasTG, label) {
    const h = 21 + Math.min(7, heightLvl - 1) * 2.4;
    const shelves = Math.min(4, 3 + Math.floor((heightLvl - 1) / 3));

    // Soft cast shadow & metallic base kickplate
    drawIsoBox(gx, gy, len, 0.92, 0, 3.5, '#94a3b8', '#64748b', '#475569', 'rgba(30,41,59,0.35)', true);
    // Crisp white supermarket gondola spine & frame
    drawIsoBox(gx, gy, len, 0.92, 3.5, h, '#ffffff', '#e9eef5', '#cbd5e1', 'rgba(71,85,105,0.45)', false);

    // Draw colorful 3D product rows on the visible front-left face (along +gx at gy+0.92)
    const colsPerUnit = 2.4;
    const totalCols = Math.floor(len * colsPerUnit);
    for (let lv = 0; lv < shelves; lv++) {
      const zShelf = 5 + lv * ((h - 3) / shelves);
      // Shelf lip
      drawIsoQuad(gx + 0.05, gy + 0.88, len - 0.1, 0.08, zShelf, '#cbd5e1');
      for (let i = 0; i < totalCols; i++) {
        const px = gx + 0.12 + i * ((len - 0.24) / totalCols);
        const col = palette[(i + lv * 2) % palette.length];
        drawIsoBox(px, gy + 0.64, 0.30, 0.30, zShelf + 0.6, 3.8, col, col, 'rgba(0,0,0,0.22)');
      }
    }

    // Iconic Red Shopping Cart End-Cap (Tête de Gondole facing bottom-right +gx)
    if (hasTG) {
      drawIsoBox(gx + len, gy + 0.05, 0.32, 0.82, 0, h + 1.5, '#f8fafc', '#e2e8f0', '#cbd5e1', 'rgba(71,85,105,0.4)');
      // Mini products on end-cap
      for (let lv = 0; lv < 3; lv++) {
        const z = 5 + lv * 6.5;
        drawIsoBox(gx + len + 0.18, gy + 0.18, 0.16, 0.56, z, 3.6, palette[lv % palette.length], palette[(lv + 1) % palette.length], '#b91c1c');
      }
      // Red square cart promo header on top of end-cap (exact 144581_2.jpg look!)
      const sp = iso(gx + len + 0.16, gy + 0.45, h + 10);
      const s = zoom;
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.roundRect(sp.x - 10 * s, sp.y - 8 * s, 20 * s, 14 * s, 3 * s);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4 * s;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.max(8, Math.round(9 * s))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('🛒', sp.x, sp.y + 2 * s);
    }
  }

  function drawFruitsStall(gx, gy, len, flLvl) {
    const h = 11 + Math.min(5, flLvl - 1) * 0.8;
    // White back display wall with Apple, Banana & Broccoli picture frames (exact 144581_2.jpg!)
    drawIsoBox(gx, gy - 0.15, len, 0.25, 0, 29, '#f8fafc', '#e5dec9', '#d6cbb0', 'rgba(90,65,40,0.35)', true);
    const icons = ['🍎', '🍌', '🥦', '🍊'];
    for (let i = 0; i < 4; i++) {
      const ip = iso(gx + 0.7 + i * (len / 4), gy + 0.1, 22);
      const s = zoom;
      ctx.fillStyle = '#fffbeb';
      ctx.beginPath();
      ctx.roundRect(ip.x - 10 * s, ip.y - 9 * s, 20 * s, 16 * s, 3 * s);
      ctx.fill();
      ctx.strokeStyle = '#d4a853';
      ctx.lineWidth = 1.2 * s;
      ctx.stroke();
      ctx.font = `${Math.max(9, Math.round(11 * s))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(icons[i], ip.x, ip.y + 3 * s);
    }
    // Wooden crates overflowing with colorful produce
    const fruitCols = [
      ['#ef4444', '#dc2626'],
      ['#f97316', '#ea580c'],
      ['#facc15', '#eab308'],
      ['#22c55e', '#16a34a'],
      ['#84cc16', '#65a30d']
    ];
    const bins = 5;
    const bw = (len - 0.2) / bins;
    for (let i = 0; i < bins; i++) {
      const bx = gx + 0.1 + i * bw;
      drawIsoBox(bx, gy + 0.15, bw - 0.08, 1.15, 0, h, '#c98842', '#a8692c', '#7c4a1c', 'rgba(65,35,10,0.4)', true);
      // Produce mounds on top
      const [c1, c2] = fruitCols[i % fruitCols.length];
      drawIsoBox(bx + 0.08, gy + 0.24, bw - 0.24, 0.45, h, 3.2, c1, c2, c2);
      drawIsoBox(bx + 0.08, gy + 0.74, bw - 0.24, 0.44, h - 1.2, 3.0, c2, c1, c2);
    }
  }

  function drawTradCounter(gx, gy, w, d, accentCol, topTint, icon, label, vitrineLvl) {
    const h = 15 + Math.min(5, vitrineLvl - 1) * 0.9;
    // Counter base
    drawIsoBox(gx, gy, w, d, 0, 10, '#f8fafc', accentCol, '#1e293b', 'rgba(15,23,42,0.35)', true);
    // Glass showcase top
    drawIsoBox(gx + 0.06, gy + 0.06, w - 0.12, d - 0.12, 10, h - 10, topTint, 'rgba(224,242,254,0.72)', 'rgba(186,230,253,0.58)', 'rgba(255,255,255,0.8)');
    // Label badge
    const p = iso(gx + w * 0.5, gy + d * 0.5, h + 9);
    const s = zoom;
    ctx.font = `900 ${Math.max(8, Math.round(9.5 * s))}px sans-serif`;
    ctx.textAlign = 'center';
    const txt = `${icon} ${label}`;
    const tw = ctx.measureText(txt).width + 10 * s;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.beginPath();
    ctx.roundRect(p.x - tw * 0.5, p.y - 9 * s, tw, 13 * s, 5 * s);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(txt, p.x, p.y + 1 * s);
  }

  function drawCheckoutLane(gx, gy, lenLvl, speedLvl, isOpen, sigLvl) {
    const beltLen = 2.0 + Math.min(6, lenLvl - 1) * 0.14;
    // Blue & white contoured checkout counter (exact 144581_2.jpg palette!)
    drawIsoBox(gx, gy, beltLen, 0.96, 0, 11, '#f8fafc', '#2563eb', '#1d4ed8', 'rgba(15,23,42,0.4)', true);
    // Dark rubber conveyor belt
    drawIsoQuad(gx + 0.16, gy + 0.18, beltLen - 0.72, 0.58, 11.4, '#334155', '#1e293b');
    // Groceries gliding along the conveyor belt
    if (isOpen) {
      const items = 2 + Math.floor(lenLvl / 3);
      const cols = ['#ef4444', '#facc15', '#22c55e', '#f97316'];
      for (let i = 0; i < items; i++) {
        const t = (conveyorPhase * (0.55 + speedLvl * 0.14) + i / items) % 1;
        const ix = gx + 0.22 + t * (beltLen - 0.95);
        drawIsoBox(ix, gy + 0.34, 0.22, 0.22, 11.5, 2.8, cols[i % cols.length], cols[(i + 1) % cols.length], '#451a03');
      }
    }
    // Cashier terminal & angled black monitor
    drawIsoBox(gx + beltLen - 0.48, gy + 0.12, 0.36, 0.40, 11, 9, '#334155', '#1e293b', '#0f172a', 'rgba(255,255,255,0.2)');
    drawIsoBox(gx + beltLen - 0.44, gy + 0.18, 0.26, 0.28, 20, 4.5, '#0ea5e9', '#1e293b', '#0f172a');
    // Open / Closed LED signal beacon
    const bp = iso(gx + beltLen - 0.28, gy + 0.32, 29 + sigLvl * 0.4);
    const s = zoom;
    ctx.fillStyle = isOpen ? 'rgba(34, 197, 94, 0.35)' : 'rgba(239, 68, 68, 0.35)';
    ctx.beginPath(); ctx.arc(bp.x, bp.y, (6.5 + sigLvl * 0.35) * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = isOpen ? '#22c55e' : '#ef4444';
    ctx.beginPath(); ctx.arc(bp.x, bp.y, 3.6 * s, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2 * s; ctx.stroke();
  }

  function drawFrontFacadeAndSign(state) {
    const signLvl = state.upgrades.ext_enseigne || 1;
    const doorOpen = shoppers.some(sh => Math.hypot(sh.gx - 6.0, sh.gy - 10.2) < 1.8);

    // Left wall pillar
    drawIsoBox(5.55, 5.5, 0.42, 2.2, 0, 32, '#f5e6cf', '#e2caa7', '#c7ae8b', 'rgba(90,65,40,0.35)', true);
    // Right wall pillar
    drawIsoBox(5.55, 13.0, 0.42, 4.8, 0, 32, '#f5e6cf', '#e2caa7', '#c7ae8b', 'rgba(90,65,40,0.35)', true);
    // Header lintel above glass entrance
    drawIsoBox(5.55, 7.7, 0.42, 5.3, 22, 10, '#f5e6cf', '#e2caa7', '#c7ae8b', 'rgba(90,65,40,0.35)');
    // Glass entrance panels (animate open when customers cross!)
    const slide = doorOpen ? 0.85 : 0;
    drawIsoBox(5.65, 7.75, 0.2, 2.5 - slide, 0, 22, '#bae6fd', 'rgba(56,189,248,0.52)', 'rgba(14,165,233,0.45)', '#e0f2fe');
    drawIsoBox(5.65, 10.45 + slide, 0.2, 2.5 - slide, 0, 22, '#bae6fd', 'rgba(56,189,248,0.52)', 'rgba(14,165,233,0.45)', '#e0f2fe');

    // Evolving Iconic Red "SuperMarket" Sign (grows & glows as ext_enseigne upgrades!)
    const signSpan = 5.4 + Math.min(2.8, (signLvl - 1) * 0.3);
    const signY0 = 10.3 - signSpan * 0.5;
    const signH = 12 + Math.min(6, (signLvl - 1) * 0.65);

    if (signLvl >= 4) {
      const gp = iso(6.1, 10.3, 29);
      const pulse = 0.78 + 0.22 * Math.sin(animTime * 4);
      const rad = ctx.createRadialGradient(gp.x, gp.y, 4, gp.x, gp.y, (46 + signLvl * 6) * zoom);
      rad.addColorStop(0, `rgba(255, 75, 65, ${0.42 * pulse})`);
      rad.addColorStop(1, 'rgba(255, 75, 65, 0)');
      ctx.fillStyle = rad;
      ctx.beginPath(); ctx.arc(gp.x, gp.y, (46 + signLvl * 6) * zoom, 0, Math.PI * 2); ctx.fill();
    }

    drawIsoBox(5.85, signY0, 0.36, signSpan, 23, signH, '#f87171', '#b91c1c', '#dc2626', '#ffffff');

    // Rotated isometric "🛒 SuperMarket" lettering right on the red sign face!
    const sp = iso(6.26, 10.3, 23 + signH * 0.48);
    ctx.save();
    ctx.translate(sp.x, sp.y);
    ctx.rotate(-0.4636); // exact -atan(0.5) isometric alignment!
    ctx.font = `900 ${Math.max(10, Math.round((13 + signLvl * 0.45) * zoom))}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillText(signLvl >= 7 ? '★ 🛒 SuperMarket U ★' : '🛒 SuperMarket', 1, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(signLvl >= 7 ? '★ 🛒 SuperMarket U ★' : '🛒 SuperMarket', 0, 0);
    ctx.restore();
  }

  // ==================== ARTICULATED 3D-STYLED PEOPLE ====================
  function drawPerson(p) {
    const s = zoom;
    const pos = iso(p.gx, p.gy, 0);
    const walkPhase = p.moving ? Math.sin(animTime * 10 + p.seed) : 0;
    const bob = p.moving ? Math.abs(Math.sin(animTime * 10 + p.seed)) * 1.8 * s : 0;

    // Ground contact shadow
    ctx.fillStyle = 'rgba(30, 22, 14, 0.28)';
    ctx.beginPath();
    ctx.ellipse(pos.x, pos.y + 1 * s, 8.5 * s, 4.4 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Optional equipment pushed in front (yellow pallet jack, steel box trolley, or shopping cart!)
    if (p.prop === 'pallet') {
      drawIsoBox(p.gx + 0.45, p.gy + 0.15, 0.72, 0.56, 1.5, 2.5, '#facc15', '#eab308', '#ca8a04');
      drawIsoBox(p.gx + 0.48, p.gy + 0.18, 0.62, 0.48, 4, 9.5, '#d99b52', '#b87a35', '#8f5a20', 'rgba(65,35,10,0.4)');
    } else if (p.prop === 'trolley') {
      drawIsoBox(p.gx + 0.42, p.gy + 0.1, 0.65, 0.45, 2, 2.5, '#cbd5e1', '#94a3b8', '#64748b');
      drawIsoBox(p.gx + 0.45, p.gy + 0.12, 0.55, 0.38, 4.5, 9, '#d99b52', '#b87a35', '#8f5a20', 'rgba(65,35,10,0.4)');
    } else if (p.prop === 'cart') {
      drawIsoBox(p.gx + 0.32, p.gy + 0.12, 0.45, 0.34, 3, 6.5, 'rgba(226,232,240,0.85)', '#cbd5e1', '#ef4444', '#64748b');
    }

    // Articulated striding legs
    ctx.fillStyle = p.isStaff ? '#1e3a8a' : '#334155';
    ctx.beginPath();
    ctx.roundRect(pos.x - 4.2 * s, pos.y - (10 - walkPhase * 2.4) * s, 3.3 * s, 10 * s, 1.6 * s);
    ctx.roundRect(pos.x + 1.0 * s, pos.y - (10 + walkPhase * 2.4) * s, 3.3 * s, 10 * s, 1.6 * s);
    ctx.fill();

    // Torso (blue overalls over sky shirt for staff, varied vibrant jackets for shoppers, orange vest for Manu)
    ctx.fillStyle = p.isManu ? '#f97316' : (p.isStaff ? '#60a5fa' : p.shirtCol);
    ctx.beginPath();
    ctx.roundRect(pos.x - 6.2 * s, pos.y - 22 * s - bob, 12.4 * s, 13 * s, 4 * s);
    ctx.fill();
    ctx.strokeStyle = 'rgba(15,23,42,0.35)';
    ctx.lineWidth = 1.1 * s;
    ctx.stroke();

    if (p.isStaff && !p.isManu) {
      // Iconic blue SuperMarket overalls bib from 144581_2.jpg
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(pos.x - 4.2 * s, pos.y - 19 * s - bob, 8.4 * s, 9.5 * s);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(pos.x - 3.5 * s, pos.y - 19 * s - bob, 1.5 * s, 1.5 * s);
      ctx.fillRect(pos.x + 2.0 * s, pos.y - 19 * s - bob, 1.5 * s, 1.5 * s);
    }
    if (p.isManu) {
      // High-vis reflective stripes
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(pos.x - 5.5 * s, pos.y - 14 * s - bob, 11 * s, 2 * s);
    }

    // Swinging arms
    ctx.fillStyle = p.isStaff ? '#93c5fd' : p.shirtCol;
    ctx.beginPath();
    ctx.roundRect(pos.x - 8.2 * s, pos.y - (20 + walkPhase * 1.5) * s - bob, 2.5 * s, 8.5 * s, 1.2 * s);
    ctx.roundRect(pos.x + 5.7 * s, pos.y - (20 - walkPhase * 1.5) * s - bob, 2.5 * s, 8.5 * s, 1.2 * s);
    ctx.fill();

    // Carrying cardboard box in hands
    if (p.prop === 'box') {
      ctx.fillStyle = '#d99b52';
      ctx.strokeStyle = '#784418';
      ctx.lineWidth = 1 * s;
      ctx.fillRect(pos.x - 5 * s, pos.y - 18 * s - bob, 10 * s, 7 * s);
      ctx.strokeRect(pos.x - 5 * s, pos.y - 18 * s - bob, 10 * s, 7 * s);
    }

    // Head with soft shading
    ctx.fillStyle = '#fbd6b6';
    ctx.beginPath();
    ctx.arc(pos.x, pos.y - 26.8 * s - bob, 5.4 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,50,25,0.35)';
    ctx.lineWidth = 1 * s;
    ctx.stroke();

    // Cap / Hard Hat / Hair
    if (p.isManu) {
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.arc(pos.x, pos.y - 28.5 * s - bob, 5.8 * s, Math.PI, 0); ctx.fill();
      ctx.fillRect(pos.x - 6.8 * s, pos.y - 29 * s - bob, 13.6 * s, 2.2 * s);
    } else if (p.isStaff) {
      ctx.fillStyle = '#1d4ed8';
      ctx.beginPath(); ctx.arc(pos.x, pos.y - 28.4 * s - bob, 5.6 * s, Math.PI, 0); ctx.fill();
      ctx.fillRect(pos.x - 2 * s, pos.y - 29 * s - bob, 8.5 * s, 2 * s);
    } else {
      ctx.fillStyle = p.hairCol || '#4a3222';
      ctx.beginPath(); ctx.arc(pos.x, pos.y - 28.4 * s - bob, 5.4 * s, Math.PI * 0.92, Math.PI * 0.08); ctx.fill();
    }

    // Floating badge only for Manu or selected staff when zoomed in
    if (p.label) {
      ctx.font = `900 ${Math.max(8.5, Math.round(9.5 * s))}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      const w = ctx.measureText(p.label).width + 10 * s;
      ctx.fillStyle = 'rgba(10, 24, 52, 0.86)';
      ctx.beginPath();
      ctx.roundRect(pos.x - w * 0.5, pos.y - 47 * s - bob, w, 13.5 * s, 5 * s);
      ctx.fill();
      ctx.strokeStyle = p.isManu ? '#fde047' : '#7dd3fc';
      ctx.lineWidth = 1 * s;
      ctx.stroke();
      ctx.fillStyle = p.isManu ? '#fde047' : '#ffffff';
      ctx.fillText(p.label, pos.x, pos.y - 37 * s - bob);
    }
  }

  // ==================== ENTITY AI & MOVEMENT ====================
  function syncEntities(state, dt) {
    const phase = window.GameSim.getPhase(state.timeMin);

    // 1. Sync active employees in their real departments
    const activeEmps = window.GAME_DATA.EMPLOYEES.filter(e => state.employees[e.id]?.owned && state.employees[e.id]?.assignedDept);
    while (workers.length < activeEmps.length) {
      workers.push({ gx: 10, gy: 10, tx: 10, ty: 10, wait: 0, seed: Math.random() * 10 });
    }
    workers.length = activeEmps.length;

    activeEmps.forEach((empDef, idx) => {
      const w = workers[idx];
      const deptId = state.employees[empDef.id].assignedDept;
      const anchor = DEPT_ANCHORS[deptId] || DEPT_ANCHORS.epicerie;
      w.name = empDef.name;
      w.dept = deptId;
      w.prop = anchor.role === 'pallet' ? 'pallet' : (anchor.role === 'trolley' ? 'trolley' : (anchor.role === 'box' ? 'box' : null));

      if (anchor.role === 'cashier') {
        const laneIdx = idx % 3;
        w.tx = 16.5;
        w.ty = 9.0 + laneIdx * 1.55;
        const dx = w.tx - w.gx, dy = w.ty - w.gy;
        const d = Math.hypot(dx, dy);
        if (d > 0.08) {
          w.gx += (dx / d) * dt * 2.2;
          w.gy += (dy / d) * dt * 2.2;
          w.moving = true;
        } else {
          w.moving = false;
        }
      } else {
        const dx = w.tx - w.gx, dy = w.ty - w.gy;
        const d = Math.hypot(dx, dy);
        if (d > 0.14) {
          w.gx += (dx / d) * dt * 1.55;
          w.gy += (dy / d) * dt * 1.55;
          w.moving = true;
        } else {
          w.moving = false;
          w.wait -= dt;
          if (w.wait <= 0) {
            // Walk along their department's aisle / zone
            if (deptId === 'reserve') {
              w.tx = 7.4 + Math.random() * 5.2;
              w.ty = 2.6 + Math.random() * 2.0;
            } else if (deptId === 'drive') {
              w.tx = 15.2 + Math.random() * 4.4;
              w.ty = 2.2 + Math.random() * 2.4;
            } else if (deptId === 'fruits_legumes') {
              w.tx = 7.8 + Math.random() * 5.0;
              w.ty = 7.9 + Math.random() * 0.4;
            } else {
              w.tx = anchor.gx + (Math.random() - 0.5) * 2.4;
              w.ty = anchor.gy + (Math.random() - 0.5) * 0.4;
            }
            w.wait = 1.6 + Math.random() * 2.4;
          }
        }
      }
    });

    // 2. Sync Customers walking from Parking -> Entrance -> Aisles -> Checkouts -> Exit -> Parking
    const desiredShoppers = phase === 'OPEN'
      ? Math.min(18, 5 + Math.floor(state.storeLevel * 1.1) + Math.floor((state.upgrades.ext_parking_clients || 1) * 0.6))
      : 0;

    if (shoppers.length < desiredShoppers && Math.random() < dt * 1.8) {
      const startNode = Math.random() < 0.5 ? WALK_NODES.park1 : WALK_NODES.park2;
      const aisleChoices = [
        [WALK_NODES.westTop, WALK_NODES.aisle1M, WALK_NODES.eastTop],
        [WALK_NODES.westMid1, WALK_NODES.aisle2M, WALK_NODES.eastMid1],
        [WALK_NODES.westMid2, WALK_NODES.aisle3M, WALK_NODES.eastMid2],
        [WALK_NODES.westBot, WALK_NODES.aisle4M, WALK_NODES.eastBot],
        [WALK_NODES.westTop, WALK_NODES.eastTop, WALK_NODES.trad1]
      ];
      const route = aisleChoices[Math.floor(Math.random() * aisleChoices.length)];
      const chkChoices = [WALK_NODES.chk1, WALK_NODES.chk2, WALK_NODES.chk3];
      const chk = chkChoices[Math.floor(Math.random() * chkChoices.length)];
      const shirts = ['#ef4444', '#8b5cf6', '#10b981', '#f97316', '#ec4899', '#06b6d4', '#eab308', '#14b8a6'];
      const hairs = ['#2b170b', '#78350f', '#b45309', '#1e293b', '#92400e'];

      shoppers.push({
        gx: startNode.gx + (Math.random() - 0.5) * 0.8,
        gy: startNode.gy + (Math.random() - 0.5) * 0.8,
        path: [WALK_NODES.cross, WALK_NODES.doorOut, WALK_NODES.doorIn, ...route, chk, WALK_NODES.afterChk, WALK_NODES.gates, WALK_NODES.exitPath, WALK_NODES.doorOut, startNode],
        stepIdx: 0,
        wait: 0,
        hasCart: false,
        shirtCol: shirts[Math.floor(Math.random() * shirts.length)],
        hairCol: hairs[Math.floor(Math.random() * hairs.length)],
        seed: Math.random() * 10
      });
    }

    for (let i = shoppers.length - 1; i >= 0; i--) {
      const sh = shoppers[i];
      if (sh.wait > 0) {
        sh.wait -= dt;
        sh.moving = false;
        continue;
      }
      const target = sh.path[sh.stepIdx];
      if (!target) {
        shoppers.splice(i, 1);
        continue;
      }
      const dx = target.gx - sh.gx, dy = target.gy - sh.gy;
      const d = Math.hypot(dx, dy);
      if (d > 0.14) {
        sh.gx += (dx / d) * dt * 1.95;
        sh.gy += (dy / d) * dt * 1.95;
        sh.moving = true;
      } else {
        sh.moving = false;
        if (sh.stepIdx === 2) sh.hasCart = true; // Grabbed cart inside entrance
        if (sh.stepIdx === sh.path.length - 3) sh.hasCart = false; // Left cart near exit
        if (sh.stepIdx >= 3 && sh.stepIdx <= 6) sh.wait = 0.8 + Math.random() * 1.5;
        sh.stepIdx++;
        if (phase !== 'OPEN' && sh.stepIdx < sh.path.length - 2) {
          sh.stepIdx = sh.path.length - 2; // Head out at closing time
        }
      }
    }

    // 3. Passing cars on the exterior road
    if (roadCars.length < 2 && Math.random() < dt * 0.35) {
      const cols = ['#ef4444', '#3b82f6', '#eab308', '#10b981', '#e2e8f0'];
      roadCars.push({
        gx: -4.8,
        gy: -5.0,
        speed: 3.4 + Math.random() * 1.4,
        col: cols[Math.floor(Math.random() * cols.length)]
      });
    }
    for (let i = roadCars.length - 1; i >= 0; i--) {
      roadCars[i].gy += dt * roadCars[i].speed;
      if (roadCars[i].gy > 24) roadCars.splice(i, 1);
    }

    // 4. Manu sparks on active construction site
    if (state.manuQueue.length > 0 && Math.random() < dt * 7) {
      const job = state.manuQueue[0];
      const pt = DEPT_ANCHORS[job.dept] || { gx: 10, gy: 10 };
      sparks.push({ gx: pt.gx, gy: pt.gy, z: 22, vx: (Math.random() - 0.5) * 1.8, vy: (Math.random() - 0.5) * 1.8, vz: 18 + Math.random() * 14, life: 0.55 });
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.gx += sp.vx * dt; sp.gy += sp.vy * dt; sp.z += sp.vz * dt; sp.vz -= 55 * dt;
      sp.life -= dt;
      if (sp.life <= 0) sparks.splice(i, 1);
    }

    // 5. Floating sale texts (+XX €)
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.life -= dt;
      ft.z += dt * 22;
      if (ft.life <= 0) floatTexts.splice(i, 1);
    }
  }

  // ==================== MAIN RENDER FRAME ====================
  function render(dt) {
    if (!ctx) return;
    const state = window.GameState.get();
    const phase = window.GameSim.getPhase(state.timeMin);

    // Smooth camera lerp & inertia
    if (pointers.size === 0) {
      targetCamX += velX;
      targetCamY += velY;
      velX *= 0.88;
      velY *= 0.88;
      // Gentle world bounds clamp so user can inspect Parking, Reserve, Drive, Store & Staff space seamlessly
      targetCamX = Math.max(-520, Math.min(540, targetCamX));
      targetCamY = Math.max(-540, Math.min(80, targetCamY));
    }
    camX += (targetCamX - camX) * Math.min(1, dt * 10);
    camY += (targetCamY - camY) * Math.min(1, dt * 10);
    zoom += (targetZoom - zoom) * Math.min(1, dt * 10);

    const simDt = state.paused ? 0 : dt * Math.min(2.5, state.speedMult);
    animTime += dt;
    conveyorPhase += simDt * 0.6;
    syncEntities(state, simDt);

    // 1. Seamless surrounding lush grass backdrop (NO cut edges ever!)
    ctx.fillStyle = '#5eb85d';
    ctx.fillRect(0, 0, width, height);

    // Soft alternating grass lawn bands for depth
    drawIsoQuad(-14, -12, 46, 44, -2, '#69c264');
    drawIsoQuad(-8, -6, 34, 32, -1.8, '#5eb55b');

    // 2. Exterior Road (West side of Parking)
    drawIsoQuad(-6.0, -8, 2.4, 34, -1.2, '#475569', '#334155');
    for (let y = -6; y < 24; y += 2.2) {
      drawIsoQuad(-4.9, y, 0.16, 1.1, -1.1, '#f8fafc');
    }

    // 3. Parking Clients & Parking Personnel (North-West of Store)
    const parkLvl = state.upgrades.ext_parking_clients || 1;
    const parkPersoLvl = state.upgrades.ext_parking_perso || 1;
    const asphaltClients = parkLvl >= 5 ? '#4c5f7a' : '#64748b';
    const asphaltPerso = parkPersoLvl >= 4 ? '#526580' : '#6b7b92';

    // Parking Clients lot
    drawIsoQuad(-3.2, 4.0, 8.5, 12.2, -0.8, asphaltClients, '#334155', 1.4);
    // Parking bay lines (Clients)
    for (let y = 4.6; y <= 15.2; y += 1.75) {
      drawIsoQuad(-2.8, y, 2.5, 0.12, -0.6, '#f8fafc');
      drawIsoQuad(1.8, y, 2.4, 0.12, -0.6, '#f8fafc');
    }
    // Zebra crosswalk to store glass doors
    for (let i = 0; i < 4; i++) {
      drawIsoQuad(4.45, 9.1 + i * 0.58, 0.9, 0.28, -0.5, '#f8fafc');
    }
    // Sidewalk apron in front of store
    drawIsoQuad(5.2, 4.0, 0.9, 13.8, -0.3, '#e2d7c5', '#bfb29c');

    // Parking Personnel lot (above clients parking)
    drawIsoQuad(-3.2, -0.2, 8.5, 3.8, -0.8, asphaltPerso, '#334155', 1.4);
    for (let x = -2.4; x <= 4.2; x += 1.65) {
      drawIsoQuad(x, 0.2, 0.12, 2.0, -0.6, '#fde047');
    }

    // 4. Main Supermarket Floor (exact warm cream/beige tiles of 144581_2.jpg!)
    const floorLvl = (state.upgrades.ren_sol_global || 1) * 2;
    const tileA = floorLvl >= 4 ? '#fdf1e0' : '#f8e6ce';
    const tileB = floorLvl >= 4 ? '#f6e4cb' : '#eed8bc';
    drawIsoQuad(5.9, 5.6, 14.8, 12.6, 0, tileA, '#bfa584', 1.5);
    for (let gx = 6; gx < 20; gx++) {
      for (let gy = 6; gy < 18; gy++) {
        if ((gx + gy) % 2 === 0) {
          drawIsoQuad(gx, gy, 1, 1, 0.05, tileB, 'rgba(180, 136, 92, 0.14)', 0.6);
        }
      }
    }
    // Warm sunlit beams falling through entrance glass doors
    drawIsoQuad(6.0, 7.8, 3.2, 5.0, 0.15, 'rgba(255, 248, 220, 0.22)');

    // 5. Reserve Concrete Floor + Cour de Stockage + Loading Dock (North-East)
    const resExt = Math.min(1.6, ((state.upgrades.res_agrandissement || 1) - 1) * 0.2);
    drawIsoQuad(6.0, 0.4 - resExt * 0.4, 8.0 + resExt, 5.2 + resExt * 0.4, 0, '#d4cdc3', '#8c8479', 1.4);
    // Cour de stockage & Quai asphalt
    drawIsoQuad(14.0, -0.6, 3.6, 4.4, -0.5, '#64748b', '#475569');

    // 6. Zone Drive Pavement & Pickup Lanes (Far East)
    drawIsoQuad(14.4, 0.4, 6.4, 5.2, -0.3, '#cbd5e1', '#64748b', 1.2);
    drawIsoQuad(15.0, 1.4, 5.2, 1.4, -0.2, '#475569');
    drawIsoQuad(15.0, 3.4, 5.2, 1.4, -0.2, '#475569');

    // 7. Espace Employés Floor (Warm wood lounge South-East)
    drawIsoQuad(17.6, 14.4, 3.4, 3.8, 0.08, '#ebd2b0', '#b45309', 1.2);

    // 8. Back Perimeter Walls of Reserve & Store (cutaway architectural style from 144581_2.jpg)
    drawIsoBox(5.9, 0.2, 8.1, 0.3, 0, 31, '#f1e3ce', '#d5c0a0', '#bfa784', 'rgba(90,65,40,0.35)');
    drawIsoBox(5.9, 0.2, 0.3, 5.4, 0, 31, '#f1e3ce', '#d5c0a0', '#bfa784', 'rgba(90,65,40,0.35)');
    // Dividing wall between Reserve and Sales Floor (with wide doorway for pallet jack!)
    drawIsoBox(6.0, 5.45, 3.8, 0.32, 0, 29, '#f1e3ce', '#d9c4a6', '#c2aa88', 'rgba(90,65,40,0.35)', true);
    drawIsoBox(11.8, 5.45, 8.9, 0.32, 0, 29, '#f1e3ce', '#d9c4a6', '#c2aa88', 'rgba(90,65,40,0.35)', true);
    // Low cutaway front-right border wall with red accent trim (bottom-right of 144581_2.jpg!)
    drawIsoBox(16.6, 18.0, 4.2, 0.32, 0, 12, '#e2e8f0', '#dc2626', '#991b1b', 'rgba(30,41,59,0.4)');

    // ==================== DEPTH-SORTED 3D OBJECTS & ANIMATED PEOPLE ====================
    const renderList = [];
    const pushObj = (depth, fn) => renderList.push({ depth, fn });

    // Front Facade & Red "SuperMarket" Sign
    pushObj(5.9 + 10.3, () => drawFrontFacadeAndSign(state));

    // Trees & Landscaping around Parking & Perimeter
    [
      [-3.8, 3.5, 1.05], [-3.8, 10.5, 1.1], [-3.8, 16.5, 1.0],
      [1.2, 16.8, 1.15], [4.2, 17.2, 0.95], [5.2, -0.8, 1.05],
      [13.4, -0.8, 1.0], [21.2, 4.5, 1.1], [21.6, 12.2, 1.05]
    ].forEach(([tx, ty, ts]) => pushObj(tx + ty, () => drawTree(tx, ty, ts)));

    // Exterior Abris Caddies on Parking (scales with ext_abris_caddies!)
    const abrisCount = Math.min(3, 1 + Math.floor((state.upgrades.ext_abris_caddies || 1) / 3));
    for (let a = 0; a < abrisCount; a++) {
      const ay = 5.0 + a * 4.2;
      pushObj(4.2 + ay, () => {
        drawIsoBox(3.7, ay, 1.1, 1.2, 0, 11, 'rgba(186,230,253,0.75)', 'rgba(14,165,233,0.45)', 'rgba(2,132,199,0.55)', '#38bdf8', true);
        drawIsoBox(3.85, ay + 0.2, 0.75, 0.4, 0, 5, '#e2e8f0', '#94a3b8', '#ef4444');
      });
    }

    // Parked Cars in Parking Clients
    const carCols = [['#ef4444','#fecaca'], ['#2563eb','#dbeafe'], ['#f59e0b','#fef3c7'], ['#10b981','#d1fae5'], ['#e2e8f0','#ffffff'], ['#8b5cf6','#ede9fe']];
    const clientCars = phase === 'OPEN' ? Math.min(6, 2 + Math.floor(parkLvl / 2)) : 1;
    for (let c = 0; c < clientCars; c++) {
      const cx = c % 2 === 0 ? -2.4 : 2.0;
      const cy = 5.0 + Math.floor(c / 2) * 3.5;
      const [bc, rc] = carCols[c % carCols.length];
      pushObj(cx + cy + 1.2, () => drawCar(cx, cy, 'x', bc, rc, false));
    }
    // Parked Staff Cars in Parking Personnel (present from 03:00!)
    const staffCars = Math.min(4, 1 + Math.floor(window.GameState.getOwnedEmployeeCount() / 2));
    for (let c = 0; c < staffCars; c++) {
      const cx = -2.1 + c * 1.65;
      const [bc, rc] = carCols[(c + 2) % carCols.length];
      pushObj(cx + 1.2, () => drawCar(cx, 0.4, 'y', bc, rc, false));
    }
    // Passing Road Cars
    roadCars.forEach(rc => pushObj(rc.gx + rc.gy + 1, () => drawCar(rc.gx, rc.gy, 'y', rc.col, '#f8fafc', false)));

    // Reserve Pallet Racks & Cardboard Boxes (scales with res_racks!)
    const rackLvl = state.upgrades.res_racks || 1;
    const rackH = 14 + Math.min(10, rackLvl * 1.4);
    for (let r = 0; r < 3; r++) {
      const rx = 6.6 + r * 2.2;
      pushObj(rx + 1.6, () => {
        drawIsoBox(rx, 0.7, 1.75, 1.0, 0, rackH, '#d99b52', '#b87a35', '#8c561e', 'rgba(65,35,10,0.45)', true);
        // Steel rack uprights
        drawIsoBox(rx, 0.7, 0.14, 1.0, 0, rackH + 3, '#64748b', '#475569', '#334155');
        drawIsoBox(rx + 1.62, 0.7, 0.14, 1.0, 0, rackH + 3, '#64748b', '#475569', '#334155');
      });
    }
    // Delivery Truck at Loading Dock (Quai de chargement)
    pushObj(14.6 + 1.6, () => drawCar(13.8, 0.8, 'x', '#f8fafc', '#ffffff', true));

    // Drive Canopy & Drive Pickup Car (Zone Drive)
    const drvLvl = state.upgrades.drv_surface || 1;
    pushObj(17.5 + 2.8, () => {
      // Support pillars
      drawIsoBox(15.2, 1.2, 0.25, 0.25, 0, 24, '#e2e8f0', '#94a3b8', '#64748b');
      drawIsoBox(19.8, 1.2, 0.25, 0.25, 0, 24, '#e2e8f0', '#94a3b8', '#64748b');
      drawIsoBox(15.2, 4.6, 0.25, 0.25, 0, 24, '#e2e8f0', '#94a3b8', '#64748b');
      drawIsoBox(19.8, 4.6, 0.25, 0.25, 0, 24, '#e2e8f0', '#94a3b8', '#64748b');
      // Drive car under canopy
      drawCar(16.6, 3.55, 'x', '#10b981', '#ecfdf5', false);
      // Green Drive roof canopy
      drawIsoBox(15.0, 1.0, 5.2, 4.0, 24, 3.5, '#10b981', '#059669', '#047857', '#d1fae5');
      const dp = iso(17.6, 3.0, 31);
      ctx.font = `900 ${Math.max(9, Math.round(11 * zoom))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`🚚 DRIVE U • Niv.${drvLvl}`, dp.x, dp.y);
    });

    // Fruits & Légumes Wooden Market Stalls
    pushObj(10.2 + 7.2, () => drawFruitsStall(7.4, 6.2, 5.6, state.upgrades.fl_etalage || 1));

    // 5 Traditional Counters (Boulangerie, Boucherie, Charcuterie, Fromagerie, Poissonnerie)
    pushObj(15.0 + 7.0, () => drawTradCounter(13.8, 6.1, 2.4, 1.0, '#d97706', '#fef3c7', '🥖', 'Boulangerie', state.upgrades.trad_boulangerie_vitrine || 1));
    pushObj(17.8 + 7.0, () => drawTradCounter(16.6, 6.1, 2.5, 1.0, '#dc2626', '#fee2e2', '🥩', 'Boucherie', state.upgrades.trad_boucherie_vitrine || 1));
    pushObj(19.6 + 9.2, () => drawTradCounter(19.1, 8.2, 1.0, 1.8, '#b91c1c', '#fecaca', '🍖', 'Charcuterie', state.upgrades.trad_charcuterie_vitrine || 1));
    pushObj(19.6 + 11.4, () => drawTradCounter(19.1, 10.4, 1.0, 1.8, '#ca8a04', '#fef9c3', '🧀', 'Fromagerie', state.upgrades.trad_fromagerie_vitrine || 1));
    pushObj(19.6 + 13.6, () => drawTradCounter(19.1, 12.6, 1.0, 1.8, '#0891b2', '#cffafe', '🐟', 'Poissonnerie', state.upgrades.trad_poissonnerie_vitrine || 1));

    // Frais Refrigerated Wall (Left side of Store)
    pushObj(7.0 + 13.4, () => drawTradCounter(6.2, 12.2, 0.95, 2.4, '#0284c7', '#bae6fd', '❄️', 'Frais', state.upgrades.frais_frigo || 1));
    pushObj(7.0 + 16.2, () => drawTradCounter(6.2, 15.0, 0.95, 2.4, '#0369a1', '#e0f2fe', '🧊', 'Surgelés', state.upgrades.frais_congelateur || 1));

    // Gondola Aisles (Épicerie, Liquides, Hygiène, Alcool + Îlot Promo Bazar)
    pushObj(10.2 + 9.6, () => drawGondola(8.3, 8.8, 3.8, ((state.upgrades.ren_rayonnage_global || 1) * 2 - 1), ['#ef4444','#f59e0b','#3b82f6','#22c55e','#f97316'], true));
    pushObj(10.2 + 12.0, () => drawGondola(8.3, 11.2, 3.8, ((state.upgrades.ren_rayonnage_global || 1) * 2 - 1), ['#0284c7','#38bdf8','#facc15','#16a34a','#dc2626'], true));
    pushObj(10.2 + 14.4, () => drawGondola(8.3, 13.6, 3.8, ((state.upgrades.ren_rayonnage_global || 1) * 2 - 1), ['#ec4899','#c084fc','#38bdf8','#f8fafc','#f472b6'], true));
    pushObj(9.8 + 16.8, () => drawGondola(8.3, 16.0, 3.2, ((state.upgrades.ren_rayonnage_global || 1) * 2 - 1), ['#7c3aed','#991b1b','#15803d','#b45309','#1e40af'], true));
    // Standalone Promo / Bazar Island (exact center-bottom promo rack from 144581_2.jpg!)
    pushObj(14.4 + 14.4, () => drawGondola(13.6, 13.7, 1.1, ((state.upgrades.ren_rayonnage_global || 1) * 2 - 1), ['#f59e0b','#22c55e','#3b82f6','#ec4899'], true));

    // Potted Indoor Plants (exact placement from 144581_2.jpg!)
    [[6.3, 6.2], [13.2, 6.0], [6.4, 17.5], [16.2, 17.4]].forEach(([px, py]) => pushObj(px + py, () => drawPottedPlant(px, py)));

    // 3 Dynamic Checkout Lanes (Caisses)
    const cLen = state.upgrades.cai_longueur || 1;
    const cSpd = state.upgrades.cai_vitesse || 1;
    const cSig = state.upgrades.cai_signalisation || 1;
    const isOpen = phase === 'OPEN';
    [9.0, 10.6, 12.2].forEach(cy => {
      pushObj(16.0 + cy, () => drawCheckoutLane(14.9, cy, cLen, cSpd, isOpen, cSig));
    });

    // Nested Shopping Carts Row & Security Gates (Bottom-Left of Store, exact 144581_2.jpg!)
    pushObj(13.2 + 17.2, () => {
      for (let i = 0; i < 4; i++) {
        drawIsoBox(12.2 + i * 0.36, 16.8, 0.42, 0.58, 1.5, 6.5, 'rgba(226,232,240,0.85)', '#94a3b8', '#ef4444', '#64748b');
      }
    });
    // Anti-theft security gates
    [14.2, 15.2, 16.2].forEach(gx => {
      pushObj(gx + 17.5, () => drawIsoBox(gx, 17.2, 0.16, 0.45, 0, 14, '#f8fafc', '#2563eb', '#dc2626', '#1e293b', true));
    });

    // Espace Employés Furniture (Coffee machine, Break table, Lockers, Computer)
    pushObj(19.2 + 16.2, () => {
      drawIsoBox(18.0, 14.8, 1.2, 0.65, 0, 15, '#94a3b8', '#64748b', '#475569', '#1e293b', true); // Vestiaires
      drawIsoBox(19.6, 14.9, 0.8, 0.65, 0, 11, '#78350f', '#451a03', '#b45309', '#1e293b', true); // Machine à café
      drawIsoBox(18.6, 16.2, 1.3, 1.0, 0, 8, '#fde68a', '#d97706', '#b45309', '#78350f', true);  // Table pause
      const lp = iso(19.3, 16.7, 17);
      ctx.font = `900 ${Math.max(8, Math.round(9.5 * zoom))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#451a03';
      ctx.fillText('☕ Pause & Vestiaire', lp.x, lp.y);
    });

    // Animated Employees
    workers.forEach(w => {
      pushObj(w.gx + w.gy + 0.3, () => drawPerson({
        gx: w.gx, gy: w.gy,
        isStaff: true, isManu: false,
        moving: w.moving,
        prop: w.prop,
        seed: w.seed,
        label: zoom >= 0.85 ? w.name : null
      }));
    });

    // Animated Customers
    shoppers.forEach(sh => {
      pushObj(sh.gx + sh.gy + 0.3, () => drawPerson({
        gx: sh.gx, gy: sh.gy,
        isStaff: false, isManu: false,
        moving: sh.moving,
        prop: sh.hasCart ? 'cart' : null,
        shirtCol: sh.shirtCol,
        hairCol: sh.hairCol,
        seed: sh.seed
      }));
    });

    // Manu working on active upgrade site!
    if (state.manuQueue.length > 0) {
      const job = state.manuQueue[0];
      const pt = DEPT_ANCHORS[job.dept] || { gx: 10.4, gy: 10.4 };
      const bob = Math.sin(animTime * 14) * 0.06;
      pushObj(pt.gx + pt.gy + 0.6, () => {
        drawPerson({
          gx: pt.gx + bob, gy: pt.gy,
          isStaff: true, isManu: true,
          moving: true, seed: 1,
          label: `🔨 Manu (${Math.ceil(job.remainingTime)}s)`
        });
        const bp = iso(pt.gx, pt.gy, 50);
        const bw = 62 * zoom;
        const pct = Math.max(0, Math.min(1, 1 - job.remainingTime / job.totalTime));
        ctx.fillStyle = 'rgba(12, 24, 48, 0.9)';
        ctx.beginPath(); ctx.roundRect(bp.x - bw * 0.5, bp.y, bw, 7 * zoom, 3.5 * zoom); ctx.fill();
        ctx.fillStyle = '#4ade80';
        ctx.beginPath(); ctx.roundRect(bp.x - bw * 0.5 + 1, bp.y + 1, (bw - 2) * pct, 5 * zoom, 2.5 * zoom); ctx.fill();
      });
    }

    // Sort entire 3D world cleanly back-to-front!
    renderList.sort((a, b) => a.depth - b.depth);
    renderList.forEach(item => item.fn());

    // ==================== ATMOSPHERE, OVERLAYS & PARTICLES ====================
    // Morning (03:00-08:30 Prep) & Evening ambience
    if (phase === 'PREP') {
      ctx.fillStyle = 'rgba(20, 48, 102, 0.14)';
      ctx.fillRect(0, 0, width, height);
    } else if (state.timeMin >= 1090) {
      ctx.fillStyle = 'rgba(217, 119, 6, 0.11)';
      ctx.fillRect(0, 0, width, height);
    }

    // Lighting Overlay 💡
    if (state.ui.overlayLighting) {
      const glow = Math.min(0.42, 0.16 + ((((state.upgrades.ren_eclairage_global || 1) * 2)) * 0.024));
      const c = iso(12.2, 11.8, 0);
      const rg = ctx.createRadialGradient(c.x, c.y, 15, c.x, c.y, 290 * zoom);
      rg.addColorStop(0, `rgba(254, 240, 138, ${glow})`);
      rg.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, width, height);
    }

    // Clim / Chauffage Thermal Overlay 🌡️
    if (state.ui.overlayThermal) {
      const c1 = iso(9.5, 12.5, 0);
      const rg1 = ctx.createRadialGradient(c1.x, c1.y, 12, c1.x, c1.y, 200 * zoom);
      rg1.addColorStop(0, 'rgba(56, 189, 248, 0.34)');
      rg1.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = rg1;
      ctx.fillRect(0, 0, width, height);

      const c2 = iso(15.5, 11.5, 0);
      const rg2 = ctx.createRadialGradient(c2.x, c2.y, 12, c2.x, c2.y, 190 * zoom);
      rg2.addColorStop(0, 'rgba(251, 146, 60, 0.30)');
      rg2.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = rg2;
      ctx.fillRect(0, 0, width, height);
    }

    // Manu hammering sparks
    sparks.forEach(sp => {
      const p = iso(sp.gx, sp.gy, sp.z);
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(p.x, p.y, 2.6 * zoom, 0, Math.PI * 2); ctx.fill();
    });

    // Floating sale texts (+XX €)
    floatTexts.forEach(ft => {
      const p = iso(ft.gx, ft.gy, ft.z);
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, ft.life));
      ctx.font = `900 ${Math.max(11, Math.round(13 * zoom))}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3.2;
      ctx.strokeText(ft.text, p.x, p.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, p.x, p.y);
      ctx.restore();
    });
  }

  function spawnFloatText(zone, text, color) {
    const pt = DEPT_ANCHORS[zone] || DEPT_ANCHORS.caisses;
    floatTexts.push({
      gx: pt.gx + (Math.random() - 0.5) * 1.1,
      gy: pt.gy + (Math.random() - 0.5) * 1.1,
      z: 28,
      text,
      color: color || '#fde047',
      life: 1.5
    });
  }

  function resize() {
    if (!canvas) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function init(canvasEl, onZoneClick) {
    canvas = canvasEl;
    ctx = canvas.getContext('2d');
    onZoneClickCb = onZoneClick;
    resize();
    focusCamera('magasin', true);
    window.addEventListener('resize', resize);

    // Multi-touch 1-finger pan + 2-finger pinch zoom
    canvas.addEventListener('pointerdown', e => {
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      velX = 0; velY = 0;
      if (pointers.size === 1) {
        lastDragX = e.clientX;
        lastDragY = e.clientY;
        dragDist = 0;
      } else if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        pinchStartDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        pinchStartZoom = targetZoom;
      }
    });

    canvas.addEventListener('pointermove', e => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointers.size === 1) {
        const dx = e.clientX - lastDragX;
        const dy = e.clientY - lastDragY;
        dragDist += Math.hypot(dx, dy);
        targetCamX += dx / zoom;
        targetCamY += dy / zoom;
        velX = (dx / zoom) * 0.6;
        velY = (dy / zoom) * 0.6;
        lastDragX = e.clientX;
        lastDragY = e.clientY;
      } else if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (pinchStartDist > 10) {
          targetZoom = Math.max(0.45, Math.min(1.85, pinchStartZoom * (dist / pinchStartDist)));
        }
        dragDist = 999; // cancel click on pinch
      }
    });

    const endPtr = e => {
      const wasSingle = pointers.size === 1;
      pointers.delete(e.pointerId);
      if (wasSingle && dragDist < 10 && onZoneClickCb) {
        const rect = canvas.getBoundingClientRect();
        const g = screenToGrid(e.clientX - rect.left, e.clientY - rect.top);
        const hit = ZONES.find(z => g.gx >= z.gx && g.gx <= z.gx + z.w && g.gy >= z.gy && g.gy <= z.gy + z.h);
        if (hit) onZoneClickCb(hit);
      }
    };
    canvas.addEventListener('pointerup', endPtr);
    canvas.addEventListener('pointercancel', endPtr);

    canvas.addEventListener('wheel', e => {
      e.preventDefault();
      zoomBy(e.deltaY > 0 ? 0.90 : 1.11);
    }, { passive: false });
  }

  function zoomBy(factor) {
    targetZoom = Math.max(0.45, Math.min(1.85, targetZoom * factor));
  }

  function resetCamera() {
    focusCamera('magasin', false);
  }

  return { init, render, spawnFloatText, zoomBy, resetCamera, focusCamera, resize };
})();
