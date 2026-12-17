export const CLIMATE_EPOCHS = [
  {
    year: 1685,
    id: 'maunder_minimum',
    title: 'Maunder Minimum / Little Ice Age (1645–1715)',
    subtitle: 'Peak solar minimum & volcanic cooling produce dense, narrow-ringed Stradivarius-era Alpine spruce',
    regions: {
      'Europe & Alps': { stress: 18, vpdDelta: -0.35, tempDelta: -1.1, note: 'Short, cool Alpine summers yielded ultra-tight growth rings and high stiffness-to-weight Picea abies.' },
      'Pacific Northwest': { stress: 22, vpdDelta: -0.20, tempDelta: -0.8, note: 'Cool, wet coastal rainforests favored slow, uniform Sitka spruce & red cedar growth.' },
      'Eastern North America': { stress: 25, vpdDelta: -0.18, tempDelta: -0.9, note: 'Long winters & slow ring development in Adirondack red spruce and northern hardwoods.' },
      'Amazon & Neotropics': { stress: 30, vpdDelta: -0.05, tempDelta: -0.4, note: 'Pre-industrial intact Atlantic & Amazonian canopies buffered seasonal moisture swings.' },
      'West & Central Africa': { stress: 34, vpdDelta: 0.04, tempDelta: -0.3, note: 'Stable Guinean-Congolian monsoon regime supporting multi-century ebony & khaya stands.' },
      'India & South Asia': { stress: 38, vpdDelta: 0.08, tempDelta: -0.3, note: 'Periodic monsoon variability across Western Ghats Dalbergia latifolia forests.' },
      Madagascar: { stress: 32, vpdDelta: 0.02, tempDelta: -0.3, note: 'Contiguous eastern rainforest canopy prior to 20th-century fragmentation.' },
      'Pacific & Oceania': { stress: 28, vpdDelta: -0.05, tempDelta: -0.4, note: 'Intact Hawaiian montane cloud forest & Tasmanian Gondwana stands.' }
    }
  },
  {
    year: 1877,
    id: 'monsoon_failure_1877',
    title: '1876–1878 Global Monsoon Failure & Super El Niño',
    subtitle: 'Severe Indo-Pacific drought stresses Western Ghats rosewoods and tropical dry forests',
    regions: {
      'Europe & Alps': { stress: 28, vpdDelta: -0.10, tempDelta: -0.3, note: 'Post-Little Ice Age warming begins gradually widening Alpine spruce ring widths.' },
      'Pacific Northwest': { stress: 31, vpdDelta: 0.05, tempDelta: 0.1, note: 'Relatively mild coastal moisture balance during early industrial logging.' },
      'Eastern North America': { stress: 35, vpdDelta: 0.08, tempDelta: 0.0, note: 'Rapid 19th-century clearing of old-growth Appalachian spruce & walnut.' },
      'Amazon & Neotropics': { stress: 68, vpdDelta: 0.34, tempDelta: 0.6, note: 'Strong El Niño dry-season deficit narrows vessel lumens in neotropical Dalbergia & Swietenia.' },
      'West & Central Africa': { stress: 58, vpdDelta: 0.24, tempDelta: 0.4, note: 'Weakened West African monsoon reduces radial increment in Khaya & Afzelia.' },
      'India & South Asia': { stress: 88, vpdDelta: 0.56, tempDelta: 0.9, note: 'Catastrophic monsoon failure across Deccan & Western Ghats triggers acute canopy water stress.' },
      Madagascar: { stress: 54, vpdDelta: 0.20, tempDelta: 0.3, note: 'Indian Ocean dipole anomaly dries eastern escarpment stands.' },
      'Pacific & Oceania': { stress: 64, vpdDelta: 0.31, tempDelta: 0.5, note: 'Severe eastern Australian & Pacific El Niño drought stress.' }
    }
  },
  {
    year: 1934,
    id: 'dust_bowl_1934',
    title: '1930s North American Dust Bowl & Mid-Century Shift',
    subtitle: 'Continental heatwaves & soil desiccation stress North American hardwoods and conifers',
    regions: {
      'Europe & Alps': { stress: 36, vpdDelta: 0.06, tempDelta: 0.2, note: 'Moderate mid-century warmth; Alpine forestry maintains selective winter-felling standards.' },
      'Pacific Northwest': { stress: 56, vpdDelta: 0.28, tempDelta: 0.5, note: 'Tillamook Burn & dry summers create historic fire-salvage timber supply in Oregon.' },
      'Eastern North America': { stress: 84, vpdDelta: 0.52, tempDelta: 0.9, note: 'Extreme drought across Midwest & Appalachia coincides with American chestnut blight collapse.' },
      'Amazon & Neotropics': { stress: 44, vpdDelta: 0.12, tempDelta: 0.2, note: 'Growing commercial extraction of Brazilian rosewood & Honduran mahogany.' },
      'West & Central Africa': { stress: 46, vpdDelta: 0.14, tempDelta: 0.2, note: 'Colonial-era selective logging expands along coastal river basins.' },
      'India & South Asia': { stress: 48, vpdDelta: 0.15, tempDelta: 0.2, note: 'Expansion of Western Ghats shade-coffee agroforestry with Dalbergia latifolia.' },
      Madagascar: { stress: 45, vpdDelta: 0.12, tempDelta: 0.2, note: 'Early railway & coastal timber clearing begins fragmenting lowland forests.' },
      'Pacific & Oceania': { stress: 50, vpdDelta: 0.18, tempDelta: 0.3, note: 'Ranching expansion in Hawaii reduces native Acacia koa cloud-forest cover.' }
    }
  }
];

CLIMATE_EPOCHS.push(
  {
    year: 1983,
    id: 'sahel_elnino_1983',
    title: '1982–1983 Sahel Megadrought & El Niño Shift',
    subtitle: 'Multi-year African drying and tropical deforestation reshape global tonewood trade',
    regions: {
      'Europe & Alps': { stress: 48, vpdDelta: 0.18, tempDelta: 0.5, note: 'Acid rain and warming summers accelerate earlywood growth in Central European spruce.' },
      'Pacific Northwest': { stress: 52, vpdDelta: 0.22, tempDelta: 0.5, note: 'Transition from old-growth liquidation toward second-growth & salvaged coastal timber.' },
      'Eastern North America': { stress: 46, vpdDelta: 0.16, tempDelta: 0.4, note: 'Gradual recovery of northeastern red spruce following clean-air acid deposition limits.' },
      'Amazon & Neotropics': { stress: 76, vpdDelta: 0.44, tempDelta: 0.8, note: 'Severe 1982–83 El Niño fires & Atlantic Forest loss lead toward 1992 Dalbergia nigra CITES App. I ban.' },
      'West & Central Africa': { stress: 86, vpdDelta: 0.54, tempDelta: 0.9, note: 'Peak Sahel-Guinean drought slows regrowth in Khaya, Sapele & Diospyros stands.' },
      'India & South Asia': { stress: 66, vpdDelta: 0.34, tempDelta: 0.6, note: 'Weak 1982 monsoon prompts stricter Indian state log-export restrictions.' },
      Madagascar: { stress: 70, vpdDelta: 0.38, tempDelta: 0.7, note: 'Intensifying cyclone & drought cycles compound eastern rainforest clearing.' },
      'Pacific & Oceania': { stress: 74, vpdDelta: 0.42, tempDelta: 0.8, note: 'Ash Wednesday bushfires & El Niño drought across SE Australia & Tasmania.' }
    }
  },
  {
    year: 2015,
    id: 'super_elnino_2015',
    title: '2015–2016 Super El Niño & Global VPD Surge',
    subtitle: 'Record tropical heat & vapor pressure deficit precede 2017 genus-wide CITES Dalbergia listing',
    regions: {
      'Europe & Alps': { stress: 72, vpdDelta: 0.45, tempDelta: 1.4, note: 'Central European heatwaves trigger spruce bark-beetle outbreaks and wider earlywood rings.' },
      'Pacific Northwest': { stress: 78, vpdDelta: 0.51, tempDelta: 1.5, note: '2015 snowpack drought drives Alaskan yellow-cedar decline & Cascade wildfire salvage.' },
      'Eastern North America': { stress: 60, vpdDelta: 0.30, tempDelta: 1.1, note: 'Emerald Ash Borer & warmer winters spur urban hardwood salvage.' },
      'Amazon & Neotropics': { stress: 90, vpdDelta: 0.68, tempDelta: 1.7, note: 'Extreme Amazon/Mesoamerican drought & fire pressure; CITES lists all Dalbergia in 2017.' },
      'West & Central Africa': { stress: 80, vpdDelta: 0.52, tempDelta: 1.4, note: 'Lengthening Congo Basin dry season increases canopy VPD and narrow-ring stress.' },
      'India & South Asia': { stress: 82, vpdDelta: 0.55, tempDelta: 1.4, note: 'Severe 2015–16 Indian heatwaves & deficit monsoons stress Western Ghats plantations.' },
      Madagascar: { stress: 88, vpdDelta: 0.62, tempDelta: 1.5, note: 'Acute southern/eastern drought & post-2013 zero-export quota enforcement.' },
      'Pacific & Oceania': { stress: 80, vpdDelta: 0.50, tempDelta: 1.4, note: 'Tasmanian & Indonesian peatland El Niño fires (2015) severely impact Meranti & Gondwana stands.' }
    }
  },
  {
    year: 2026,
    id: 'modern_2026',
    title: '2021–2026 Modern Warming, Heat Domes & Salvage Era',
    subtitle: 'Compounding atmospheric VPD reshapes wood anatomy and makes urban/fire salvage essential',
    regions: {
      'Europe & Alps': { stress: 82, vpdDelta: 0.58, tempDelta: 1.9, note: 'Persistent Alpine warming lowers conifer latewood density (-ρ, -c), elevating surviving high-altitude stock.' },
      'Pacific Northwest': { stress: 86, vpdDelta: 0.64, tempDelta: 1.8, note: 'Post-2021 Heat Dome & summer VPD spikes make windfall, fire & urban salvage central to PNW lutherie.' },
      'Eastern North America': { stress: 68, vpdDelta: 0.38, tempDelta: 1.4, note: 'Rapid-rotation agroforestry (Paulownia) & urban ash/walnut salvage offset forest pressure.' },
      'Amazon & Neotropics': { stress: 94, vpdDelta: 0.76, tempDelta: 2.0, note: '2023–26 record Amazon droughts drive high vessel-narrowing stress (+ρ, -c) & strict CITES controls.' },
      'West & Central Africa': { stress: 85, vpdDelta: 0.60, tempDelta: 1.7, note: 'CoP19 CITES listings (Khaya, Afzelia, Pterocarpus) reflect combined climate & extraction stress.' },
      'India & South Asia': { stress: 84, vpdDelta: 0.58, tempDelta: 1.6, note: 'Volatile monsoon extremes highlight value of shade-grown agroforestry & CITES Annotation #15.' },
      Madagascar: { stress: 92, vpdDelta: 0.70, tempDelta: 1.8, note: 'Severe drought & cyclone compounding pressure on remaining Malagasy rosewood & ebony.' },
      'Pacific & Oceania': { stress: 84, vpdDelta: 0.56, tempDelta: 1.7, note: 'Post-Black Summer recovery & certified Tasmanian/Hawaiian restoration forestry.' }
    }
  }
);

export const LUTHERIE_PIVOTS = [
  {
    year: 1700,
    shortLabel: '1700 Cremona',
    title: '1700 — Cremonese Violin Standardization (Stradivari / Guarneri)',
    detail: 'Peak Little Ice Age (Maunder Minimum) yields ultra-dense, narrow-ringed Alpine spruce, establishing the acoustic benchmark for carved spruce tops.'
  },
  {
    year: 1859,
    shortLabel: '1859 Torres',
    title: '1859 — Torres Fan-Braced Classical Guitar',
    detail: 'Antonio de Torres thins European spruce soundboards (~2.0–2.5 mm) over Spanish cypress and Brazilian rosewood, proving bracing architecture unlocks projection from light plates.'
  },
  {
    year: 1934,
    shortLabel: '1934 Dreadnought',
    title: '1934 — Dreadnought & Scalloped X-Brace Standardization',
    detail: 'Industrial steel-string production locks in Sitka spruce, Brazilian rosewood, and Honduran mahogany, scaling global demand for old-growth timber.'
  },
  {
    year: 1969,
    shortLabel: '1969 EIR Pivot',
    title: '1969–1992 — Brazilian to East Indian Rosewood Transition',
    detail: 'Depletion of Brazil’s Mata Atlântica drives builders to adopt East Indian rosewood ahead of the 1992 CITES Appendix I commercial ban.'
  },
  {
    year: 1998,
    shortLabel: '1998 Falcate/Lattice',
    title: '1995–2015 — Lattice, Double-Top & Falcate/Radial Bracing',
    detail: 'Builders engineer carbon-reinforced falcate braces, Nomex/balsa cores, and radial bracing to extract consistent stiffness from lighter or variable modern tops.'
  },
  {
    year: 2017,
    shortLabel: '2017 Salvage Era',
    title: '2017–2026 — Urban/Fire Salvage, Torrefaction & Domestic Hardwoods',
    detail: 'Following genus-wide CITES rosewood listings and Western heat domes, luthiers turn to kiln-torrefied spruce, salvaged redwood/myrtle, and certified local woods.'
  }
];
