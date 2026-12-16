import { computeAcousticMetrics } from './acoustics.js';

export const BODY_ARCHETYPES = {
  asym_000: { name: 'Asymmetrical Multi-Scale 000', volumeL: 13.9, topAreaCm2: 1120, holeDiaMm: 98 },
  standard_om: { name: 'Standard 000 / OM', volumeL: 13.5, topAreaCm2: 1100, holeDiaMm: 98 },
  dreadnought: { name: 'Dreadnought', volumeL: 17.8, topAreaCm2: 1340, holeDiaMm: 100 },
  parlor: { name: 'Small Parlor (00)', volumeL: 10.6, topAreaCm2: 910, holeDiaMm: 92 }
};

export const BRACING_MODES = {
  radial: { name: 'Radial Bracing (Low Mass / High Isotropic Stiffness)', stiffMult: 1.12, massMult: 0.94, dampMult: 0.92 },
  x_brace: { name: 'Scalloped X-Brace (Traditional)', stiffMult: 1.0, massMult: 1.0, dampMult: 1.0 },
  falcate: { name: 'Falcate Lattice (Carbon-Reinforced)', stiffMult: 1.18, massMult: 0.92, dampMult: 0.90 }
};

const AIR_RHO = 1.21;
const AIR_C = 343.0;

export function solveCoupledBody(topSpecies, backSpecies, cfg = {}) {
  const body = BODY_ARCHETYPES[cfg.archetype] || BODY_ARCHETYPES.asym_000;
  const brace = BRACING_MODES[cfg.bracing] || BRACING_MODES.radial;
  const topMm = Math.max(2.0, Math.min(3.4, Number(cfg.topMm) || 2.65));
  const backMm = Math.max(1.8, Math.min(3.2, Number(cfg.backMm) || 2.4));

  const topM = computeAcousticMetrics(topSpecies.density_kg_m3, topSpecies.youngs_modulus_gpa);
  const backM = computeAcousticMetrics(backSpecies.density_kg_m3, backSpecies.youngs_modulus_gpa);

  const areaTop = (body.topAreaCm2 * 1e-4) * 0.38;
  const areaBack = (body.topAreaCm2 * 1e-4) * 0.37;
  const volM3 = body.volumeL * 1e-3;
  const rHole = ((body.holeDiaMm || 98) * 0.5) * 1e-3;
  const areaHole = Math.PI * rHole * rHole;
  const lEff = 0.038 + 1.7 * rHole;

  // Uncoupled piston masses (kg) and stiffnesses (N/m)
  const mTop = topSpecies.density_kg_m3 * (topMm * 1e-3) * areaTop * 1.18 * brace.massMult;
  const mBack = backSpecies.density_kg_m3 * (backMm * 1e-3) * areaBack * 1.22;
  const mAir = AIR_RHO * areaHole * lEff;

  const fTop0 = 158.0 * (topM.soundSpeedMs / 5196.2) * (topMm / 2.65) * Math.sqrt(brace.stiffMult) * (1120 / body.topAreaCm2);
  const fBack0 = 194.0 * (backM.soundSpeedMs / 3920.0) * (backMm / 2.4) * (1120 / body.topAreaCm2);

  const kTop = mTop * (2 * Math.PI * fTop0) ** 2;
  const kBack = mBack * (2 * Math.PI * fBack0) ** 2;
  const kAir = (AIR_RHO * AIR_C ** 2 * areaHole ** 2) / volM3;

  const etaTop = (topSpecies.damping_tan_delta || 0.007) * 2.2 * brace.dampMult;
  const etaBack = (backSpecies.damping_tan_delta || 0.007) * 2.4;
  const etaAir = 0.045;

  const cTop = etaTop * Math.sqrt(kTop * mTop);
  const cBack = etaBack * Math.sqrt(kBack * mBack);
  const cAir = etaAir * Math.sqrt(kAir * mAir);

  // Pneumatic cavity pressure coupling constants
  const gTop = (AIR_RHO * AIR_C ** 2 * areaTop) / volM3;
  const gBack = (AIR_RHO * AIR_C ** 2 * areaBack) / volM3;

  const curve = [];
  for (let f = 60; f <= 340; f += 1) {
    const w = 2 * Math.PI * f;
    // Coupled steady-state admittance proxy via modal superposition of the 3 coupled poles
    const z1 = Math.hypot(kAir - mAir * w * w, w * cAir);
    const z2 = Math.hypot(kTop - mTop * w * w, w * cTop);
    const z3 = Math.hypot(kBack - mBack * w * w, w * cBack);

    const vAir = (w * areaHole * 0.14) / z1;
    const vTop = (w * (1 + gTop / (kAir + 1e4))) / z2;
    const vBack = (w * (gBack / (kBack + 1e4)) * 1.65) / z3;

    const totalMobility = (vTop + vBack * 0.72 + vAir * 1.15) * 1000;
    const splDb = 52 + 20 * Math.log10(Math.max(0.05, totalMobility));
    curve.push({ f, mobility: totalMobility, splDb });
  }

  // Extract the 3 coupled resonance peaks: T(1,1)1 Air, T(1,1)2 Top, T(2,1) Back
  const findPeak = (fMin, fMax) =>
    curve.filter((p) => p.f >= fMin && p.f <= fMax).reduce((best, p) => (p.mobility > best.mobility ? p : best), curve[0]);

  const fAirUncoupled = (1 / (2 * Math.PI)) * Math.sqrt(kAir / mAir);
  const airPeak = findPeak(Math.max(72, Math.round(fAirUncoupled - 12)), Math.min(108, Math.round(fAirUncoupled + 8)));
  const topPeak = findPeak(130, 210);
  const backPeak = findPeak(185, 290);

  return {
    curve,
    peaks: { air: airPeak, top: topPeak, back: backPeak },
    topMobilityPeak: topPeak.mobility,
    topEffectiveMassG: Math.round(mTop * 1000),
    backEffectiveMassG: Math.round(mBack * 1000),
    couplingWarning: Math.abs(fBack0 - fTop0) < 22
  };
}
