import { screenToLonLat } from '../domain/spatial.js';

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

  mapCanvas?.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      state.viewport.zoom = Math.max(1.1, Math.min(5.5, state.viewport.zoom + (e.deltaY < 0 ? 0.35 : -0.35)));
      onRenderCharts();
    },
    { passive: false }
  );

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
      if (state.hoveredId !== nearest.id) {
        state.hoveredId = nearest.id;
        onRenderCharts();
      }
      if (mapTooltip) {
        mapTooltip.innerHTML = `<strong>${nearest.commonName}</strong><br/><em>${nearest.scientificName}</em><br/>${nearest.biome}<br/>${nearest.lat.toFixed(2)}°, ${nearest.lon.toFixed(2)}° • CITES: ${nearest.cites}`;
        mapTooltip.style.left = `${Math.min(rect.width - 210, e.clientX - rect.left + 12)}px`;
        mapTooltip.style.top = `${Math.max(8, e.clientY - rect.top - 12)}px`;
        mapTooltip.classList.remove('hidden');
      }
    } else {
      if (state.hoveredId !== null) {
        state.hoveredId = null;
        onRenderCharts();
      }
      mapTooltip?.classList.add('hidden');
    }
  });

  ashbyCanvas?.addEventListener('mousemove', (e) => {
    const { nearest, rect } = findNearest(ashbyCanvas, e, state.ashbyHits, 14);
    if (nearest) {
      if (state.hoveredId !== nearest.id) {
        state.hoveredId = nearest.id;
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
