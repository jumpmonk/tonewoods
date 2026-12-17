import { describe, it, expect } from 'vitest';
import {
  classifyHardwoodOrigin,
  computeConvexHull,
  getClimateDriftTarget
} from '../js/domain/ashbyOverlays.js';

describe('Ashby Plot Political & Climate Overlays', () => {
  it('classifies tropical vs temperate hardwoods while excluding soundboards and abstractions', () => {
    expect(classifyHardwoodOrigin({ role: 'back_sides', region: 'India & South Asia', is_abstraction: false })).toBe('tropical');
    expect(classifyHardwoodOrigin({ role: 'back_sides', region: 'Pacific Northwest', is_abstraction: false })).toBe('temperate');
    expect(classifyHardwoodOrigin({ role: 'soundboard', region: 'Pacific Northwest', is_abstraction: false })).toBeNull();
    expect(classifyHardwoodOrigin({ role: 'purfling_rosette', region: 'Multi-Region / Uncertain', is_abstraction: true })).toBeNull();
  });

  it('computes a valid 2D convex hull polygon', () => {
    const pts = [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 5, y: 3 },
      { x: 10, y: 10 },
      { x: 0, y: 10 }
    ];
    const hull = computeConvexHull(pts);
    expect(hull).toHaveLength(4);
  });

  it('scales climate drift from dense Little Ice Age rings (1685) to modern warming & drought (2026)', () => {
    const spruce1685 = getClimateDriftTarget(
      { id: 'carpathian_spruce', role: 'soundboard', region: 'Europe & Alps', density_kg_m3: 395 },
      { soundSpeedMs: 5277 },
      1685
    );
    const spruce2026 = getClimateDriftTarget(
      { id: 'carpathian_spruce', role: 'soundboard', region: 'Europe & Alps', density_kg_m3: 395 },
      { soundSpeedMs: 5277 },
      2026
    );
    const rosewood2026 = getClimateDriftTarget(
      { id: 'east_indian_rosewood', role: 'back_sides', region: 'India & South Asia', density_kg_m3: 820 },
      { soundSpeedMs: 3920 },
      2026
    );
    expect(spruce1685.targetRho).toBeGreaterThan(395);
    expect(spruce2026.targetRho).toBeLessThan(395);
    expect(rosewood2026.targetRho).toBeGreaterThan(820);
    expect(rosewood2026.targetSpeed).toBeLessThan(3920);
  });
});
