import { getEpochByYear } from './climateEpochs.js';

const TROPICAL_REGIONS = new Set([
  'Amazon & Neotropics',
  'West & Central Africa',
  'India & South Asia',
  'Madagascar'
]);

const SOFTWOOD_GENERA = /^(Picea|Thuja|Sequoia|Sequoiadendron|Abies|Pinus|Tsuga|Pseudotsuga|Calocedrus|Chamaecyparis|Callitropsis|Cupressus|Juniperus|Cryptomeria)\b/i;

export function classifyHardwoodOrigin(sp) {
  if (sp.role === 'soundboard' || sp.is_abstraction) return null;
  if (SOFTWOOD_GENERA.test(sp.scientific_name || '')) return null;
  return TROPICAL_REGIONS.has(sp.region) ? 'tropical' : 'temperate';
}

export function computeConvexHull(pts) {
  if (!pts || pts.length < 3) return pts || [];
  const sorted = [...pts].sort((a, b) => (a.x === b.x ? a.y - b.y : a.x - b.x));
  const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

  const lower = [];
  for (const p of sorted) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) {
      lower.pop();
    }
    lower.push(p);
  }

  const upper = [];
  for (let i = sorted.length - 1; i >= 0; i--) {
    const p = sorted[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) {
      upper.pop();
    }
    upper.push(p);
  }

  lower.pop();
  upper.pop();
  return lower.concat(upper);
}

// Era-driven climate shift in (density kg/m3, sound speed m/s) scaled by regional tempDelta & vpdDelta
export function getClimateDriftTarget(sp, metrics, climateYear = 2026) {
  if (!sp || sp.is_abstraction) return null;

  const epoch = getEpochByYear(climateYear);
  const reg = epoch.regions[sp.region] || { tempDelta: 1.5, vpdDelta: 0.5, stress: 75 };
  const temp = Number(reg.tempDelta) || 0;
  const vpd = Number(reg.vpdDelta) || 0;

  if (Math.abs(temp) < 0.08 && Math.abs(vpd) < 0.05) {
    return {
      targetRho: sp.density_kg_m3,
      targetSpeed: metrics.soundSpeedMs,
      note: 'Baseline reference climate (~0 shift)'
    };
  }

  // Conifers: cool eras (temp < 0, e.g. 1685 Maunder Minimum) yield tighter, denser rings (+rho, +c);
  // warm eras (temp > 0) widen earlywood rings (-rho, -c).
  if (sp.role === 'soundboard') {
    const isMontane = sp.id === 'carpathian_spruce' || sp.id === 'adirondack_spruce' || sp.id === 'engelmann_spruce' || sp.id === 'swiss_alpine_spruce';
    const scale = isMontane ? 1.15 : 0.9;
    const rhoShift = Math.round(-temp * 17 * scale);
    const speedShift = Math.round(-temp * 125 * scale);
    return {
      targetRho: sp.density_kg_m3 + rhoShift,
      targetSpeed: metrics.soundSpeedMs + speedShift,
      note: `${rhoShift >= 0 ? '+' : ''}${rhoShift} kg/m³, ${speedShift >= 0 ? '+' : ''}${speedShift} m/s (${epoch.year})`
    };
  }

  // Hardwoods: elevated VPD / drought stress narrows vessels (+rho, -c)
  const rhoShift = Math.round(vpd * 52);
  const speedShift = Math.round(-vpd * 225);
  return {
    targetRho: sp.density_kg_m3 + rhoShift,
    targetSpeed: metrics.soundSpeedMs + speedShift,
    note: `${rhoShift >= 0 ? '+' : ''}${rhoShift} kg/m³, ${speedShift >= 0 ? '+' : ''}${speedShift} m/s (${epoch.year})`
  };
}
