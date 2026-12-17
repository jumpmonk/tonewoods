import { REGIONAL_BIOMES } from '../domain/biomes.js';
import { screenToLonLat } from '../domain/spatial.js';

function pointInPoly(lon, lat, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const intersect = yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function distToSeg(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function findNearestArc(canvas, e, arcHits, maxDist = 8) {
  const rect = canvas.getBoundingClientRect();
  const sx = (e.clientX - rect.left) * (canvas.width / rect.width);
  const sy = (e.clientY - rect.top) * (canvas.height / rect.height);
  let nearest = null;
  let best = maxDist;
  for (const arc of arcHits || []) {
    for (const seg of arc.segments || []) {
      const d = distToSeg(sx, sy, seg.x1, seg.y1, seg.x2, seg.y2);
      if (d < best) {
        best = d;
        nearest = arc;
      }
    }
  }
  return { nearest, rect };
}

export function bindCanvasInteractions(els, state, onRenderAll, onRenderCharts, onSelectWorkshopCoords) {
  const { mapCanvas, ashbyCanvas, mapTooltip, ashbyTooltip } = els;
  let dragging = false;
  let movedPx = 0;
  let dragStart = { x: 0, y: 0, lon: 0, lat: 0 };

  mapCanvas?.addEventListener('mousedown', (e) => {
    dragging = true;
    movedPx = 0;
    dragStart = {
      x: e.clientX,
      y: e.clientY,
      lon: state.viewport.centerLon,
      lat: state.viewport.centerLat
    };
  });

  window.addEventListener('mouseup', () => {
    dragging = false;
  });

  window.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    movedPx = Math.max(movedPx, Math.hypot(e.clientX - dragStart.x, e.clientY - dragStart.y));
    const rect = mapCanvas.getBoundingClientRect();
    const dx = (e.clientX - dragStart.x) * (mapCanvas.width / rect.width);
    const dy = (e.clientY - dragStart.y) * (mapCanvas.height / rect.height);
    const degPerPx = 360 / (256 * 2 ** state.viewport.zoom);
    state.viewport.centerLon = Math.max(-180, Math.min(180, dragStart.lon - dx * degPerPx));
    state.viewport.centerLat = Math.max(-68, Math.min(72, dragStart.lat + dy * degPerPx * 0.72));
    onRenderCharts();
  });

  mapCanvas?.addEventListener('click', (e) => {
    if (movedPx > 5) return;
    if (state.build.pickingShopOnMap || e.shiftKey) {
      const rect = mapCanvas.getBoundingClientRect();
      const sx = (e.clientX - rect.left) * (mapCanvas.width / rect.width);
      const sy = (e.clientY - rect.top) * (mapCanvas.height / rect.height);
      const { lon, lat } = screenToLonLat(sx, sy, state.viewport, mapCanvas.width, mapCanvas.height);
      onSelectWorkshopCoords?.(Number(lat.toFixed(3)), Number(lon.toFixed(3)));
    }
  });

  let scrollHintTimer = null;
  mapCanvas?.addEventListener(
    'wheel',
    (e) => {
      if (!e.ctrlKey && !e.metaKey) {
        if (mapTooltip && !dragging) {
          mapTooltip.innerHTML = 'Pinch or hold <strong>⌘ / Ctrl + scroll</strong> (or use <strong>+ / −</strong>) to zoom map';
          mapTooltip.style.left = '12px';
          mapTooltip.style.top = '12px';
          mapTooltip.classList.remove('hidden');
          clearTimeout(scrollHintTimer);
          scrollHintTimer = setTimeout(() => mapTooltip.classList.add('hidden'), 1400);
        }
        return;
      }
      e.preventDefault();
      const step = Math.max(-0.14, Math.min(0.14, -e.deltaY * 0.0045));
      state.viewport.zoom = Math.max(1.1, Math.min(5.5, state.viewport.zoom + step));
      onRenderCharts();
    },
    { passive: false }
  );

  // Touch drag support for mobile panning
  mapCanvas?.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    const t = e.touches[0];
    dragging = true;
    movedPx = 0;
    dragStart = { x: t.clientX, y: t.clientY, lon: state.viewport.centerLon, lat: state.viewport.centerLat };
  }, { passive: true });

  mapCanvas?.addEventListener('touchmove', (e) => {
    if (!dragging || e.touches.length !== 1) return;
    const t = e.touches[0];
    movedPx = Math.max(movedPx, Math.hypot(t.clientX - dragStart.x, t.clientY - dragStart.y));
    if (movedPx > 6) e.preventDefault();
    const rect = mapCanvas.getBoundingClientRect();
    const dx = (t.clientX - dragStart.x) * (mapCanvas.width / rect.width);
    const dy = (t.clientY - dragStart.y) * (mapCanvas.height / rect.height);
    const degPerPx = 360 / (256 * 2 ** state.viewport.zoom);
    state.viewport.centerLon = Math.max(-180, Math.min(180, dragStart.lon - dx * degPerPx));
    state.viewport.centerLat = Math.max(-68, Math.min(72, dragStart.lat + dy * degPerPx * 0.72));
    onRenderCharts();
  }, { passive: false });

  mapCanvas?.addEventListener('touchend', () => { dragging = false; });

  const findNearest = (canvas, e, hits, maxDist) => {
    const rect = canvas.getBoundingClientRect();
    const sx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const sy = (e.clientY - rect.top) * (canvas.height / rect.height);
    let nearest = null;
    let best = maxDist;
    for (const h of hits) {
      const d = Math.hypot(h.x - sx, h.y - sy);
      if (d < best) {
        best = d;
        nearest = h;
      }
    }
    return { nearest, rect };
  };

  mapCanvas?.addEventListener('mousemove', (e) => {
    if (dragging) return mapTooltip?.classList.add('hidden');
    if (state.build.pickingShopOnMap && mapTooltip) {
      const rect = mapCanvas.getBoundingClientRect();
      const sx = (e.clientX - rect.left) * (mapCanvas.width / rect.width);
      const sy = (e.clientY - rect.top) * (mapCanvas.height / rect.height);
      const { lon, lat } = screenToLonLat(sx, sy, state.viewport, mapCanvas.width, mapCanvas.height);
      mapTooltip.innerHTML = `<strong>Set Custom Workshop</strong><br/>${lat.toFixed(2)}°, ${lon.toFixed(2)}°`;
      mapTooltip.style.left = `${Math.min(rect.width - 180, e.clientX - rect.left + 12)}px`;
      mapTooltip.style.top = `${Math.max(8, e.clientY - rect.top - 12)}px`;
      mapTooltip.classList.remove('hidden');
      return;
    }

    const { nearest, rect } = findNearest(mapCanvas, e, state.mapHits, 11);
    if (nearest) {
      if (state.hoveredId !== nearest.id || state.hoveredArcKey !== null) {
        state.hoveredId = nearest.id;
        state.hoveredArcKey = null;
        onRenderCharts();
      }
      if (mapTooltip) {
        mapTooltip.innerHTML = `<strong>${nearest.commonName}</strong><br/><em>${nearest.scientificName}</em><br/>${nearest.biome}<br/>${nearest.lat.toFixed(2)}°, ${nearest.lon.toFixed(2)}° • CITES: ${nearest.cites}`;
        mapTooltip.style.left = `${Math.min(rect.width - 210, e.clientX - rect.left + 12)}px`;
        mapTooltip.style.top = `${Math.max(8, e.clientY - rect.top - 12)}px`;
        mapTooltip.classList.remove('hidden');
      }
    } else {
      let dirty = false;
      if (state.hoveredId !== null) {
        state.hoveredId = null;
        dirty = true;
      }
      if (state.showArcs && state.arcHits?.length) {
        const { nearest: arc, rect: arcRect } = findNearestArc(mapCanvas, e, state.arcHits, 8);
        if (arc) {
          if (state.hoveredArcKey !== arc.arcKey) {
            state.hoveredArcKey = arc.arcKey;
            dirty = true;
          }
          if (dirty) onRenderCharts();
          if (mapTooltip) {
            const modeLbl = arc.freight === 'air' ? 'Air Billet' : 'Sea + Port Haul';
            const kmStr = Math.abs(arc.maxKm - arc.minKm) > 80 ? `${Math.round(arc.minKm).toLocaleString()}–${Math.round(arc.maxKm).toLocaleString()} km` : `${Math.round(arc.minKm).toLocaleString()} km`;
            mapTooltip.innerHTML = `<strong>${arc.slotLabel}: ${arc.commonName}</strong><br/><span class="muted">${arc.region} • ${modeLbl}</span><br/>Route: <strong>${kmStr}</strong> • <strong>${arc.minPartCo2.toFixed(2)} kg CO₂e</strong><br/>CITES: ${arc.cites}${arc.isUncertain ? ' (Candidate origin)' : ''}`;
            mapTooltip.style.left = `${Math.min(arcRect.width - 220, e.clientX - arcRect.left + 12)}px`;
            mapTooltip.style.top = `${Math.max(8, e.clientY - arcRect.top - 12)}px`;
            mapTooltip.classList.remove('hidden');
          }
          return;
        }
      }
      if (state.hoveredArcKey !== null) {
        state.hoveredArcKey = null;
        dirty = true;
      }
      if (dirty) onRenderCharts();
      if (state.showBiomes && mapTooltip) {
        const rect2 = mapCanvas.getBoundingClientRect();
        const sx2 = (e.clientX - rect2.left) * (mapCanvas.width / rect2.width);
        const sy2 = (e.clientY - rect2.top) * (mapCanvas.height / rect2.height);
        const { lon, lat } = screenToLonLat(sx2, sy2, state.viewport, mapCanvas.width, mapCanvas.height);
        const hitBiome = REGIONAL_BIOMES.find((b) => pointInPoly(lon, lat, b.polygon));
        if (hitBiome) {
          mapTooltip.innerHTML = `<strong>${hitBiome.name}</strong><br/><span class="muted">${hitBiome.region}</span><br/>${hitBiome.climate}`;
          mapTooltip.style.left = `${Math.min(rect2.width - 210, e.clientX - rect2.left + 12)}px`;
          mapTooltip.style.top = `${Math.max(8, e.clientY - rect2.top - 12)}px`;
          mapTooltip.classList.remove('hidden');
          return;
        }
      }
      mapTooltip?.classList.add('hidden');
    }
  });

  ashbyCanvas?.addEventListener('mousemove', (e) => {
    const { nearest, rect } = findNearest(ashbyCanvas, e, state.ashbyHits, 14);
    if (nearest) {
      if (state.hoveredId !== nearest.id || state.hoveredArcKey !== null) {
        state.hoveredId = nearest.id;
        state.hoveredArcKey = null;
        onRenderCharts();
      }
      if (ashbyTooltip) {
        ashbyTooltip.innerHTML = `<strong>${nearest.commonName}</strong><br/>&rho;: ${nearest.density} kg/m³ • c: ${nearest.metrics.soundSpeedMs.toFixed(0)} m/s<br/>R: ${nearest.metrics.radiationRatio.toFixed(2)} • Z: ${nearest.metrics.impedanceMrayl.toFixed(2)} MRayl`;
        ashbyTooltip.style.left = `${Math.min(rect.width - 210, e.clientX - rect.left + 12)}px`;
        ashbyTooltip.style.top = `${Math.max(8, e.clientY - rect.top - 12)}px`;
        ashbyTooltip.classList.remove('hidden');
      }
    } else {
      if (state.hoveredId !== null) {
        state.hoveredId = null;
        onRenderCharts();
      }
      ashbyTooltip?.classList.add('hidden');
    }
  });

  ashbyCanvas?.addEventListener('click', (e) => {
    const { nearest } = findNearest(ashbyCanvas, e, state.ashbyHits, 14);
    if (nearest) {
      state.selectedId = nearest.id;
      onRenderAll();
    }
  });
}
