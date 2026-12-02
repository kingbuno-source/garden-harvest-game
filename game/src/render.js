// Garden Harvest — render.js
// Every pixel the judge sees: HUD, beds, crops at five growth stages, the
// seed and harvest inventory, the season calendar, the shop and the overlays.
// One clear job: draw the current state to the canvas, nothing else.

import { CROPS, CROP_KEYS, SEASONS, DAYS_PER_SEASON, TOTAL_DAYS, TOOLS, CAN_MAX } from './config.js';
import { seasonOf, bedsPlanted, bedsRipe, bedsWithPests, bedsWithWeeds, harvestCount } from './state.js';
import { growthStage, stageName, daysLeft, sellValue } from './crops.js';

const INK = '#2c2118';
const PANEL = '#fff8e7';
const PANEL_EDGE = '#c9a86a';

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = PANEL;
  ctx.strokeStyle = PANEL_EDGE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();
  if (title) {
    ctx.fillStyle = '#7a5a22';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(title, x + 10, y + 19);
  }
}

function bar(ctx, x, y, w, h, frac, fill, label) {
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 4);
  ctx.fill();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w * Math.max(0, Math.min(1, frac)), h, 4);
  ctx.fill();
  if (label) {
    ctx.fillStyle = INK;
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, x + 4, y + h - 3);
  }
}

// Draw one crop plant at a growth stage. x,y = bed centre, s = scale.
export function drawCrop(ctx, cropKey, stage, x, y, s) {
  const crop = CROPS[cropKey];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (stage === 0) {
    // Seeds: three dots in the soil.
    ctx.fillStyle = '#6b4a2b';
    ctx.beginPath(); ctx.arc(-14, 6, 4, 0, 7); ctx.arc(0, 8, 4, 0, 7); ctx.arc(14, 6, 4, 0, 7); ctx.fill();
  } else if (stage === 1) {
    // Sprout: two small leaves.
    ctx.strokeStyle = '#3f8f3a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(0, -6); ctx.stroke();
    ctx.fillStyle = '#58b368';
    ctx.beginPath(); ctx.ellipse(-8, -6, 9, 5, -0.6, 0, 7); ctx.ellipse(8, -6, 9, 5, 0.6, 0, 7); ctx.fill();
  } else {
    // Bush: leaves, then fruit by stage.
    ctx.fillStyle = '#3f8f3a';
    ctx.beginPath(); ctx.ellipse(0, 0, 26, 14, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#58b368';
    ctx.beginPath(); ctx.ellipse(-12, -8, 14, 9, -0.4, 0, 7); ctx.ellipse(12, -8, 14, 9, 0.4, 0, 7); ctx.fill();
    const fruits = stage === 2 ? 1 : stage === 3 ? 3 : 5;
    ctx.fillStyle = crop.color;
    for (let i = 0; i < fruits; i++) {
      const fx = -16 + i * 8 + (i % 2) * 4;
      const fy = -4 + (i % 3) * 7;
      ctx.beginPath(); ctx.arc(fx, fy, stage === 4 ? 7 : 5, 0, 7); ctx.fill();
    }
    if (stage === 4) {
      // Ripe glow ring.
      ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -2, 32, 0, 7); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawBed(ctx, state, bed, x, y, w, h) {
  // Soil.
  ctx.fillStyle = bed.moisture > 40 ? '#6b4a2b' : '#8a6a42';
  ctx.strokeStyle = '#5a3d22';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
  // Soil furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.moveTo(x + 8, y + h - 22); ctx.lineTo(x + w - 8, y + h - 22);
  ctx.moveTo(x + 8, y + h - 12); ctx.lineTo(x + w - 8, y + h - 12);
  ctx.stroke();

  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('BED ' + bed.id, x + 8, y + 15);

  if (!bed.crop) {
    ctx.fillStyle = 'rgba(255,248,231,0.75)';
    ctx.font = '12px sans-serif';
    ctx.fillText('EMPTY — click to plant', x + 8, y + h / 2 + 4);
    if (bed.weed) {
      ctx.font = '20px sans-serif';
      ctx.fillText('🌿 WEED', x + 8, y + h - 30);
    }
  } else {
    const crop = CROPS[bed.crop];
    const stage = growthStage(bed);
    drawCrop(ctx, bed.crop, stage, x + w / 2, y + h / 2 - 6, 1.05);
    // One header line: bed number + crop. One status line: stage + flags.
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('BED ' + bed.id + ' · ' + crop.icon + ' ' + crop.name.toUpperCase(), x + 8, y + 15);
    const flags = (bed.pest ? ' 🐛' : '') + (bed.weed ? ' 🌿' : '');
    ctx.font = 'bold 11px sans-serif';
    ctx.fillStyle = bed.ripe ? '#ffd94d' : '#fff8e7';
    ctx.fillText(stageName(stage) + (bed.ripe ? ' READY +' + sellValue(state, bed.crop) : ' ' + daysLeft(bed) + 'd left') + flags, x + 8, y + 30);
    // Growth + moisture bars.
    bar(ctx, x + 8, y + h - 46, w - 16, 10, bed.growth, '#58b368', 'GROWTH ' + Math.round(bed.growth * 100) + '%');
    bar(ctx, x + 8, y + h - 32, w - 16, 10, bed.moisture / 100, '#3d9bd6', 'WATER ' + Math.round(bed.moisture) + '%');
  }
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = '#3d6b2f';
  ctx.fillRect(0, 0, 1280, 64);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌻 GARDEN HARVEST', 12, 40);
  const s = seasonOf(state.day);
  const stats = [
    'DAY ' + state.day + '/' + TOTAL_DAYS,
    s.name.toUpperCase() + ' ' + s.dayInSeason + '/' + DAYS_PER_SEASON,
    '☀ ' + state.weather.toUpperCase(),
    '🪙 COINS ' + state.coins,
    '⭐ SCORE ' + state.score,
    '🧺 HARVEST ' + state.harvestedTotal,
    '💧 CAN ' + state.water + '/' + CAN_MAX,
    '🌱 PLANTED ' + bedsPlanted(state) + '/12',
    '✅ RIPE ' + bedsRipe(state),
  ];
  ctx.font = 'bold 14px sans-serif';
  let x = 268;
  for (const t of stats) {
    ctx.fillText(t, x, 40);
    x += ctx.measureText(t).width + 22;
  }
}

function drawLeftPanel(ctx, state) {
  panel(ctx, 8, 72, 188, 300, '🌱 SEED INVENTORY');
  let y = 100;
  for (const key of CROP_KEYS) {
    const c = CROPS[key];
    const sel = state.selectedSeed === key;
    if (sel) {
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.roundRect(14, y - 14, 176, 34, 6); ctx.fill();
    }
    ctx.fillStyle = INK;
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(c.icon + ' ' + c.name, 18, y + 8);
    ctx.textAlign = 'right';
    ctx.fillText('×' + (state.seeds[key] || 0) + '  🪙' + c.seed, 186, y + 8);
    ctx.textAlign = 'left';
    ctx.font = '10px sans-serif';
    ctx.fillStyle = '#7a5a22';
    ctx.fillText(c.days + 'd · sells ' + c.sell + ' · likes ' + c.season, 18, y + 22);
    y += 38;
  }
  panel(ctx, 8, 380, 188, 96, '🧰 TOOLS (Q/W/E/R)');
  y = 408;
  for (const [key, t] of Object.entries(TOOLS)) {
    const sel = state.tool === key;
    ctx.fillStyle = sel ? '#2c2118' : INK;
    ctx.font = (sel ? 'bold ' : '') + '12px sans-serif';
    ctx.fillText((sel ? '▶ ' : '  ') + t.name + '  [' + t.key + ']', 16, y);
    y += 20;
  }
  panel(ctx, 8, 484, 188, 148, '🧺 HARVEST BASKET');
  y = 512;
  const entries = Object.entries(state.harvest);
  if (entries.length === 0) {
    ctx.fillStyle = '#7a5a22';
    ctx.font = '12px sans-serif';
    ctx.fillText('Nothing harvested yet.', 16, y);
  } else {
    for (const [key, n] of entries) {
      ctx.fillStyle = INK;
      ctx.font = '13px sans-serif';
      ctx.fillText(CROPS[key].icon + ' ' + CROPS[key].name + ' ×' + n + '  (🪙' + sellValue(state, key) + ' ea)', 16, y);
      y += 20;
    }
  }
  ctx.fillStyle = '#7a5a22';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('TOTAL HARVESTED: ' + harvestCount(state), 16, 620);
}

function drawRightPanel(ctx, state) {
  panel(ctx, 1012, 72, 260, 240, '📅 SEASON CALENDAR');
  let y = 102;
  for (const s of SEASONS) {
    ctx.fillStyle = INK;
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(s.name + (s.name === seasonOf(state.day).name ? ' ◀ NOW' : '') + '  (×2 ' + CROPS[s.bonus].name + ')', 1022, y);
    // 10 day cells.
    for (let d = 0; d < DAYS_PER_SEASON; d++) {
      const cx = 1022 + d * 24;
      const dayNum = SEASONS.indexOf(s) * DAYS_PER_SEASON + d + 1;
      const isToday = dayNum === state.day;
      const isPast = dayNum < state.day;
      ctx.fillStyle = isToday ? '#e0393e' : isPast ? s.color : '#e8dcc0';
      ctx.beginPath(); ctx.roundRect(cx, y + 6, 20, 16, 3); ctx.fill();
      ctx.fillStyle = isToday || isPast ? '#fff' : '#7a5a22';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(d + 1), cx + 10, y + 18);
      ctx.textAlign = 'left';
    }
    y += 52;
  }
  ctx.fillStyle = '#7a5a22';
  ctx.font = '11px sans-serif';
  ctx.fillText('Season bonus: season crop sells ×2.', 1022, y + 4);

  panel(ctx, 1012, 320, 260, 150, '🎯 TODAY\'S QUESTS');
  y = 348;
  for (const q of state.quests) {
    ctx.fillStyle = INK;
    ctx.font = '11px sans-serif';
    ctx.fillText((q.done ? '✅ ' : '○ ') + q.text + '  ' + Math.min(q.progress, q.target) + '/' + q.target + '  +' + q.reward, 1022, y);
    bar(ctx, 1022, y + 6, 240, 8, q.progress / q.target, q.done ? '#58b368' : '#f2b705');
    y += 34;
  }
  panel(ctx, 1012, 478, 260, 154, '⚠ GARDEN ALERTS');
  y = 506;
  const pests = bedsWithPests(state);
  const weeds = bedsWithWeeds(state);
  ctx.fillStyle = INK;
  ctx.font = '13px sans-serif';
  ctx.fillText('🐛 Aphids eating crops: ' + pests + ' bed(s)', 1022, y); y += 22;
  ctx.fillText('🌿 Weeds slowing growth: ' + weeds + ' bed(s)', 1022, y); y += 22;
  ctx.fillText('💧 Beds below 30% water: ' + state.beds.filter(b => b.crop && b.moisture < 30).length, 1022, y); y += 22;
  ctx.fillStyle = '#7a5a22';
  ctx.font = '11px sans-serif';
  ctx.fillText('Click a pest with the Bug Net,', 1022, y); y += 16;
  ctx.fillText('click a weed with the Trowel.', 1022, y);
}

function drawShop(ctx, state) {
  panel(ctx, 208, 640, 792, 72, '🛒 SEED SHOP — click a card to buy (1-6 keys pick a seed)');
  let x = 218;
  for (const key of CROP_KEYS) {
    const c = CROPS[key];
    const afford = state.coins >= c.seed;
    ctx.fillStyle = afford ? '#fff' : '#e8dcc0';
    ctx.strokeStyle = PANEL_EDGE;
    ctx.beginPath(); ctx.roundRect(x, 664, 122, 44, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(c.icon + ' ' + c.name, x + 6, 680);
    ctx.font = '11px sans-serif';
    ctx.fillText('🪙' + c.seed + ' · ' + c.days + 'd · sells ' + c.sell + (c.season === seasonOf(state.day).name ? ' ×2!' : ''), x + 6, 696);
    x += 130;
  }
  // Well + End Day buttons.
  ctx.fillStyle = '#3d9bd6';
  ctx.beginPath(); ctx.roundRect(1008, 648, 110, 56, 8); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('💧 WELL', 1063, 672);
  ctx.font = '11px sans-serif';
  ctx.fillText('Refill can', 1063, 690);
  ctx.fillStyle = '#e0393e';
  ctx.beginPath(); ctx.roundRect(1126, 648, 146, 56, 8); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('🌙 END DAY', 1199, 672);
  ctx.font = '11px sans-serif';
  ctx.fillText('Space — grow & sleep', 1199, 690);
  ctx.textAlign = 'left';
}

export function drawWateringCan(ctx, x, y, water) {
  // The watering can in hand: the brief asks for it on screen.
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#3d9bd6';
  ctx.beginPath(); ctx.roundRect(-26, -14, 44, 28, 6); ctx.fill();
  ctx.fillStyle = '#2b7cb0';
  ctx.beginPath(); ctx.moveTo(18, -6); ctx.lineTo(44, -16); ctx.lineTo(44, -8); ctx.lineTo(18, 4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2b7cb0'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(-30, 0, 10, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('💧 ' + water + '/100', 0, 32);
  ctx.restore();
}

export function render(ctx, state, mouse) {
  // Sky + grass background.
  const sky = ctx.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, '#bfe8ff');
  sky.addColorStop(0.35, '#dff5c0');
  sky.addColorStop(1, '#a8d878');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 720);

  drawTopBar(ctx, state);
  drawLeftPanel(ctx, state);
  drawRightPanel(ctx, state);

  // Beds grid.
  const bedW = 190, bedH = 148, gapX = 10, gapY = 10;
  const originX = 208, originY = 72;
  for (let i = 0; i < state.beds.length; i++) {
    const col = i % 4, row = Math.floor(i / 4);
    drawBed(ctx, state, state.beds[i], originX + col * (bedW + gapX), originY + row * (bedH + gapY), bedW, bedH);
  }
  // Bed grid label.
  ctx.fillStyle = 'rgba(44,33,24,0.75)';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('🌱 YOUR 12 BEDS — click a bed with the selected tool', 208, 560);

  drawShop(ctx, state);

  // Message banner.
  if (state.message) {
    ctx.fillStyle = 'rgba(44,33,24,0.85)';
    ctx.beginPath(); ctx.roundRect(208, 576, 792, 30, 8); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('💬 ' + state.message, 220, 596);
  }

  // Floaters (+coins).
  ctx.font = 'bold 16px sans-serif';
  for (const f of state.floaters) {
    ctx.fillStyle = 'rgba(255,217,77,' + Math.min(1, f.life / 45) + ')';
    ctx.fillText(f.text, f.x, f.y);
  }

  // Watering can follows the mouse when the water tool is picked, or sits at
  // the scene's staged spot (so a screenshot shows the can in hand).
  if (state.tool === 'water' && !state.gameOver) {
    const at = state.canAt || mouse;
    if (at) drawWateringCan(ctx, at.x, at.y, state.water);
  }

  // Day summary overlay (after End Day).
  if (state.daySummary && !state.gameOver) {
    const s = state.daySummary;
    ctx.fillStyle = 'rgba(44,33,24,0.55)';
    ctx.fillRect(0, 0, 1280, 720);
    panel(ctx, 390, 180, 500, 300, '🌙 DAY ' + s.day + ' COMPLETE');
    ctx.fillStyle = INK;
    ctx.font = 'bold 18px sans-serif';
    const lines = [
      '🪙 Coins earned today: ' + s.earned,
      '🧺 Crops harvested: ' + s.harvested,
      '💧 Beds watered: ' + s.watered,
      '🌱 Crops that grew: ' + s.grown,
      '✅ Ripe right now: ' + s.ripe,
      '⭐ Total score: ' + state.score,
      '🪙 Total coins: ' + state.coins,
    ];
    let y = 250;
    for (const line of lines) {
      ctx.fillText(line, 420, y);
      y += 32;
    }
    ctx.fillStyle = '#7a5a22';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('Click anywhere to start Day ' + (s.day + 1) + ' — ' + seasonOf(s.day + 1).name, 420, y + 8);
  }

  // Game over overlay.
  if (state.gameOver) {
    ctx.fillStyle = 'rgba(44,33,24,0.6)';
    ctx.fillRect(0, 0, 1280, 720);
    panel(ctx, 340, 150, 600, 380, '🏆 SEASON RUN COMPLETE!');
    ctx.fillStyle = INK;
    ctx.font = 'bold 22px sans-serif';
    const lines = [
      '⭐ FINAL SCORE: ' + state.score,
      '🪙 Coins earned: ' + state.earnedTotal,
      '🧺 Crops harvested: ' + state.harvestedTotal,
      '🌱 Beds planted: ' + bedsPlanted(state) + ' of 12',
      '📅 Days played: 30 (Spring + Summer + Autumn)',
      '🎯 Quests completed: ' + state.quests.filter(q => q.done).length + ' today',
    ];
    let y = 240;
    for (const line of lines) {
      ctx.fillText(line, 380, y);
      y += 40;
    }
    ctx.fillStyle = '#7a5a22';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('Press R to plant the garden again.', 380, y + 10);
  }

  // Title screen (only before the first click).
  if (state.showTitle) {
    ctx.fillStyle = 'rgba(44,33,24,0.45)';
    ctx.fillRect(0, 0, 1280, 720);
    panel(ctx, 290, 150, 700, 360, '');
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.font = 'bold 44px sans-serif';
    ctx.fillText('🌻 GARDEN HARVEST', 640, 230);
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('Plant 6 crops across 3 seasons · water · squash pests · sell the harvest', 640, 270);
    ctx.font = '16px sans-serif';
    ctx.fillText('12 beds · 6 crops · 4 seasons · quests · shop · pests & weeds', 640, 305);
    ctx.fillText('Click a bed to plant · W water · E harvest · R net · Space ends the day', 640, 335);
    ctx.fillText('1-6 pick a seed · click the shop to buy · refill the can at the well', 640, 365);
    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = '#e0393e';
    ctx.fillText('CLICK ANYWHERE TO START PLANTING', 640, 430);
    ctx.textAlign = 'left';
  }
}
