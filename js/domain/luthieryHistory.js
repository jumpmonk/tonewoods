export const GLOBAL_TRADITIONS = [
  {
    id: 'njarka',
    name: 'Songhai Njarka (Single-String Fiddle)',
    region: 'West Africa (Mali / Niger)',
    standardizationYear: 1650,
    benchHours: 24,
    woodMassKg: 0.35,
    materialsDesc: 'Calabash gourd, lizard/goat skin, horsehair, local hardwood neck',
    marketPriceUsd: 180,
    materialCostUsd: 25,
    institutionalMultiplier: 1.0,
    context: 'Griot/spirit-possession maker-player tradition; value rests in oral lineage rather than commodity auction markets.'
  },
  {
    id: 'kora',
    name: 'Mandinka Kora (21-String Bridge-Harp)',
    region: 'West Africa (Mali / Gambia / Guinea)',
    standardizationYear: 1720,
    benchHours: 95,
    woodMassKg: 1.9,
    materialsDesc: 'Large calabash, cowhide, rosewood/khaya neck & cross-bars',
    marketPriceUsd: 1150,
    materialCostUsd: 140,
    institutionalMultiplier: 1.15,
    context: 'Jeli hereditary craft; deep structural woodworking priced within West African regional economies.'
  },
  {
    id: 'sarangi',
    name: 'Hindustani Sarangi (Bowed 37-String)',
    region: 'South Asia (India)',
    standardizationYear: 1750,
    benchHours: 180,
    woodMassKg: 2.1,
    materialsDesc: 'Single hollowed block of seasoned Tun (Toona ciliata) + goat parchment',
    marketPriceUsd: 1650,
    materialCostUsd: 160,
    institutionalMultiplier: 1.2,
    context: 'Intricate single-block hollowing & sympathetic string fitting; global price depressed by currency & patronage asymmetry.'
  },
  {
    id: 'oud',
    name: 'Levantine / Iraqi Arabic Oud',
    region: 'Middle East (Syria / Iraq / Egypt)',
    standardizationYear: 1700,
    benchHours: 140,
    woodMassKg: 0.95,
    materialsDesc: 'Bent walnut/mahogany/rosewood ribs, spruce/cedar soundboard, ebony pegs',
    marketPriceUsd: 2800,
    materialCostUsd: 260,
    institutionalMultiplier: 1.35,
    context: 'Centuries-old urban guild tradition (Baghdad/Damascus/Cairo); high rib-bending skill without Western symphony scarcity rent.'
  },
  {
    id: 'shamisen',
    name: 'Japanese Tsugaru Shamisen',
    region: 'East Asia (Japan)',
    standardizationYear: 1780,
    benchHours: 130,
    woodMassKg: 1.45,
    materialsDesc: 'Dense Indian Red Sanders (Kouki) or Karin neck, dog/synthetic skin',
    marketPriceUsd: 4800,
    materialCostUsd: 680,
    institutionalMultiplier: 1.65,
    context: 'Preserved by Japanese iemoto guild certification and strict CITES Appendix II Red Sanders material scarcity.'
  },
  {
    id: 'factory_guitar',
    name: 'Pro Factory Steel-String Guitar',
    region: 'North America / East Asia',
    standardizationYear: 1934,
    benchHours: 14,
    woodMassKg: 1.75,
    materialsDesc: 'Sitka spruce top, East Indian rosewood/mahogany body, CNC + line assembly',
    marketPriceUsd: 2400,
    materialCostUsd: 145,
    institutionalMultiplier: 1.4,
    context: 'Industrialized Martin/Gibson X-brace standardization; amortized tooling replaces individual bench hours.'
  },
  {
    id: 'bench_guitar',
    name: 'Master Bench-Built Acoustic Guitar',
    region: 'North America / Europe',
    standardizationYear: 1859,
    benchHours: 195,
    woodMassKg: 1.65,
    materialsDesc: 'Hand-graduated spruce/redwood, radial/falcate bracing, custom multi-scale',
    marketPriceUsd: 10500,
    materialCostUsd: 850,
    institutionalMultiplier: 1.85,
    context: 'High bench-hour innovation (Torres → modern lutherie), anchored by working-musician rather than orchestral endowment pricing.'
  },
  {
    id: 'bench_violin',
    name: 'Concert Bench-Built Violin',
    region: 'Europe / North America',
    standardizationYear: 1700,
    benchHours: 165,
    woodMassKg: 0.42,
    materialsDesc: 'Alpine spruce top, Bosnian/European maple back, ebony fittings',
    marketPriceUsd: 26000,
    materialCostUsd: 850,
    institutionalMultiplier: 4.1,
    context: '300+ years of Cremonese auction provenance & symphony orchestra standardization create ~4x institutional pedigree rent per hour.'
  }
];

export function decomposeInstrumentValue(item) {
  const baseCraftValue = Math.round((item.marketPriceUsd - item.materialCostUsd) / item.institutionalMultiplier);
  const institutionalRent = Math.max(0, item.marketPriceUsd - item.materialCostUsd - baseCraftValue);
  const realizedPerHour = item.marketPriceUsd / Math.max(1, item.benchHours);
  const dollarsPerKgWood = item.marketPriceUsd / Math.max(0.1, item.woodMassKg);

  return {
    ...item,
    baseCraftValue,
    institutionalRent,
    realizedPerHour,
    dollarsPerKgWood
  };
}
