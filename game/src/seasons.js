// The season calendar, day counting, and the morning weather draw.
import { SEASONS, SEASON_DAYS, YEAR_DAYS, WEATHERS } from './config.js';

export function seasonForDay(day) {
  const index = Math.min(SEASONS.length - 1, Math.floor((day - 1) / SEASON_DAYS));
  return { ...SEASONS[index], index, dayInSeason: ((day - 1) % SEASON_DAYS) + 1 };
}

export function isLastDayOfYear(day) {
  return day >= YEAR_DAYS;
}

// Draw the morning weather with the seeded random stream. Rainy waters every
// plot for free; heatwave only in summer; frost only in winter.
export function drawWeather(rng, seasonId) {
  const roll = rng.next();
  if (seasonId === 'summer' && roll < 0.14) return 'heatwave';
  if (seasonId === 'winter' && roll < 0.14) return 'frost';
  if (roll < 0.32) return 'rainy';
  return 'sunny';
}

export function weatherInfo(id) {
  return WEATHERS[id] || WEATHERS.sunny;
}

// How much moisture a plot loses at day end, before weather effects.
export function moistureLossFor(seasonId, weatherId) {
  if (weatherId === 'rainy') return 0;
  let loss = 35;
  if (seasonId === 'summer') loss = 50;
  if (seasonId === 'winter') loss = 20;
  if (weatherId === 'heatwave') loss += 20;
  return loss;
}

// A crop grows on a day-end only when its plot was watered that day. Rain
// waters every plot for free, so everything grows; frost days in winter
// stall unwatered crops outright.
export function growsToday(plot, weatherId) {
  if (weatherId === 'rainy') return true;
  if (weatherId === 'frost' && !plot.watered) return false;
  return plot.watered;
}
