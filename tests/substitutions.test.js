import { describe, it, expect } from 'vitest';
import { findAcousticSubstitutes } from '../js/domain/substitutions.js';

describe('Acoustic Equivalence & Substitution Finder', () => {
  const eir = {
    id: 'east_indian_rosewood',
    role: 'back_sides',
    density_kg_m3: 820,
    youngs_modulus_gpa: 12.6,
    damping_tan_delta: 0.0067
  };
  const ziricote = {
    id: 'ziricote',
    role: 'back_sides',
    density_kg_m3: 810,
    youngs_modulus_gpa: 13.1,
    damping_tan_delta: 0.0066
  };
  const balsa = {
    id: 'balsa',
    role: 'back_sides',
    density_kg_m3: 160,
    youngs_modulus_gpa: 3.4,
    damping_tan_delta: 0.012
  };
  const sitka = {
    id: 'sitka_spruce',
    role: 'soundboard',
    density_kg_m3: 400,
    youngs_modulus_gpa: 10.8,
    damping_tan_delta: 0.0068
  };

  it('ranks acoustically closer species ahead of distant species and respects role filter', () => {
    const matches = findAcousticSubstitutes(eir, [eir, ziricote, balsa, sitka], { sameRoleOnly: true });
    expect(matches.map((m) => m.species.id)).toEqual(['ziricote', 'balsa']);
    expect(matches[0].similarityPct).toBeGreaterThan(90);
  });
});
