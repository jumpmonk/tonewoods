export function filterSpecies(speciesList, { region = 'all', role = 'all', cites = 'all', buildIds = null } = {}) {
  return speciesList.filter((sp) => {
    if (region !== 'all' && sp.region !== region) return false;
    if (role !== 'all' && sp.role !== role) return false;
    if (cites === 'active_build') {
      return buildIds ? buildIds.has(sp.id) : true;
    }
    if (cites !== 'all' && sp.cites !== cites) return false;
    return true;
  });
}

export function equirectangularProject(lon, lat, width, height) {
  const x = ((lon + 180) / 360) * width;
  const y = ((90 - lat) / 180) * height;
  return { x, y };
}

export function lonLatToWorldNorm(lon, lat) {
  const clampedLat = Math.max(-85.05112878, Math.min(85.05112878, lat));
  const x = (lon + 180) / 360;
  const sinLat = Math.sin((clampedLat * Math.PI) / 180);
  const y = 0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI);
  return { x, y };
}

export function worldNormToScreen(nx, ny, viewport, width, height) {
  const worldPx = 256 * 2 ** viewport.zoom;
  const center = lonLatToWorldNorm(viewport.centerLon, viewport.centerLat);
  const x = width * 0.5 + (nx - center.x) * worldPx;
  const y = height * 0.5 + (ny - center.y) * worldPx;
  return { x, y };
}

export function screenToLonLat(sx, sy, viewport, width, height) {
  const worldPx = 256 * 2 ** viewport.zoom;
  const center = lonLatToWorldNorm(viewport.centerLon, viewport.centerLat);
  const nx = center.x + (sx - width * 0.5) / worldPx;
  const ny = center.y + (sy - height * 0.5) / worldPx;
  const lon = nx * 360 - 180;
  const n = Math.PI - 2 * Math.PI * ny;
  const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  return { lon, lat };
}

export function computeRegionSummary(speciesList) {
  const counts = new Map();
  for (const sp of speciesList) {
    counts.set(sp.region, (counts.get(sp.region) || 0) + 1);
  }
  return Array.from(counts.entries()).map(([region, count]) => ({ region, count }));
}
