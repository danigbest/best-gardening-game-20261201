// The garden state: beds, plots, moisture, planting, watering, harvesting,
// the day-end step, and the year-end check. Pure rules, no drawing here.
import { BED_COUNT, PLOTS_PER_BED, START_COINS, START_SEEDS, MOISTURE, YEAR_DAYS } from './config.js';
import { cropById, isMature, salePrice } from './crops.js';
import { seasonForDay, drawWeather, moistureLossFor, growsToday } from './seasons.js';
import { makeRandom } from './random.js';

export function createWorld(seed) {
  const rng = makeRandom(seed);
  const plots = [];
  for (let i = 0; i < BED_COUNT * PLOTS_PER_BED; i++) {
    plots.push({ crop: null, progress: 0, moisture: MOISTURE.start, dryDays: 0, wilted: false, watered: false, plantedSeason: null });
  }
  const world = {
    rng,
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    basket: {},          // crop id -> count harvested today
    basketValue: {},     // crop id -> coins the basket will sell for today
    plots,
    weather: 'sunny',
    season: seasonForDay(1),
    totalEarned: 0,
    totalHarvested: 0,
    bestDay: 0,
    yearOver: false,
    lastSummary: null,
    seasonChanged: false,
  };
  world.weather = drawWeather(rng, world.season.id);
  if (world.weather === 'rainy') waterAll(world);
  return world;
}

function waterAll(world) {
  for (const p of world.plots) { p.moisture = MOISTURE.watered; p.watered = true; p.wilted = false; p.dryDays = 0; }
}

// Can the player plant this seed right now? Needs a seed in hand (or coins
// to buy one) and an empty plot.
export function canPlant(world, cropId) {
  return (world.seeds[cropId] || 0) > 0 || world.coins >= (cropById(cropId)?.cost || 0);
}

export function plantSeed(world, plotIndex, cropId) {
  const plot = world.plots[plotIndex];
  const crop = cropById(cropId);
  if (!plot || plot.crop || !crop) return false;
  if ((world.seeds[cropId] || 0) > 0) {
    world.seeds[cropId] -= 1;
  } else if (world.coins >= crop.cost) {
    world.coins -= crop.cost;
  } else {
    return false;
  }
  plot.crop = cropId;
  plot.progress = 0;
  plot.dryDays = 0;
  plot.wilted = false;
  // The +50% sale bonus follows the season the crop was planted in.
  plot.plantedSeason = world.season.id;
  return true;
}

export function waterPlot(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (!plot) return false;
  plot.moisture = MOISTURE.watered;
  plot.watered = true;
  plot.wilted = false;
  plot.dryDays = 0;
  return true;
}

export function harvestPlot(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (!plot || !plot.crop) return null;
  const crop = cropById(plot.crop);
  if (!isMature(crop, plot.progress)) return null;
  // Price it now, from the season it was planted in: a crop planted in
  // its favourite season sells for 50% more, whenever it is harvested.
  const price = salePrice(crop, plot.plantedSeason || world.season.id);
  plot.crop = null;
  plot.progress = 0;
  plot.wilted = false;
  plot.dryDays = 0;
  plot.plantedSeason = null;
  world.basket[crop.id] = (world.basket[crop.id] || 0) + 1;
  world.basketValue[crop.id] = (world.basketValue[crop.id] || 0) + price;
  world.totalHarvested += 1;
  return crop;
}

// End the day: grow watered crops, dry the soil, sell today's harvest,
// draw tomorrow's weather. Returns the day summary.
export function endDay(world) {
  const season = world.season;
  const loss = moistureLossFor(season.id, world.weather);
  let grew = 0;
  let wilted = 0;
  for (const plot of world.plots) {
    if (plot.crop) {
      const crop = cropById(plot.crop);
      if (growsToday(plot, world.weather)) {
        plot.progress += 1;
        plot.dryDays = 0;
        grew += 1;
      } else {
        plot.dryDays += 1;
        if (plot.dryDays >= 2 && !plot.wilted) { plot.wilted = true; wilted += 1; }
      }
    }
    if (world.weather === 'rainy') {
      plot.moisture = MOISTURE.watered;
    } else {
      plot.moisture = Math.max(0, plot.moisture - loss);
    }
    plot.watered = false;
  }

  // Sell the basket: each crop was priced at harvest from the season it
  // was planted in, so the sale total is already exact — no recompute.
  const sold = { ...world.basket };
  const soldCoins = { ...world.basketValue };
  const earned = Object.values(world.basketValue).reduce((a, b) => a + b, 0);
  world.basket = {};
  world.basketValue = {};
  world.coins += earned;
  world.totalEarned += earned;
  world.bestDay = Math.max(world.bestDay, earned);

  const summary = { day: world.day, season: season.name, grew, wilted, earned, sold, soldCoins, coins: world.coins };
  world.lastSummary = summary;

  if (world.day >= YEAR_DAYS) {
    world.yearOver = true;
    return summary;
  }
  const prevSeason = world.season.id;
  world.day += 1;
  world.season = seasonForDay(world.day);
  world.seasonChanged = world.season.id !== prevSeason;
  world.weather = drawWeather(world.rng, world.season.id);
  if (world.weather === 'rainy') waterAll(world);
  return summary;
}

export function yearScore(world) {
  return world.totalEarned * 10 + world.totalHarvested * 5 + world.coins;
}
