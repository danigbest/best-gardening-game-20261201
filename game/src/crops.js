// Crop kinds, growth stages, and what each stage looks like on canvas.
import { CROPS } from './config.js';

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

export function cropIndex(id) {
  return CROPS.findIndex((c) => c.id === id);
}

// Growth stage 0 seed, 1 sprout, 2 growing, 3 mature.
// progress counts watered day-ends; days is how many it takes to mature.
export function stageOf(crop, progress) {
  if (progress >= crop.days) return 3;
  if (progress <= 0) return 0;
  // The first third of the grow time is a sprout, the rest is a bush.
  if (progress <= Math.ceil(crop.days / 3)) return 1;
  return 2;
}

export function isMature(crop, progress) {
  return progress >= crop.days;
}

// Sale price: +50% when planted in the crop's favourite season.
export function salePrice(crop, seasonId) {
  if (crop.season === seasonId) return Math.round(crop.sell * 1.5);
  return crop.sell;
}

// Draw one crop at stage 0..3, centred at (x, y) with size s (roughly the
// plot's inner width). wilted crops droop and turn pale.
export function drawCrop(ctx, crop, stage, x, y, s, wilted, time) {
  const c = crop.color;
  const pale = wilted ? 0.55 : 1;
  ctx.save();
  ctx.translate(x, y);
  if (wilted) ctx.globalAlpha = 0.75;
  const sway = wilted ? 0.22 : Math.sin(time / 700 + x * 0.01) * 0.05;

  if (stage === 0) {
    // Seed stage: tiny dots in the soil.
    ctx.fillStyle = crop.seedColor;
    for (const [dx, dy, r] of [[-s * 0.16, -s * 0.04, s * 0.05], [s * 0.12, s * 0.08, s * 0.045], [s * 0.02, -s * 0.12, s * 0.04]]) {
      ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
    }
  } else if (stage === 1) {
    // Sprout: two small leaves.
    ctx.rotate(sway);
    ctx.strokeStyle = '#4d8a3a'; ctx.lineWidth = Math.max(2, s * 0.03);
    ctx.beginPath(); ctx.moveTo(0, s * 0.18); ctx.lineTo(0, -s * 0.05); ctx.stroke();
    leaf(ctx, -s * 0.14, -s * 0.08, s * 0.16, -0.7, '#69b34c', pale);
    leaf(ctx, s * 0.14, -s * 0.08, s * 0.16, 0.7, '#5da83a', pale);
  } else {
    // Growing bush, then the recognisable mature vegetable or flower.
    ctx.rotate(sway * (stage === 3 ? 0.5 : 1));
    const leafR = s * (stage === 2 ? 0.30 : 0.34);
    leaf(ctx, -leafR * 0.7, s * 0.05, leafR, -0.9, '#5da83a', pale);
    leaf(ctx, leafR * 0.7, s * 0.05, leafR, 0.9, '#69b34c', pale);
    leaf(ctx, 0, -leafR * 0.55, leafR * 0.9, 0, '#4d8a3a', pale);
    if (stage === 3) drawMature(ctx, crop, s, time);
  }
  ctx.restore();
}

function leaf(ctx, x, y, r, angle, color, pale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  if (pale < 1) ctx.globalAlpha *= pale;
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMature(ctx, crop, s, time) {
  const c = crop.color;
  ctx.fillStyle = c;
  ctx.strokeStyle = 'rgba(58,42,26,0.35)';
  ctx.lineWidth = Math.max(1.5, s * 0.02);
  switch (crop.id) {
    case 'radish': {
      ctx.beginPath(); ctx.arc(0, s * 0.02, s * 0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(0, s * 0.16, s * 0.07, s * 0.12, 0, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'lettuce': {
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * s * 0.14, s * 0.02 + Math.sin(a) * s * 0.10, s * 0.16, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'carrot': {
      ctx.fillStyle = '#ef7d2e';
      ctx.beginPath();
      ctx.moveTo(-s * 0.16, -s * 0.10); ctx.lineTo(s * 0.16, -s * 0.10);
      ctx.lineTo(0, s * 0.26); ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    }
    case 'sunflower': {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + time / 4000;
        petal(ctx, Math.cos(a) * s * 0.26, Math.sin(a) * s * 0.26, s * 0.13, a);
      }
      ctx.fillStyle = '#7a4a21';
      ctx.beginPath(); ctx.arc(0, 0, s * 0.17, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'tomato': {
      for (const [dx, dy, r] of [[-s * 0.13, s * 0.02, s * 0.15], [s * 0.13, s * 0.05, s * 0.14], [0, -s * 0.10, s * 0.13]]) {
        ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      break;
    }
    case 'strawberry': {
      ctx.fillStyle = '#e83e6b';
      ctx.beginPath();
      ctx.moveTo(0, s * 0.26);
      ctx.bezierCurveTo(-s * 0.26, s * 0.02, -s * 0.20, -s * 0.18, 0, -s * 0.12);
      ctx.bezierCurveTo(s * 0.20, -s * 0.18, s * 0.26, s * 0.02, 0, s * 0.26);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd9e2';
      for (const [dx, dy] of [[-s * 0.08, 0], [s * 0.08, s * 0.06], [0, s * 0.12]]) {
        ctx.beginPath(); ctx.arc(dx, dy, s * 0.02, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'pumpkin': {
      ctx.fillStyle = '#e2701d';
      ctx.beginPath(); ctx.ellipse(0, s * 0.06, s * 0.28, s * 0.22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(122,74,33,0.6)';
      for (const dx of [-s * 0.12, 0, s * 0.12]) {
        ctx.beginPath(); ctx.ellipse(dx, s * 0.06, s * 0.05, s * 0.20, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.strokeStyle = '#4d8a3a'; ctx.lineWidth = Math.max(2, s * 0.035);
      ctx.beginPath(); ctx.moveTo(0, -s * 0.14); ctx.quadraticCurveTo(s * 0.06, -s * 0.26, s * 0.02, -s * 0.30); ctx.stroke();
      break;
    }
    case 'turnip': {
      ctx.fillStyle = '#f4f0e6';
      ctx.beginPath(); ctx.arc(0, s * 0.04, s * 0.20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#8a5aa8';
      ctx.beginPath(); ctx.arc(0, -s * 0.08, s * 0.20, Math.PI, 0); ctx.fill();
      break;
    }
    default: {
      ctx.beginPath(); ctx.arc(0, 0, s * 0.20, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function petal(ctx, x, y, r, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#f2c230';
  ctx.beginPath(); ctx.ellipse(0, 0, r * 1.5, r * 0.7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Golden ring + sparkle drawn over a mature crop so readiness is obvious.
export function drawReadyRing(ctx, x, y, s, time) {
  const pulse = 0.75 + Math.sin(time / 350) * 0.25;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.strokeStyle = '#f2b234';
  ctx.lineWidth = Math.max(2.5, s * 0.045);
  ctx.beginPath(); ctx.arc(x, y, s * 0.42, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#fff3c4';
  const tw = (time / 500) % 1;
  for (const [dx, dy] of [[-s * 0.4, -s * 0.35], [s * 0.38, -s * 0.30]]) {
    ctx.globalAlpha = pulse * (1 - tw);
    ctx.beginPath(); ctx.arc(x + dx, y + dy, s * 0.05 * (0.6 + tw), 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
