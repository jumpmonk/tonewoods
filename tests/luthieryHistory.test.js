import { describe, it, expect } from 'vitest';
import { GLOBAL_TRADITIONS, decomposeInstrumentValue } from '../js/domain/luthieryHistory.js';

describe('300-Year Global Luthiery Valuation Model', () => {
  it('includes non-Western and Western traditions from Njarka to Concert Violin', () => {
    const ids = GLOBAL_TRADITIONS.map((t) => t.id);
    expect(ids).toContain('njarka');
    expect(ids).toContain('sarangi');
    expect(ids).toContain('oud');
    expect(ids).toContain('bench_guitar');
    expect(ids).toContain('bench_violin');
  });

  it('decomposes price into material, craft, and institutional rent summing exactly to market price', () => {
    for (const item of GLOBAL_TRADITIONS) {
      const dec = decomposeInstrumentValue(item);
      expect(dec.materialCostUsd + dec.baseCraftValue + dec.institutionalRent).toBe(item.marketPriceUsd);
    }
  });
});
