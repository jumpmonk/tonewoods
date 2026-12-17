import { describe, it, expect } from 'vitest';
import { haversineKm, analyzeGuitarBuild, WORKSHOP_PORTLAND } from '../js/domain/buildAnalysis.js';

describe('Guitar Build Supply-Chain & Carbon Ledger', () => {
  const mockSpecies = new Map([
    [
      'mottled_redwood',
      {
        id: 'mottled_redwood',
        common_name: 'Mottled Coast Redwood',
        cites: 'None',
        governance_risk: 'Low',
        rotation_years: 150,
        is_abstraction: false,
        density_kg_m3: 385,
        youngs_modulus_gpa: 9.4,
        occurrences: [{ lat: 41.2, lon: -124.0 }]
      }
    ],
    [
      'east_indian_rosewood',
      {
        id: 'east_indian_rosewood',
        common_name: 'East Indian Rosewood',
        cites: 'Appendix II',
        governance_risk: 'Moderate',
        rotation_years: 90,
        is_abstraction: false,
        density_kg_m3: 820,
        youngs_modulus_gpa: 12.6,
        occurrences: [{ lat: 11.4, lon: 76.7 }]
      }
    ],
    [
      'pear_unspecified',
      {
        id: 'pear_unspecified',
        common_name: 'Pear (Pyrus spp.)',
        cites: 'None',
        governance_risk: 'Low',
        rotation_years: 45,
        is_abstraction: true,
        density_kg_m3: 695,
        youngs_modulus_gpa: 11.2,
        occurrences: [
          { lat: 46.8, lon: 8.2 },
          { lat: 45.5, lon: -122.6 }
        ]
      }
    ]
  ]);

  it('computes great-circle distance from Western Ghats to Portland', () => {
    const km = haversineKm(11.4, 76.7, WORKSHOP_PORTLAND.lat, WORKSHOP_PORTLAND.lon);
    expect(km).toBeGreaterThan(13000);
    expect(km).toBeLessThan(14500);
  });

  it('models uncertainty ranges for multi-origin woods and air vs sea carbon jump', () => {
    const sel = { top: 'mottled_redwood', backSides: 'east_indian_rosewood', purfling: 'pear_unspecified' };
    const seaRes = analyzeGuitarBuild(sel, mockSpecies, { freight: 'sea', salvaged: { top: true, purfling: true } });
    const airRes = analyzeGuitarBuild(sel, mockSpecies, { freight: 'air', salvaged: { top: true, purfling: true } });

    expect(seaRes.maxShipCo2).toBeGreaterThan(seaRes.minShipCo2);
    expect(airRes.minShipCo2).toBeGreaterThan(seaRes.maxShipCo2 * 20);
    expect(seaRes.maxRotation).toBe(48);
    expect(seaRes.citesFlags).toHaveLength(1);
  });
});
