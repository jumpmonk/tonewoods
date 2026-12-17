export function projectIsoPoint(lon, lat, zPx, view = {}) {
  const { yawDeg = -18, pitchDeg = 52, scale = 2.05, centerLon = 10, centerLat = 12, cx = 480, cy = 275 } = view;
  const yaw = (yawDeg * Math.PI) / 180;
  const pitch = (pitchDeg * Math.PI) / 180;

  const dx = (lon - centerLon) * scale;
  const dy = -(lat - centerLat) * scale * 1.18;

  const rx = dx * Math.cos(yaw) - dy * Math.sin(yaw);
  const ry = dx * Math.sin(yaw) + dy * Math.cos(yaw);

  const sx = cx + rx;
  const sy = cy + ry * Math.cos(pitch) - zPx * Math.sin(pitch);
  return { x: sx, y: sy };
}

export function computeZSpikes(countries, mode = 'asymmetry') {
  return countries.map((c) => {
    let posHeight = 0;
    let negHeight = 0;
    let posLabel = '';
    let negLabel = '';

    if (mode === 'asymmetry') {
      posHeight = (c.handbuilt_per_100k_pop / 17.0) * 115;
      negHeight = (c.cites_tonewood_export_m3 / 1900.0) * 115;
      posLabel = `${c.handbuilt_per_100k_pop.toFixed(1)}/100k`;
      negLabel = c.cites_tonewood_export_m3 > 0 ? `${c.cites_tonewood_export_m3} m³` : '';
    } else if (mode === 'per_capita') {
      posHeight = (c.guitars_per_1k_pop / 65.0) * 125;
      posLabel = `${c.guitars_per_1k_pop.toFixed(0)}/1k pop`;
    } else {
      negHeight = (c.primary_forest_loss_kha_yr / 1500.0) * 125;
      negLabel = `${c.primary_forest_loss_kha_yr.toFixed(0)} kha/yr`;
    }

    return { country: c, posHeight, negHeight, posLabel, negLabel };
  });
}
