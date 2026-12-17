import { CLIMATE_EPOCHS, LUTHERIE_PIVOTS } from './climateEpochsData.js';

export { CLIMATE_EPOCHS, LUTHERIE_PIVOTS };

export const REGION_COORDS = {
  'Pacific Northwest': { lat: 45.5, lon: -122.6, short: 'PNW' },
  'Eastern North America': { lat: 40.5, lon: -78.5, short: 'E. North America' },
  'Amazon & Neotropics': { lat: -8.5, lon: -62.0, short: 'Neotropics' },
  'Europe & Alps': { lat: 46.8, lon: 11.5, short: 'Europe & Alps' },
  'West & Central Africa': { lat: 3.5, lon: 11.5, short: 'W/C Africa' },
  Madagascar: { lat: -18.8, lon: 47.5, short: 'Madagascar' },
  'India & South Asia': { lat: 13.5, lon: 76.5, short: 'India & S. Asia' },
  'Pacific & Oceania': { lat: -22.0, lon: 148.0, short: 'Pacific/Oceania' }
};

export function getActiveLutheriePivot(year) {
  const y = Number(year) || 2026;
  let active = LUTHERIE_PIVOTS[0];
  for (const p of LUTHERIE_PIVOTS) {
    if (y >= p.year - 12) active = p;
  }
  return active;
}

export function getEpochByYear(year) {
  const y = Math.max(1685, Math.min(2026, Number(year) || 2026));
  const first = CLIMATE_EPOCHS[0];
  const last = CLIMATE_EPOCHS[CLIMATE_EPOCHS.length - 1];
  if (y <= first.year) return { ...first, year: y, nearestEpochYear: first.year };
  if (y >= last.year) return { ...last, year: y, nearestEpochYear: last.year };

  let idx = 0;
  while (idx < CLIMATE_EPOCHS.length - 2 && CLIMATE_EPOCHS[idx + 1].year < y) {
    idx++;
  }

  const a = CLIMATE_EPOCHS[idx];
  const b = CLIMATE_EPOCHS[idx + 1];
  const span = Math.max(1, b.year - a.year);
  const t = (y - a.year) / span;
  const anchor = t < 0.5 ? a : b;

  const regions = {};
  for (const reg of Object.keys(REGION_COORDS)) {
    const ra = a.regions[reg] || { stress: 40, vpdDelta: 0, tempDelta: 0, note: '' };
    const rb = b.regions[reg] || ra;
    regions[reg] = {
      stress: Math.round(ra.stress + (rb.stress - ra.stress) * t),
      vpdDelta: Number((ra.vpdDelta + (rb.vpdDelta - ra.vpdDelta) * t).toFixed(2)),
      tempDelta: Number((ra.tempDelta + (rb.tempDelta - ra.tempDelta) * t).toFixed(1)),
      note: anchor.regions[reg]?.note || ra.note
    };
  }

  return {
    year: y,
    nearestEpochYear: anchor.year,
    id: anchor.id,
    title: `${y} — ${anchor.title}`,
    subtitle: anchor.subtitle,
    regions
  };
}

export function getRegionSeries(regionName) {
  return CLIMATE_EPOCHS.map((ep) => ({
    year: ep.year,
    ...(ep.regions[regionName] || { stress: 40, vpdDelta: 0, tempDelta: 0, note: '' })
  }));
}
