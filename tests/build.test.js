import { describe, it, expect } from 'vitest';
import { analyzeGuitarBuild, haversineKm } from '../js/domain/buildAnalysis.js';

describe('Guitar Build Supply-Chain & Carbon Ledger', () => {
  it('computes great-circle distance from Western Ghats to Portland', () => {
    const km = haversineKm(11.2, 76.2, 45.5152, -122.6784);
    expect(km).toBeGreaterThan(13000);
    expect(km).toBeLessThan(14500);
  });

  it('models uncertainty ranges for multi-origin woods and air vs sea carbon jump', () => {
    const mockSpecies = new Map([
      ['mottled_redwood', { id: 'mottled_redwood', common_name: 'Redwood', role: 'soundboard', cites: 'None', governance_risk: 'Low', rotation_years: 120, density_kg_m3: 375, youngs_modulus_gpa: 9.2, occurrences: [{ lat: 41.3, lon: -124.0 }] }],
      ['flamed_oregon_myrtle', { id: 'flamed_oregon_myrtle', common_name: 'Myrtle', role: 'back_sides', cites: 'None', governance_risk: 'Low', rotation_years: 60, density_kg_m3: 575, youngs_modulus_gpa: 10.3, occurrences: [{ lat: 42.4, lon: -124.4 }] }],
      ['mahogany_unspecified', { id: 'mahogany_unspecified', common_name: 'Mahogany', role: 'neck', cites: 'Appendix II', governance_risk: 'High', rotation_years: 65, is_abstraction: true, density_kg_m3: 540, youngs_modulus_gpa: 10.5, occurrences: [{ lat: 15.0, lon: -88.0 }, { lat: -10.0, lon: -65.0 }, { lat: 6.0, lon: -1.5 }] }],
      ['gaboon_ebony', { id: 'gaboon_ebony', common_name: 'Ebony', role: 'fingerboard_bridge', cites: 'None', governance_risk: 'High', rotation_years: 100, density_kg_m3: 1030, youngs_modulus_gpa: 16.9, occurrences: [{ lat: 0.4, lon: 9.5 }] }],
      ['pear_unspecified', { id: 'pear_unspecified', common_name: 'Pear', role: 'purfling_rosette', cites: 'None', governance_risk: 'Moderate', rotation_years: 45, is_abstraction: true, density_kg_m3: 690, youngs_modulus_gpa: 11.2, occurrences: [{ lat: 45.5, lon: -122.6 }] }]
    ]);

    const sel = {
      top: 'mottled_redwood',
      backSides: 'flamed_oregon_myrtle',
      neck: 'mahogany_unspecified',
      fingerboard: 'gaboon_ebony',
      bridge: 'gaboon_ebony',
      binding: 'none',
      purfling: 'pear_unspecified'
    };

    const seaRes = analyzeGuitarBuild(sel, mockSpecies, { freight: 'sea', salvaged: { top: true, purfling: true } });
    const airRes = analyzeGuitarBuild(sel, mockSpecies, { freight: 'air', salvaged: { top: true, purfling: true } });

    expect(seaRes.maxShipCo2).toBeGreaterThan(seaRes.minShipCo2);
    expect(airRes.minShipCo2).toBeGreaterThan(seaRes.maxShipCo2 * 20);
    expect(seaRes.maxRotation).toBe(57);
    expect(seaRes.citesFlags).toHaveLength(1);
  });
});
