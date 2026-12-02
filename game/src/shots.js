// Deterministic staging for screenshots: reset the world to a fresh garden,
// then play the real rules forward with a simple autopilot (plant in-season
// seeds, water dry plots, harvest mature crops) for a fixed number of days.
// The same seed always gives the same frame.
import { CROPS } from './config.js';
import { createWorld, plantSeed, waterPlot, harvestPlot, endDay } from './world.js';
import { cropById, isMature } from './crops.js';
import { seasonForDay } from './seasons.js';

export const SHOTS = [
  { name: 'cover', days: 9, final: 'mixed' },
  { name: 'sprouts', days: 1, final: 'planting' },
  { name: 'harvest', days: 19, final: 'harvest' },
  { name: 'autumn', days: 18, final: 'pumpkins' },
];

// Plausible pocket numbers for the frame: the autopilot plays with a full
// cupboard, but the screenshot should look like one real gardener's day.
const FRAME_SEEDS = { radish: 3, lettuce: 2, carrot: 2, sunflower: 1, tomato: 2, strawberry: 1, pumpkin: 1, turnip: 2 };
const FRAME_COINS = { cover: 64, sprouts: 26, harvest: 118, autumn: 92 };

// The autopilot's day: harvest what is mature (unless told not to, so ripe
// crops survive into the screenshot), water every dry plot, plant empty
// plots with a rotating pick of the season's best seeds so beds show mixed
// crops at mixed ages instead of one uniform crop.
function autopilotDay(world, harvest = true) {
  if (harvest) {
    for (let i = 0; i < world.plots.length; i++) {
      const plot = world.plots[i];
      if (plot.crop && isMature(cropById(plot.crop), plot.progress)) harvestPlot(world, i);
    }
  }
  for (let i = 0; i < world.plots.length; i++) {
    if (world.plots[i].moisture < 70) waterPlot(world, i);
  }
  const season = world.season;
  const nextSeason = seasonForDay(Math.min(28, world.day + 3));
  const ranked = [...CROPS].sort((a, b) => {
    const score = (c) => (c.season === season.id ? 3 : c.season === nextSeason.id ? 2 : 1) * 100 - c.days;
    return score(b) - score(a);
  });
  for (let i = 0; i < world.plots.length; i++) {
    const plot = world.plots[i];
    if (plot.crop) continue;
    // Leave a few plots empty on purpose: varied ages read better.
    if ((i * 5 + world.day) % 4 === 0) continue;
    const pick = ranked[(i + world.day) % 4];
    if ((world.seeds[pick.id] || 0) > 0 || world.coins >= pick.cost) {
      if (plantSeed(world, i, pick.id)) waterPlot(world, i);
    }
  }
}

// Stage one shot and return { world, tool, mouse, hoverPlot } for the frame.
export function stageShot(name, seed) {
  const shot = SHOTS.find((s) => s.name === name) || SHOTS[0];
  const world = createWorld(seed);
  // Give the autopilot a full seed cupboard so every bed fills up.
  for (const c of CROPS) world.seeds[c.id] = 99;
  world.coins = 200;

  for (let d = 0; d < shot.days; d++) {
    // On the last simulated day, do not harvest: ripe crops must still be
    // standing when the final morning is staged.
    autopilotDay(world, d < shot.days - 1);
    if (world.yearOver) break;
    endDay(world);
  }
  // Final morning: play the last day without ending it.
  if (shot.final === 'planting') {
    // Early spring: a few fresh sprouts, planting in progress.
    for (let i = 0; i < world.plots.length; i++) {
      if (i % 4 === 0 && !world.plots[i].crop) { plantSeed(world, i, 'radish'); waterPlot(world, i); }
    }
  } else if (shot.final === 'harvest') {
    // Late day: harvest every other mature crop into the basket, leave the
    // rest golden-ringed on the beds.
    let take = true;
    for (let i = 0; i < world.plots.length; i++) {
      const plot = world.plots[i];
      if (plot.crop && isMature(cropById(plot.crop), plot.progress)) {
        if (take) harvestPlot(world, i);
        take = !take;
      }
    }
    for (let i = 0; i < world.plots.length; i++) {
      if (world.plots[i].moisture < 70) waterPlot(world, i);
    }
  } else if (shot.final === 'pumpkins') {
    // Autumn: pumpkins stand mature. Ripen the pumpkins already planted and
    // fill empty plots with ripe pumpkins so the beds match the calendar.
    for (let i = 0; i < world.plots.length; i++) {
      const plot = world.plots[i];
      if (plot.crop === 'pumpkin') plot.progress = cropById('pumpkin').days;
      else if (!plot.crop) {
        plantSeed(world, i, 'pumpkin');
        plot.progress = cropById('pumpkin').days;
        waterPlot(world, i);
      }
    }
  } else {
    // Cover: mid-game, beds at several stages, watering can over a thirsty plot.
    for (let i = 0; i < world.plots.length; i++) {
      if (world.plots[i].moisture < 70) waterPlot(world, i);
    }
    // Leave one growing plot thirsty for the can to hover over.
    const thirsty = world.plots.findIndex((p) => p.crop && !isMature(cropById(p.crop), p.progress));
    if (thirsty >= 0) {
      world.plots[thirsty].moisture = 25;
      world.plots[thirsty].watered = false;
    }
  }

  // Pocket numbers the frame shows: one gardener's day, not a debug pile.
  world.seeds = { ...FRAME_SEEDS };
  world.coins = FRAME_COINS[shot.name] ?? 60;

  const frame = { world, tool: 'water', mouse: { x: 640, y: 360 }, hoverPlot: -1 };
  if (shot.final === 'mixed' || shot.name === 'cover') {
    const thirsty = world.plots.findIndex((p) => p.crop && p.moisture < 40);
    if (thirsty >= 0) {
      frame.hoverPlot = thirsty;
      frame.mouse = plotCenter(thirsty);
    }
  }
  if (shot.final === 'planting') frame.tool = 'plant';
  if (shot.final === 'harvest') {
    frame.tool = 'harvest';
    const ripe = world.plots.findIndex((p) => p.crop && isMature(cropById(p.crop), p.progress));
    if (ripe >= 0) { frame.hoverPlot = ripe; frame.mouse = plotCenter(ripe); }
  }
  if (shot.final === 'pumpkins') {
    const ripe = world.plots.findIndex((p) => p.crop === 'pumpkin');
    if (ripe >= 0) { frame.hoverPlot = ripe; frame.mouse = plotCenter(ripe); }
  }
  return frame;
}

function plotCenter(index) {
  const bed = Math.floor(index / 6);
  const slot = index % 6;
  const beds = [
    { x: 220, y: 68 }, { x: 652, y: 68 }, { x: 220, y: 356 }, { x: 652, y: 356 },
  ];
  const col = slot % 3;
  const row = Math.floor(slot / 3);
  return { x: beds[bed].x + 12 + col * 131.33 + 60, y: beds[bed].y + 12 + row * 131 + 60 };
}
