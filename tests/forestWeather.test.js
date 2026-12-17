import { describe, it, expect } from 'vitest';
import { classifyCanopyStress } from '../js/domain/forestWeather.js';

describe('Live Forest Canopy Vapor Pressure Deficit (VPD) Classifier', () => {
  it('flags high drought and fire-salvage pressure when VPD >= 1.6 kPa', () => {
    const res = classifyCanopyStress(1.85, 0.14);
    expect(res.level).toBe('High');
    expect(res.cssClass).toBe('risk');
  });

  it('flags low stress in cool humid forest conditions', () => {
    const res = classifyCanopyStress(0.42, 0.34);
    expect(res.level).toBe('Low');
    expect(res.cssClass).toBe('ok');
  });
});
