import { buildSupplyRoute } from './routing.js';
import { computeAcousticMetrics, relativePlateThickness } from './acoustics.js';

export const WORKSHOP_PORTLAND = { name: 'Portland, OR', lat: 45.5152, lon: -122.6784 };

export const BUILD_SLOTS = [
  { key: 'top', label: 'Soundboard', rawBilletKg: 0.72 },
  { key: 'bracing', label: 'Bracing', rawBilletKg: 0.22 },
  { key: 'backSides', label: 'Back & Sides', rawBilletKg: 2.45 },
  { key: 'neck', label: 'Neck', rawBilletKg: 1.85 },
  { key: 'fingerboard', label: 'Fingerboard', rawBilletKg: 0.42 },
  { key: 'bridge', label: 'Bridge', rawBilletKg: 0.16 },
  { key: 'binding', label: 'Binding', rawBilletKg: 0.14 },
  { key: 'purfling', label: 'Purfling & Rosette', rawBilletKg: 0.08 }
];

const CITES_SEVERITY = {
  None: 0,
  'Appendix II': 1,
  'Precautionary (App. I/II)': 2,
  'Appendix I': 3
};

export function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const r = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * r * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function analyzeGuitarBuild(selection, speciesById, options = {}) {
  const workshop = options.workshop || WORKSHOP_PORTLAND;
  const freight = options.freight || 'sea';
  const provenance = options.provenance || 'vetted';
  const salvaged = options.salvaged || {};

  const items = [];
  let minShipCo2 = 0;
  let maxShipCo2 = 0;
  let totalStoredCo2 = 0;
  const citesFlags = [];
  const highGovFlags = [];

  for (const slot of BUILD_SLOTS) {
    const spId = selection[slot.key];
    if (!spId || spId === 'none') continue;
    const sp = speciesById.get(spId);
    if (!sp) continue;

    const isSalvaged = Boolean(salvaged[slot.key]);
    const points = isSalvaged
      ? [{ lat: workshop.lat, lon: workshop.lon }]
      : sp.occurrences?.length
        ? sp.occurrences
        : [{ lat: workshop.lat, lon: workshop.lon }];

    const routes = points.map((pt) => buildSupplyRoute(pt, workshop, sp.region, freight));
    const polyKm = (pts) => {
      let km = 0;
      for (let i = 1; i < pts.length; i++) {
        km += haversineKm(pts[i - 1].lat, pts[i - 1].lon, pts[i].lat, pts[i].lon);
      }
      return km;
    };
    const routeStats = routes.map((rt) => {
      if (freight === 'air') {
        const km = polyKm(rt.waypoints);
        return { km, co2: (slot.rawBilletKg / 1000) * km * 0.602 };
      }
      const seaKm = polyKm(rt.seaWaypoints);
      const landKm = (rt.landLegs || []).reduce((sum, leg) => sum + polyKm(leg), 0);
      return {
        km: seaKm + landKm,
        co2: (slot.rawBilletKg / 1000) * (seaKm * 0.016 + landKm * 0.055)
      };
    });
    const minKm = Math.min(...routeStats.map((r) => r.km));
    const maxKm = Math.max(...routeStats.map((r) => r.km));
    const minPartCo2 = Math.min(...routeStats.map((r) => r.co2));
    const maxPartCo2 = Math.max(...routeStats.map((r) => r.co2));
    minShipCo2 += minPartCo2;
    maxShipCo2 += maxPartCo2;

    const finishedRatio = slot.key === 'top' ? 0.30 : 0.32;
    const storedCo2 = slot.rawBilletKg * finishedRatio * 0.5 * (44 / 12);
    totalStoredCo2 += storedCo2;

    const effectiveRotation = isSalvaged ? 0 : sp.rotation_years;

    if ((CITES_SEVERITY[sp.cites] || 0) > 0 && !isSalvaged && !citesFlags.some((f) => f.species.id === sp.id)) {
      citesFlags.push({ slot: slot.label, species: sp });
    }
    if (sp.governance_risk === 'High' && !isSalvaged && !highGovFlags.some((f) => f.species.id === sp.id)) {
      highGovFlags.push({ slot: slot.label, species: sp });
    }

    items.push({
      slot: slot.key,
      label: slot.label,
      species: sp,
      rawBilletKg: slot.rawBilletKg,
      minKm,
      maxKm,
      minPartCo2,
      maxPartCo2,
      storedCo2,
      effectiveRotation,
      isUncertain: Boolean(sp.is_abstraction) && !isSalvaged,
      points,
      routes
    });
  }

  const totalBilletKg = items.reduce((s, x) => s + x.rawBilletKg, 0);
  const maxRotation =
    totalBilletKg > 0
      ? Math.round(items.reduce((s, x) => s + x.rawBilletKg * x.effectiveRotation, 0) / totalBilletKg)
      : 0;

  const topSp = selection.top && selection.top !== 'none' ? speciesById.get(selection.top) : null;
  const backSp = selection.backSides && selection.backSides !== 'none' ? speciesById.get(selection.backSides) : null;
  const sitkaSp = speciesById.get('sitka_spruce');

  let radiationContrast = 1.0;
  let topVsSitkaThick = 1.0;
  let topRadiation = 0;
  let targetTopMm = 2.65;

  if (topSp) {
    const mTop = computeAcousticMetrics(topSp.density_kg_m3, topSp.youngs_modulus_gpa);
    topRadiation = mTop.radiationRatio;
    if (sitkaSp) {
      const mSitka = computeAcousticMetrics(sitkaSp.density_kg_m3, sitkaSp.youngs_modulus_gpa);
      topVsSitkaThick = relativePlateThickness(mTop.soundSpeedMs, mSitka.soundSpeedMs);
      targetTopMm = 2.65 * topVsSitkaThick;
    }
    if (backSp) {
      const mBack = computeAcousticMetrics(backSp.density_kg_m3, backSp.youngs_modulus_gpa);
      radiationContrast = mTop.radiationRatio / mBack.radiationRatio;
    }
  }

  return {
    items,
    freight,
    provenance,
    minShipCo2,
    maxShipCo2,
    totalStoredCo2,
    maxRotation,
    citesFlags,
    highGovFlags,
    radiationContrast,
    topVsSitkaThick,
    topRadiation,
    targetTopMm
  };
}
