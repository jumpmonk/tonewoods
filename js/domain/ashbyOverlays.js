const TROPICAL_REGIONS = new Set([
  'Amazon & Neotropics',
  'West & Central Africa',
  'India & South Asia',
  'Madagascar'
]);

export function classifyHardwoodOrigin(sp) {
  if (sp.role === 'soundboard' || sp.is_abstraction) return null;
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

// Projected climate-warming & drought-stress shift in (density kg/m3, sound speed m/s)
export function getClimateDriftTarget(sp, metrics) {
  if (!sp || sp.is_abstraction) return null;

  // Conifers: warmer springs widen earlywood rings -> lower latewood ratio -> lower rho & disproportionately lower E_L
  if (sp.role === 'soundboard') {
    const isMontane = sp.id === 'carpathian_spruce' || sp.id === 'adirondack_spruce' || sp.id === 'engelmann_spruce';
    const rhoShift = isMontane ? -32 : -24;
    const speedShift = isMontane ? -230 : -170;
    return {
      targetRho: sp.density_kg_m3 + rhoShift,
      targetSpeed: metrics.soundSpeedMs + speedShift,
      note: `${rhoShift} kg/m³, ${speedShift} m/s (higher earlywood fraction)`
    };
  }

  // Hardwoods: heat & drought stress narrow growth rings / vessel lumens -> higher rho, slightly lower c = sqrt(E/rho)
  const isTropical = TROPICAL_REGIONS.has(sp.region);
  const rhoShift = isTropical ? 38 : 26;
  const speedShift = isTropical ? -165 : -125;
  return {
    targetRho: sp.density_kg_m3 + rhoShift,
    targetSpeed: metrics.soundSpeedMs + speedShift,
    note: `+${rhoShift} kg/m³, ${speedShift} m/s (drought-stressed denser rings)`
  };
}
