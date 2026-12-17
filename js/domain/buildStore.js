const STORAGE_KEY = 'tonewoods_saved_builds_v1';

export const SAMPLE_BUILDS = [
  {
    id: 'sample_redwood_myrtle',
    isSample: true,
    name: 'Sample 1: Mottled Redwood / Myrtle',
    specs: 'Asymmetrical • Radial Bracing • Multi-Scale 25.34" / 24.9"',
    woods: {
      top: 'mottled_redwood',
      backSides: 'flamed_oregon_myrtle',
      neck: 'honduran_mahogany',
      fingerboard: 'gaboon_ebony',
      bridge: 'rosewood_unspecified',
      binding: 'gaboon_ebony',
      purfling: 'pear_unspecified'
    },
    salvaged: {
      top: true,
      backSides: false,
      neck: false,
      fingerboard: false,
      bridge: false,
      binding: false,
      purfling: true
    },
    freight: 'sea',
    provenance: 'vetted',
    workshop: { presetId: 'portland', name: 'Portland, OR', lat: 45.5152, lon: -122.6784 }
  },
  {
    id: 'sample_carpathian_eir',
    isSample: true,
    name: 'Sample 2: Carpathian / EIR / Doussié',
    specs: 'Asymmetrical • Radial Bracing • Multi-Scale 25.34" / 24.9"',
    woods: {
      top: 'carpathian_spruce',
      backSides: 'east_indian_rosewood',
      neck: 'honduran_mahogany',
      fingerboard: 'gaboon_ebony',
      bridge: 'doussie',
      binding: 'gaboon_ebony',
      purfling: 'pear_unspecified'
    },
    salvaged: {
      top: false,
      backSides: false,
      neck: false,
      fingerboard: false,
      bridge: false,
      binding: false,
      purfling: true
    },
    freight: 'sea',
    provenance: 'vetted',
    workshop: { presetId: 'portland', name: 'Portland, OR', lat: 45.5152, lon: -122.6784 }
  }
];

function migrateBuildRecord(b) {
  const w = { ...(b.woods || {}) };
  const s = { ...(b.salvaged || {}) };
  if (w.fretboardBridge && !w.fingerboard) {
    w.fingerboard = w.fretboardBridge;
    w.bridge = w.fretboardBridge;
    s.fingerboard = Boolean(s.fretboardBridge);
    s.bridge = Boolean(s.fretboardBridge);
    delete w.fretboardBridge;
    delete s.fretboardBridge;
  }
  if (!w.binding) {
    w.binding = 'none';
    s.binding = false;
  }
  return { ...b, woods: w, salvaged: s };
}

export function loadUserBuilds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(migrateBuildRecord) : [];
  } catch {
    return [];
  }
}

export function getAllBuilds() {
  return [...SAMPLE_BUILDS, ...loadUserBuilds()];
}

export function saveUserBuild(buildObj) {
  const existing = loadUserBuilds();
  const id = buildObj.id && !buildObj.isSample ? buildObj.id : `custom_${Date.now()}`;
  const entry = {
    id,
    isSample: false,
    name: (buildObj.name || '').trim() || 'Custom Instrument',
    specs: (buildObj.specs || '').trim() || 'Custom Luthier Build',
    woods: { ...buildObj.woods },
    salvaged: { ...buildObj.salvaged },
    freight: buildObj.freight || 'sea',
    workshop: { ...buildObj.workshop }
  };
  const idx = existing.findIndex((b) => b.id === id);
  if (idx >= 0) existing[idx] = entry;
  else existing.push(entry);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
  } catch {
    // Ignore storage quota errors
  }
  return entry;
}

export function deleteUserBuild(id) {
  const next = loadUserBuilds().filter((b) => b.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
}
