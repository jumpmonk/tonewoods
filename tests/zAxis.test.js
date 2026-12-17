import { describe, it, expect } from 'vitest';
import { projectIsoPoint, computeZSpikes } from '../js/domain/zAxisMath.js';

describe('2.5D Isometric Z-Axis Map Math', () => {
  it('elevates positive Z spikes upward on screen (smaller Y)', () => {
    const base = projectIsoPoint(-98.6, 39.8, 0, { pitchDeg: 50 });
    const top = projectIsoPoint(-98.6, 39.8, 100, { pitchDeg: 50 });
    expect(top.y).toBeLessThan(base.y);
  });

  it('computes contrasting consumer vs producer spikes', () => {
    const spikes = computeZSpikes(
      [
        { iso3: 'USA', handbuilt_per_100k_pop: 14.5, guitars_per_1k_pop: 62, cites_tonewood_export_m3: 0, primary_forest_loss_kha_yr: 185 },
        { iso3: 'MDG', handbuilt_per_100k_pop: 0.1, guitars_per_1k_pop: 1.8, cites_tonewood_export_m3: 940, primary_forest_loss_kha_yr: 240 }
      ],
      'asymmetry'
    );
    expect(spikes[0].posHeight).toBeGreaterThan(80);
    expect(spikes[1].negHeight).toBeGreaterThan(50);
  });
});
