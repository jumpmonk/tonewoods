import { computeAcousticMetrics, relativePlateThickness } from './acoustics.js';

export const WORKSHOP_PORTLAND = { name: 'Portland, OR', lat: 45.5152, lon: -122.6784 };

// Typical finished mass (kg) & raw billet yield factor per guitar component
export const BUILD_SLOTS = [
  { key: 'top', label: 'Soundboard', finishedKg: 0.42, yieldRatio: 0.30 },
  { key: 'backSides', label: 'Back & Sides', finishedKg: 0.68, yieldRatio: 0.32 },
  { key: 'neck', label: 'Neck', finishedKg: 0.55, yieldRatio: 0.35 },
  { key: 'fretboardBridge', label: 'Fingerboard & Bridge', finishedKg: 0.32, yieldRatio: 0.28 },
  { key: 'purfling', label: 'Binding & Purfling', finishedKg: 0.12, yieldRatio: 0.25 }
];

// Emission factors in kg CO2e per metric-ton-km (DEFRA / GLEC freight benchmarks)
const FREIGHT_KG_CO2_PER_TON_KM = {
  sea: 0.016,
  air: 0.602
};

export function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const r = 6371.0;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat * 0.5) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon * 0.5) ** 2;
  return 2 * r * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function getCandidateOrigins(species) {
  const pts = species?.occurrences || [];
  if (!pts.length) return [{ lat: 45.5, lon: -122.6 }];
  if (species.is_abstraction) return pts.slice(0, 4);

  const avgLat = pts.reduce((s, p) => s + p.lat, 0) / pts.length;
  const avgLon = pts.reduce((s, p) => s + p.lon, 0) / pts.length;
  return [{ lat: avgLat, lon: avgLon }];
}

export function analyzeSlot(species, slotCfg, options = {}) {
  const { workshop = WORKSHOP_PORTLAND, freight = 'sea', salvaged = false } = options;
  const origins = getCandidateOrigins(species);
  const distances = origins.map((o) => haversineKm(o.lat, o.lon, workshop.lat, workshop.lon));
  const minKm = Math.min(...distances);
  const maxKm = Math.max(...distances);

  const rawBilletKg = slotCfg.finishedKg / slotCfg.yieldRatio;
  // Biogenic carbon stored in finished instrument (~50% dry mass C * 44/12 CO2/C)
  const storedCo2Kg = slotCfg.finishedKg * 0.5 * (44 / 12);

  const ef = FREIGHT_KG_CO2_PER_TON_KM[freight] || FREIGHT_KG_CO2_PER_TON_KM.sea;
  const minShipCo2 = (rawBilletKg / 1000) * minKm * ef;
  const maxShipCo2 = (rawBilletKg / 1000) * maxKm * ef;

  const effectiveRotation = salvaged ? 0 : species.rotation_years || 60;
  const acoustics = computeAcousticMetrics(species.density_kg_m3, species.youngs_modulus_gpa);

  return {
    slotKey: slotCfg.key,
    slotLabel: slotCfg.label,
    species,
    origins,
    minKm,
    maxKm,
    rawBilletKg,
    storedCo2Kg,
    minShipCo2,
    maxShipCo2,
    effectiveRotation,
    acoustics,
    isUncertain: Boolean(species.is_abstraction || origins.length > 1)
  };
}

export function analyzeGuitarBuild(selectionMap, speciesById, options = {}) {
  const items = [];
  for (const slot of BUILD_SLOTS) {
    const sp = speciesById.get(selectionMap[slot.key]);
    if (!sp) continue;
    items.push(analyzeSlot(sp, slot, { ...options, salvaged: Boolean(options.salvaged?.[slot.key]) }));
  }

  const totalStoredCo2 = items.reduce((s, x) => s + x.storedCo2Kg, 0);
  const minShipCo2 = items.reduce((s, x) => s + x.minShipCo2, 0);
  const maxShipCo2 = items.reduce((s, x) => s + x.maxShipCo2, 0);
  const totalBilletKg = items.reduce((s, x) => s + x.rawBilletKg, 0);
  const weightedRotation = totalBilletKg > 0
    ? Math.round(items.reduce((s, x) => s + x.rawBilletKg * x.effectiveRotation, 0) / totalBilletKg)
    : 0;
  const maxRotation = weightedRotation;

  const citesFlags = items.filter((x) => x.species.cites !== 'None');
  const highGovFlags = items.filter((x) => x.species.governance_risk === 'High');

  const topItem = items.find((x) => x.slotKey === 'top');
  const backItem = items.find((x) => x.slotKey === 'backSides');
  const topVsSitkaThick = topItem ? relativePlateThickness(topItem.acoustics.soundSpeedMs, 5196.2) : 1.0;
  const radiationContrast =
    topItem && backItem ? topItem.acoustics.radiationRatio / backItem.acoustics.radiationRatio : 1.0;

  return {
    items,
    totalStoredCo2,
    minShipCo2,
    maxShipCo2,
    netCo2Min: minShipCo2 - totalStoredCo2,
    netCo2Max: maxShipCo2 - totalStoredCo2,
    maxRotation,
    citesFlags,
    highGovFlags,
    topVsSitkaThick,
    radiationContrast
  };
}
