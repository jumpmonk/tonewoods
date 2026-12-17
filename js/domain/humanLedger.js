const HUMAN_PROFILES = {
  'Amazon & Neotropics': {
    trafficking: 88,
    landConflict: 85,
    livelihoodTension: 72,
    summary:
      'Illegal logging in Brazil/Peru intersects with indigenous territory encroachment and armed timber trafficking; FSC community concessions in Guatemala offer a verified counter-model.'
  },
  'West & Central Africa': {
    trafficking: 82,
    landConflict: 74,
    livelihoodTension: 80,
    summary:
      'High-value rosewood (kosso), afzelia, and ebony face severe illicit export pressure; local value-addition initiatives (e.g., Cameroon Crelicam) shift income back to local millworkers.'
  },
  Madagascar: {
    trafficking: 96,
    landConflict: 88,
    livelihoodTension: 90,
    summary:
      'Decades of illegal rosewood & ebony extraction inside Masoala/Marojejy parks fueled political corruption, violence, and a 2013 CITES zero-export quota.'
  },
  'India & South Asia': {
    trafficking: 58,
    landConflict: 45,
    livelihoodTension: 84,
    summary:
      'Dalbergia latifolia is largely grown in shade-coffee agroforestry; blanket CITES permits create heavy compliance burdens for smallholder farmers.'
  },
  'Europe & Alps': {
    trafficking: 32,
    landConflict: 22,
    livelihoodTension: 35,
    summary:
      'EU Timber Regulation enforces strict traceability, though old-growth spruce pockets in the Romanian/Ukrainian Carpathians face illegal logging pressure.'
  },
  'Pacific Northwest': {
    trafficking: 12,
    landConflict: 28,
    livelihoodTension: 30,
    summary:
      'Strong statutory forestry oversight and abundant urban/windfall salvage, though ancient cedar & redwood carry deep First Nations cultural significance.'
  },
  'Eastern North America': {
    trafficking: 14,
    landConflict: 18,
    livelihoodTension: 22,
    summary:
      'Regulated private and state timberlands with active reforestation and low human-rights risk.'
  },
  'Pacific & Oceania': {
    trafficking: 18,
    landConflict: 34,
    livelihoodTension: 40,
    summary:
      'Hawaiian Koa is strictly limited to deadfall and ranch reforestation, honoring native Hawaiian ecological stewardship.'
  },
  'Multi-Region / Uncertain': {
    trafficking: 76,
    landConflict: 70,
    livelihoodTension: 75,
    summary:
      'Unverified chain-of-custody masks whether timber came from benign orchard salvage (e.g., Pear) or laundered conflict-zone rosewood/mahogany.'
  }
};

export const SERIAL_DEPLETION_TIMELINE = [
  { year: 1992, label: 'Brazilian Rosewood', tag: 'App. I Ban', ids: ['brazilian_rosewood'] },
  { year: 2003, label: 'Honduran Mahogany', tag: 'App. II', ids: ['honduran_mahogany', 'mahogany_unspecified'] },
  { year: 2013, label: 'Madagascar Dalbergia', tag: 'Zero Quota', ids: ['madagascar_rosewood'] },
  { year: 2017, label: 'All Dalbergia & Bubinga', tag: 'App. II', ids: ['east_indian_rosewood', 'cocobolo', 'rosewood_unspecified'] },
  { year: 2023, label: 'African Khaya & Doussié', tag: 'CoP19 App. II', ids: ['african_mahogany', 'doussie'] }
];

export function computeHumanLedger(buildAnalysis) {
  const items = buildAnalysis?.items || [];
  const isVetted = (buildAnalysis?.provenance || 'vetted') === 'vetted';
  let finishedKg = 0;
  let rawBilletKg = 0;
  let felledHeartwoodKg = 0;

  let maxTrafficking = 0;
  let maxLandConflict = 0;
  let maxLivelihood = 0;
  const activeRegionNotes = new Map();
  const activeSpeciesIds = new Set();

  for (const item of items) {
    const sp = item.species;
    const isSalvaged = item.effectiveRotation === 0;
    const fKg = item.rawBilletKg * (sp.role === 'soundboard' ? 0.30 : 0.32);
    finishedKg += fKg;
    rawBilletKg += item.rawBilletKg;

    // Quarter-sawn + figure grading waste multiplier (lower for salvaged/reclaimed wood)
    const figureMult = isSalvaged ? 2.4 : sp.landmark ? 9.5 : 6.0;
    felledHeartwoodKg += item.rawBilletKg * figureMult;
    activeSpeciesIds.add(sp.id);

    const prof = HUMAN_PROFILES[sp.region] || HUMAN_PROFILES['Multi-Region / Uncertain'];
    const scale = isSalvaged ? 0.20 : isVetted ? 0.42 : 1.0;
    maxTrafficking = Math.max(maxTrafficking, Math.round(prof.trafficking * scale));
    maxLandConflict = Math.max(maxLandConflict, Math.round(prof.landConflict * scale));
    maxLivelihood = Math.max(maxLivelihood, Math.round(prof.livelihoodTension * (isSalvaged ? 0.20 : isVetted ? 0.55 : 1.0)));

    if (!activeRegionNotes.has(sp.region)) {
      activeRegionNotes.set(sp.region, { region: sp.region, summary: prof.summary, isSalvaged });
    }
  }

  return {
    finishedKg,
    rawBilletKg,
    felledHeartwoodKg,
    maxTrafficking,
    maxLandConflict,
    maxLivelihood,
    maxRotation: buildAnalysis?.maxRotation || 0,
    regionNotes: Array.from(activeRegionNotes.values()),
    activeSpeciesIds
  };
}
