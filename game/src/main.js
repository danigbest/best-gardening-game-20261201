// Sprout & Seasons — boot, the fixed-step loop, screens, and shot mode.
// A complete gardening game: plant, water, harvest, and carry one small
// garden through 28 days and four seasons.
import { VIEW_W, VIEW_H, CROPS } from './config.js';
import { createWorld, plantSeed, waterPlot, harvestPlot, endDay, yearScore } from './world.js';
import { cropById, isMature } from './crops.js';
import { drawGame, plotIndexAt, packetAt, toolAt, inRect, END_DAY_RECT, START_RECT, RESTART_RECT, MUTE_RECT, SUMMARY_OK_RECT, bedPlotRect } from './render.js';
import { attachInput } from './input.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';

const BEST_KEY = 'sprout-and-seasons-best';

export function createGame() {
  const sound = createSound();
  const game = {
    world: createWorld(20261201),
    screen: 'title', // title | play | summary | pause | year
    tool: 'plant',
    selectedSeed: 0,
    mouse: { x: 640, y: 360 },
    hoverPlot: -1,
    particles: [],
    banner: '',
    bannerUntil: 0,
    bestScore: 0,
    yearScore: 0,
    sound,
  };
  try {
    game.bestScore = parseInt(localStorage.getItem(BEST_KEY) || '0', 10) || 0;
  } catch { game.bestScore = 0; }

  game.setMouse = (x, y) => {
    game.mouse = { x, y };
    game.hoverPlot = game.screen === 'play' ? plotIndexAt(x, y) : -1;
  };

  game.selectSeed = (i) => {
    if (game.screen !== 'play') return;
    game.selectedSeed = i;
    game.tool = 'plant';
    game.sound.click();
  };

  game.selectTool = (t) => {
    if (game.screen !== 'play') return;
    game.tool = t;
    game.sound.click();
  };

  game.toggleMute = () => {
    game.sound.setMuted(!game.sound.isMuted());
  };

  game.togglePause = () => {
    if (game.screen === 'play') game.screen = 'pause';
    else if (game.screen === 'pause') game.screen = 'play';
  };

  game.confirmPressed = () => {
    if (game.screen === 'title') startPlaying(game);
    else if (game.screen === 'summary') closeSummary(game);
    else if (game.screen === 'year') restart(game);
  };

  game.endDayPressed = () => {
    if (game.screen === 'play') finishDay(game);
    else if (game.screen === 'summary') closeSummary(game);
  };

  game.clickAt = (x, y) => {
    if (inRect(x, y, MUTE_RECT)) { game.toggleMute(); return; }
    if (game.screen === 'title') {
      if (inRect(x, y, START_RECT)) startPlaying(game);
      return;
    }
    if (game.screen === 'summary') {
      if (inRect(x, y, SUMMARY_OK_RECT)) closeSummary(game);
      return;
    }
    if (game.screen === 'year') {
      if (inRect(x, y, RESTART_RECT)) restart(game);
      return;
    }
    if (game.screen === 'pause') { game.screen = 'play'; return; }
    if (game.screen !== 'play') return;

    const tool = toolAt(x, y);
    if (tool) { game.selectTool(tool); return; }
    if (inRect(x, y, END_DAY_RECT)) { finishDay(game); return; }
    const packet = packetAt(x, y);
    if (packet >= 0) { game.selectSeed(packet); return; }
    const plot = plotIndexAt(x, y);
    if (plot >= 0) useToolOnPlot(game, plot);
  };

  return game;
}

function startPlaying(game) {
  game.screen = 'play';
  game.sound.unlock();
  game.sound.season();
}

function restart(game) {
  game.world = createWorld((Math.random() * 1e9) | 0);
  game.screen = 'play';
  game.selectedSeed = 0;
  game.tool = 'plant';
  game.yearScore = 0;
  game.banner = '';
}

function useToolOnPlot(game, plotIndex) {
  const world = game.world;
  const plot = world.plots[plotIndex];
  if (game.tool === 'plant') {
    const crop = CROPS[game.selectedSeed];
    if (!plot.crop) {
      if (plantSeed(world, plotIndex, crop.id)) {
        game.sound.plant();
        burst(game, plotIndex, '#8ec06a', 8);
      } else game.sound.error();
    }
  } else if (game.tool === 'water') {
    if (waterPlot(world, plotIndex)) {
      game.sound.water();
      burst(game, plotIndex, '#7cc4f0', 14);
    }
  } else if (game.tool === 'harvest') {
    if (plot.crop && isMature(cropById(plot.crop), plot.progress)) {
      harvestPlot(world, plotIndex);
      game.sound.harvest();
      burst(game, plotIndex, '#f2b234', 12);
    } else game.sound.error();
  }
}

function burst(game, plotIndex, color, n) {
  const bed = Math.floor(plotIndex / 6);
  const slot = plotIndex % 6;
  const r = bedPlotRect(bed, slot);
  for (let i = 0; i < n; i++) {
    game.particles.push({
      x: r.x + r.w / 2 + (Math.random() - 0.5) * 60,
      y: r.y + r.h / 2 + (Math.random() - 0.5) * 40,
      vx: (Math.random() - 0.5) * 60,
      vy: -20 - Math.random() * 50,
      life: 1,
      r: 2 + Math.random() * 3,
      color,
    });
  }
}

function finishDay(game) {
  const world = game.world;
  const summary = endDay(world);
  game.sound.dayEnd();
  if (summary.earned > 0) setTimeout(() => game.sound.coin(), 250);
  if (world.yearOver) {
    game.yearScore = yearScore(world);
    if (game.yearScore > game.bestScore) {
      game.bestScore = game.yearScore;
      try { localStorage.setItem(BEST_KEY, String(game.bestScore)); } catch { /* private mode */ }
    }
    game.screen = 'year';
    return;
  }
  if (world.seasonChanged) {
    game.banner = `🍂 ${world.season.name} has arrived — ${seasonTip(world.season.id)}`;
    game.bannerUntil = performance.now() + 2600;
    game.sound.season();
  }
  game.screen = 'summary';
}

function seasonTip(id) {
  if (id === 'spring') return 'Radish & Strawberry pay best now.';
  if (id === 'summer') return 'Sunflower & Tomato pay best now.';
  if (id === 'autumn') return 'Carrot & Pumpkin pay best now.';
  return 'Snow Turnip pays best now.';
}

function closeSummary(game) {
  game.screen = 'play';
  game.sound.click();
}

function fitCanvas(canvas) {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
}

function boot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(location.search);
  const shotName = params.get('shot');
  const seed = parseInt(params.get('seed') || '7', 10) || 7;

  let game;
  let shotMode = false;
  if (shotName) {
    shotMode = true;
    const frame = stageShot(shotName, seed);
    game = createGame();
    game.world = frame.world;
    game.tool = frame.tool;
    game.mouse = frame.mouse;
    game.hoverPlot = frame.hoverPlot;
    game.screen = 'play';
    game.selectedSeed = CROPS.findIndex((c) => c.season === frame.world.season.id);
    if (game.selectedSeed < 0) game.selectedSeed = 0;
  } else {
    game = createGame();
    attachInput(canvas, game);
  }

  // Status line for screen readers.
  const status = document.getElementById('status');
  function announce() {
    if (!status) return;
    const w = game.world;
    status.textContent = `Sprout and Seasons. Day ${w.day} of 28, ${w.season.name}. ${w.coins} coins.`;
  }

  fitCanvas(canvas);
  window.addEventListener('resize', () => fitCanvas(canvas));

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    for (const p of game.particles) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; p.life -= dt * 1.6;
    }
    game.particles = game.particles.filter((p) => p.life > 0);
    canvas.style.cursor = game.screen === 'play' && game.tool === 'water' ? 'none' : 'default';
    drawGame(ctx, game, now);
    if (shotMode) {
      // Paint twice, then mark the page ready for the screenshot.
      drawGame(ctx, game, now + 16);
      document.documentElement.setAttribute('data-ready', 'true');
      document.title = 'ready';
      announce();
      return;
    }
    announce();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

boot();
