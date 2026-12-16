/**
 * Standard orthotropic wood acoustics equations
 * Sources: USDA FPL Wood Handbook; Wegst (2006) Am. J. Bot.
 */

export function computeAcousticMetrics(densityKgM3, youngsModulusGpa) {
  const rho = Number(densityKgM3);
  const eGpa = Number(youngsModulusGpa);
  if (!Number.isFinite(rho) || !Number.isFinite(eGpa) || rho <= 0 || eGpa <= 0) {
    throw new Error('Density and Young modulus must be positive finite numbers');
  }

  const ePa = eGpa * 1e9;
  const soundSpeedMs = Math.sqrt(ePa / rho);
  const radiationRatio = soundSpeedMs / rho;
  const impedanceMrayl = (rho * soundSpeedMs) / 1e6;

  return {
    soundSpeedMs,
    radiationRatio,
    impedanceMrayl
  };
}

/**
 * Relative plate thickness required to match a reference fundamental bending frequency
 * for equal plate dimensions: f ~ (h / L^2) * sqrt(E / rho) => h_rel = c_ref / c
 */
export function relativePlateThickness(targetSoundSpeedMs, refSoundSpeedMs) {
  if (targetSoundSpeedMs <= 0 || refSoundSpeedMs <= 0) {
    throw new Error('Sound speeds must be positive');
  }
  return refSoundSpeedMs / targetSoundSpeedMs;
}
