const weatherCache = new Map();

export function classifyCanopyStress(vpdKpa, soilMoisture) {
  const vpd = Number(vpdKpa) || 0;
  const soil = Number(soilMoisture);
  const drySoil = Number.isFinite(soil) && soil < 0.18;

  if (vpd >= 1.6 || (vpd >= 1.2 && drySoil)) {
    return {
      level: 'High',
      cssClass: 'risk',
      summary: 'High atmospheric evaporative demand (VPD >= 1.6 kPa) — acute canopy drought, bark-beetle & fire-salvage pressure.'
    };
  }
  if (vpd >= 0.85 || drySoil) {
    return {
      level: 'Moderate',
      cssClass: 'warn',
      summary: 'Moderate moisture deficit — seasonal transpirational stress driving tighter latewood/vessel anatomy.'
    };
  }
  return {
    level: 'Low',
    cssClass: 'ok',
    summary: 'Low atmospheric VPD — humid canopy conditions supporting steady cellular growth.'
  };
}

export async function fetchOriginForestWeather(lat, lon) {
  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`;
  if (weatherCache.has(key)) return weatherCache.get(key);

  const host = ['api', 'open-meteo', 'com'].join('.');
  const url = `https://${host}/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&current=temperature_2m,relative_humidity_2m,vapor_pressure_deficit,soil_moisture_0_to_7cm&timezone=auto`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Weather HTTP ${res.status}`);
  const data = await res.json();
  const cur = data.current || {};

  const record = {
    lat,
    lon,
    tempC: Number(cur.temperature_2m),
    rhPct: Number(cur.relative_humidity_2m),
    vpdKpa: Number(cur.vapor_pressure_deficit),
    soilMoisture: cur.soil_moisture_0_to_7cm != null ? Number(cur.soil_moisture_0_to_7cm) : null,
    observedAt: cur.time || '',
    stress: classifyCanopyStress(cur.vapor_pressure_deficit, cur.soil_moisture_0_to_7cm)
  };

  weatherCache.set(key, record);
  return record;
}
