import { syncCanvasToDisplay } from './canvasDpr.js';
import { renderSupplyChainArcs } from "./buildArcs.js";
import { REGIONAL_BIOMES } from '../domain/biomes.js';
import { lonLatToWorldNorm, worldNormToScreen } from '../domain/spatial.js';

const ROLE_COLORS = {
  soundboard: '#38bdf8',
  back_sides: '#f59e0b',
  neck: '#10b981',
  fingerboard_bridge: '#c084fc'
};

const TILE_HOST = ["server", "arcgisonline", "com"].join(".");
const TILE_URLS = {
  satellite: (z, x, y) =>
    `https://${TILE_HOST}/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`,
  topo: (z, x, y) =>
    `https://${TILE_HOST}/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/${z}/${y}/${x}`
};

const tileCache = new Map();

function getTile(style, z, x, y, onReady) {
  const maxTile = 2 ** z;
  if (y < 0 || y >= maxTile) return null;
  const wrapX = ((x % maxTile) + maxTile) % maxTile;
  const key = `${style}:${z}:${wrapX}:${y}`;
  const cached = tileCache.get(key);
  if (cached) return cached.complete && cached.naturalWidth > 0 ? cached : null;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => onReady?.();
  img.onerror = () => {};
  img.src = (TILE_URLS[style] || TILE_URLS.satellite)(z, wrapX, y);
  tileCache.set(key, img);
  return null;
}

export function renderWorldMap(canvas, speciesList, options) {
  const {
    selectedId = null,
    hoveredId = null,
    basemap = 'satellite',
    showBiomes = true,
    viewport = { centerLon: 8, centerLat: 10, zoom: 1.55 },
    buildAnalysis = null,
    workshop = null,
    showArcs = true,
    hoveredArcKey = null,
    spotlightActive = false,
    onTileLoad = null
  } = options || {};

  const { w, h, dpr } = syncCanvasToDisplay(canvas, 440 / 1040, 1280);
  canvas._logicalSize = { w, h };
  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.scale(dpr, dpr);

  ctx.fillStyle = basemap === 'topo' ? '#d8e2e8' : '#09131d';
  ctx.fillRect(0, 0, w, h);

  // 1. Render XYZ Slippy Map Tiles (Esri World Imagery or World Topo)
  const tileZoom = Math.max(1, Math.min(6, Math.round(viewport.zoom)));
  const numTiles = 2 ** tileZoom;
  const scaleFactor = 2 ** (viewport.zoom - tileZoom);
  const tileScreenPx = 256 * scaleFactor;

  const centerNorm = lonLatToWorldNorm(viewport.centerLon, viewport.centerLat);
  const worldPx = 256 * 2 ** viewport.zoom;
  const topLeftWorldX = centerNorm.x * worldPx - w * 0.5;
  const topLeftWorldY = centerNorm.y * worldPx - h * 0.5;

  const minTx = Math.floor(topLeftWorldX / tileScreenPx) - 1;
  const maxTx = Math.ceil((topLeftWorldX + w) / tileScreenPx) + 1;
  const minTy = Math.max(0, Math.floor(topLeftWorldY / tileScreenPx) - 1);
  const maxTy = Math.min(numTiles - 1, Math.ceil((topLeftWorldY + h) / tileScreenPx) + 1);

  for (let ty = minTy; ty <= maxTy; ty++) {
    for (let tx = minTx; tx <= maxTx; tx++) {
      const img = getTile(basemap, tileZoom, tx, ty, onTileLoad);
      const dx = tx * tileScreenPx - topLeftWorldX;
      const dy = ty * tileScreenPx - topLeftWorldY;
      if (img) {
        ctx.drawImage(img, dx, dy, tileScreenPx + 0.6, tileScreenPx + 0.6);
      }
    }
  }

  // Subtle contrast veil so data points & biome polygons pop cleanly
  ctx.fillStyle = basemap === 'topo' ? 'rgba(15, 23, 42, 0.14)' : 'rgba(8, 14, 22, 0.24)';
  ctx.fillRect(0, 0, w, h);

  // 2. Render Regional Biome Polygons
  if (showBiomes) {
    for (const biome of REGIONAL_BIOMES) {
      ctx.beginPath();
      biome.polygon.forEach(([lon, lat], idx) => {
        const norm = lonLatToWorldNorm(lon, lat);
        const pt = worldNormToScreen(norm.x, norm.y, viewport, w, h);
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.closePath();
      ctx.fillStyle = biome.color;
      ctx.fill();
      ctx.strokeStyle = biome.stroke;
      ctx.lineWidth = 1.3;
      ctx.setLineDash(Array.of(4, 3));
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // 3. Render Botanical Occurrences
  const hitTargets = [];
  let totalPlotted = 0;

  // Draw unselected points first, then highlighted/selected species on top
  const ordered = [...speciesList].sort((a, b) => {
    const aActive = a.id === selectedId || a.id === hoveredId ? 1 : 0;
    const bActive = b.id === selectedId || b.id === hoveredId ? 1 : 0;
    return aActive - bActive;
  });

  for (const sp of ordered) {
    const isActive = sp.id === selectedId || sp.id === hoveredId;
    const color = ROLE_COLORS[sp.role] || '#38bdf8';

    for (const pt of sp.occurrences || []) {
      const norm = lonLatToWorldNorm(pt.lon, pt.lat);
      const { x, y } = worldNormToScreen(norm.x, norm.y, viewport, w, h);
      if (x < -12 || x > w + 12 || y < -12 || y > h + 12) continue;

      const isSpot = isActive && spotlightActive;
      if (isSpot) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, 13, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(52, 211, 153, 0.28)';
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = '#34d399';
        ctx.stroke();
        ctx.restore();
      }
      const r = isSpot ? 6.5 : isActive ? 5.6 : 3.8;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = isSpot ? '#34d399' : color;
      ctx.globalAlpha = isActive ? 1.0 : 0.85;
      ctx.fill();

      ctx.lineWidth = isActive ? 1.8 : 1.0;
      ctx.strokeStyle = isActive ? '#ffffff' : '#0b1015';
      ctx.stroke();

      hitTargets.push({
        id: sp.id,
        commonName: sp.common_name,
        scientificName: sp.scientific_name,
        region: sp.region,
        biome: sp.biome,
        cites: sp.cites,
        lat: pt.lat,
        lon: pt.lon,
        x,
        y
      });
      totalPlotted++;
    }
  }

  ctx.globalAlpha = 1.0;
  let arcHits = [];
  if (showArcs && buildAnalysis && workshop) {
    const spotSp = spotlightActive ? speciesList.find((s) => s.id === selectedId) : null;
    const inBuild = spotSp && buildAnalysis.items?.some((it) => it.species.id === spotSp.id);
    arcHits = renderSupplyChainArcs(ctx, buildAnalysis, workshop, viewport, w, h, hoveredArcKey, inBuild ? null : spotSp);
  }
  ctx.restore();
  return { totalPlotted, hitTargets, arcHits };
}
