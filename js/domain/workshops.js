export const WORKSHOP_PRESETS = [
  { id: 'portland', name: 'Portland, OR', lat: 45.5152, lon: -122.6784 },
  { id: 'nazareth', name: 'Nazareth, PA', lat: 40.7404, lon: -75.3096 },
  { id: 'bend', name: 'Bend, OR', lat: 44.0582, lon: -121.3153 },
  { id: 'bozeman', name: 'Bozeman, MT', lat: 45.677, lon: -111.0429 },
  { id: 'el_cajon', name: 'El Cajon, CA', lat: 32.7948, lon: -116.9625 },
  { id: 'victoria', name: 'Victoria, BC', lat: 48.4284, lon: -123.3656 },
  { id: 'granada', name: 'Granada, Spain', lat: 37.1773, lon: -3.5986 },
  { id: 'tokyo', name: 'Tokyo, Japan', lat: 35.6762, lon: 139.6503 },
  { id: 'custom', name: 'Custom Lat / Lon', lat: 45.5152, lon: -122.6784 }
];

export function resolveWorkshop(workshopState) {
  if (!workshopState) return WORKSHOP_PRESETS[0];
  const preset = WORKSHOP_PRESETS.find((w) => w.id === workshopState.presetId);
  if (preset && preset.id !== 'custom') return preset;
  const lat = Math.max(-85, Math.min(85, Number(workshopState.lat) || 0));
  const lon = Math.max(-180, Math.min(180, Number(workshopState.lon) || 0));
  return {
    id: 'custom',
    name: workshopState.name?.trim() || `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`,
    lat,
    lon
  };
}
