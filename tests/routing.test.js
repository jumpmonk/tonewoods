import { describe, it, expect } from 'vitest';
import { buildSupplyRoute } from '../js/domain/routing.js';

describe('Maritime Chokepoint & Regional Port Supply Routing', () => {
  const portland = { name: 'Portland, OR', lat: 45.5152, lon: -122.6784 };

  it('routes Indian Ocean sea freight through Malacca and North Pacific into West Coast port', () => {
    const rt = buildSupplyRoute({ lat: 11.41, lon: 76.69 }, portland, 'India & South Asia', 'sea');
    expect(rt.seaWaypoints.some((p) => Math.abs(p.lon - 103.5) < 1)).toBe(true);
    expect(rt.summary).toContain('Port of Portland');
  });

  it('routes West African and European sea freight via US East Coast CITES ports + cross-country rail/truck', () => {
    const afr = buildSupplyRoute({ lat: 3.85, lon: 11.5 }, portland, 'West & Central Africa', 'sea');
    const eur = buildSupplyRoute({ lat: 46.8, lon: 25.5 }, portland, 'Europe & Alps', 'sea');
    expect(afr.summary).toContain('Newark / Savannah');
    expect(afr.summary).toContain('Cross-Country Rail/Truck');
    expect(eur.summary).toContain('Newark / Savannah');
  });

  it('uses direct great-circle flight paths when freight mode is air', () => {
    const rt = buildSupplyRoute({ lat: 11.41, lon: 76.69 }, portland, 'India & South Asia', 'air');
    expect(rt.landLegs).toHaveLength(0);
    expect(rt.seaWaypoints.length).toBeGreaterThan(10);
  });
});
