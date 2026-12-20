import { describe, it, expect } from 'vitest';
import { computeAcousticMetrics, relativePlateThickness } from '../js/domain/acoustics.js';
import { filterSpecies, equirectangularProject } from '../js/domain/spatial.js';

describe('Orthotropic Wood Acoustics Physics', () => {
  it('computes sound speed, radiation ratio, and impedance accurately', () => {
    const sitka = computeAcousticMetrics(400, 10.8);
    expect(sitka.soundSpeedMs).toBeCloseTo(5196.15, 1);
    expect(sitka.radiationRatio).toBeCloseTo(12.99, 2);
    expect(sitka.impedanceMrayl).toBeCloseTo(2.08, 2);

    const ebony = computeAcousticMetrics(1030, 17.4);
    expect(ebony.radiationRatio).toBeLessThan(sitka.radiationRatio);
    expect(ebony.impedanceMrayl).toBeGreaterThan(sitka.impedanceMrayl);
  });

  it('computes equal-frequency relative plate thickness correctly', () => {
    expect(relativePlateThickness(5200, 5200)).toBeCloseTo(1.0, 5);
    expect(relativePlateThickness(2600, 5200)).toBeCloseTo(2.0, 5);
  });
});

describe('Spatial Projection & Filtering', () => {
  it('projects prime meridian and equator to exact canvas center', () => {
    const pt = equirectangularProject(0, 0, 800, 400);
    expect(pt.x).toBe(400);
    expect(pt.y).toBe(200);
  });

  it('filters species by region, instrument role, CITES listing, and active build IDs', () => {
    const sample = [
      { id: 'a', region: 'Pacific Northwest', role: 'soundboard', cites: 'None' },
      { id: 'b', region: 'Amazon & Neotropics', role: 'back_sides', cites: 'Appendix I' }
    ];
    expect(filterSpecies(sample, { region: 'Pacific Northwest' })).toHaveLength(1);
    expect(filterSpecies(sample, { cites: 'Appendix I' })[0].id).toBe('b');
    expect(filterSpecies(sample, { cites: 'active_build', buildIds: new Set(['a']) })).toHaveLength(1);
  });
});
