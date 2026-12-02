// Mouse and keyboard: the three tools, seed and tool selection, day end,
// pause and mute. The game object passed in owns the state; this file only
// translates events into game calls.
import { CROPS } from './config.js';

export function attachInput(canvas, game) {
  function toLogical(e) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / 1280, rect.height / 720);
    const ox = (rect.width - 1280 * scale) / 2;
    const oy = (rect.height - 720 * scale) / 2;
    return { x: (e.clientX - rect.left - ox) / scale, y: (e.clientY - rect.top - oy) / scale };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toLogical(e);
    game.setMouse(p.x, p.y);
  });

  canvas.addEventListener('click', (e) => {
    const p = toLogical(e);
    game.sound.unlock();
    game.clickAt(p.x, p.y);
  });

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const key = e.key.toLowerCase();
    const n = parseInt(key, 10);
    if (n >= 1 && n <= CROPS.length) { game.selectSeed(n - 1); return; }
    if (key === 'q') { game.selectTool('plant'); return; }
    if (key === 'w') { game.selectTool('water'); return; }
    if (key === 'e') { game.selectTool('harvest'); return; }
    if (key === ' ') { e.preventDefault(); game.endDayPressed(); return; }
    if (key === 'p') { game.togglePause(); return; }
    if (key === 'm') { game.toggleMute(); return; }
    if (key === 'enter') { game.confirmPressed(); }
  });
}
