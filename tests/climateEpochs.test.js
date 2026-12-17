import { describe, it, expect } from 'vitest';
import { CLIMATE_EPOCHS, getActiveLutheriePivot, getEpochByYear, getRegionSeries } from '../js/domain/climateEpochs.js';

describe('Historical Climate Epochs & Drought Pressure Model', () => {
  it('interpolates linearly across every year from 1685 to 2026', () => {
    expect(CLIMATE_EPOCHS[0].year).toBe(1685);
    expect(CLIMATE_EPOCHS[CLIMATE_EPOCHS.length - 1].year).toBe(2026);

    const mid = getEpochByYear(1781);
    expect(mid.year).toBe(1781);
    expect(mid.regions['Europe & Alps'].stress).toBe(23);
  });

  it('shows contrasting cool Little Ice Age vs modern warming stress in Europe & PNW', () => {
    const eu = getRegionSeries('Europe & Alps');
    expect(eu[0].tempDelta).toBeLessThan(0);
    expect(eu[eu.length - 1].tempDelta).toBeGreaterThan(1.5);
  });

  it('matches historical lutherie milestones to the active timeline year', () => {
    expect(getActiveLutheriePivot(1705).year).toBe(1700);
    expect(getActiveLutheriePivot(1940).year).toBe(1934);
    expect(getActiveLutheriePivot(2025).year).toBe(2017);
  });
});
