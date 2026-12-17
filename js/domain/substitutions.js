import { computeAcousticMetrics } from './acoustics.js';

function normVec(sp) {
  const m = computeAcousticMetrics(sp.density_kg_m3, sp.youngs_modulus_gpa);
  return [
    (sp.density_kg_m3 - 340) / 840,
    (m.soundSpeedMs - 3600) / 2000,
    (m.radiationRatio - 3.5) / 11.5,
    ((sp.damping_tan_delta || 0.0075) - 0.0055) / 0.0045
  ];
}

export function findAcousticSubstitutes(targetSpecies, allSpecies, options = {}) {
  const { sameRoleOnly = true, limit = 4 } = options;
  if (!targetSpecies || !Array.isArray(allSpecies)) return [];

  const targetVec = normVec(targetSpecies);
  const targetMetrics = computeAcousticMetrics(
    targetSpecies.density_kg_m3,
    targetSpecies.youngs_modulus_gpa
  );

  const candidates = allSpecies.filter((sp) => {
    if (sp.id === targetSpecies.id) return false;
    if (sameRoleOnly && sp.role !== targetSpecies.role) return false;
    return true;
  });

  return candidates
    .map((sp) => {
      const vec = normVec(sp);
      const dist = Math.hypot(
        vec[0] - targetVec[0],
        vec[1] - targetVec[1],
        vec[2] - targetVec[2],
        vec[3] - targetVec[3]
      );
      const similarityPct = Math.max(0, Math.min(99, Math.round((1 - dist / 1.6) * 100)));
      const metrics = computeAcousticMetrics(sp.density_kg_m3, sp.youngs_modulus_gpa);

      return {
        species: sp,
        metrics,
        distance: dist,
        similarityPct,
        rhoDeltaPct: ((sp.density_kg_m3 - targetSpecies.density_kg_m3) / targetSpecies.density_kg_m3) * 100,
        speedDeltaPct: ((metrics.soundSpeedMs - targetMetrics.soundSpeedMs) / targetMetrics.soundSpeedMs) * 100,
        rotationDeltaYrs: (sp.rotation_years || 60) - (targetSpecies.rotation_years || 60)
      };
    })
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit);
}
