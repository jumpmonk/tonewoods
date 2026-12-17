import { describe, it, expect } from 'vitest';
import { buildSupplyRoute } from '../js/domain/routing.js';

describe('Maritime Chokepoint & Regional Port Supply Routing', () => {
  const portland = { name: 'Portland, OR', lat: 45.5152, lon: -122.6784 };

  it('routes Indian Ocean sea freight through Malacca and North Pacific with inland port legs', () => {
    const rt = buildSupplyRoute({ lat: 11.41, lon: 76.69 }, portland, 'India & South Asia', 'sea');
    expect(rt.seaWaypoints.length).toBeGreaterThanOrEqual(4);
    expect(rt.landLegs).toHaveLength(2);
    expect(rt.seaWaypoints.some((p) => Math.abs(p.lon - 103.5) < 1)).toBe(true);
  });

  it('routes West African sea freight to Portland through the Panama Canal', () => {
    const rt = buildSupplyRoute({ lat: 3.85, lon: 11.5 }, portland, 'West & Central Africa', 'sea');
    expect(rt.seaWaypoints.some((p) => Math.abs(p.lon - -79.7) < 1)).toBe(true);
  });

  it('uses direct great-circle flight paths when freight mode is air', () => {
    const rt = buildSupplyRoute({ lat: 11.41, lon: 76.69 }, portland, 'India & South Asia', 'air');
    expect(rt.landLegs).toHaveLength(0);
    expect(rt.seaWaypoints.length).toBeGreaterThan(10);
  });
});
