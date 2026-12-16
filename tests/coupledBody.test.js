import { describe, it, expect } from 'vitest';
import { computeGraduationComparison } from '../js/viz/bodyResponsePlot.js';

describe('Orthotropic Plate Graduation Scaling', () => {
  const sitka = {
    density_kg_m3: 400,
    youngs_modulus_gpa: 10.8,
    damping_tan_delta: 0.0068,
    radial_shrink_pct: 4.3,
    tangential_shrink_pct: 7.5
  };
  const cedar = {
    density_kg_m3: 340,
    youngs_modulus_gpa: 7.7,
    damping_tan_delta: 0.0082,
    radial_shrink_pct: 2.4,
    tangential_shrink_pct: 5.0
  };

  it('returns identical thickness and 1.0 mass ratio when wood matches reference', () => {
    const res = computeGraduationComparison(sitka, sitka, 2.65);
    expect(res.equalStiffMm).toBeCloseTo(2.65, 4);
    expect(res.equalFreqMm).toBeCloseTo(2.65, 4);
    expect(res.stiffMassRatio).toBeCloseTo(1.0, 4);
  });

  it('requires thicker plate graduation for lower-modulus Western Red Cedar', () => {
    const res = computeGraduationComparison(cedar, sitka, 2.65);
    expect(res.equalStiffMm).toBeGreaterThan(2.65);
    expect(res.equalFreqMm).toBeGreaterThan(2.65);
  });
});
