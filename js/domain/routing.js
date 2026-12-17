const EXPORT_PORTS = {
  'India & South Asia': { name: 'Cochin / Mangalore', lat: 10.5, lon: 76.0, basin: 'indian' },
  Madagascar: { name: 'Toamasina', lat: -18.15, lon: 49.4, basin: 'indian' },
  'West & Central Africa': { name: 'Douala / Libreville', lat: 2.2, lon: 9.5, basin: 'east_atlantic' },
  'Amazon & Neotropics': { name: 'Santos / Belém', lat: -12.0, lon: -42.0, basin: 'west_atlantic' },
  'Europe & Alps': { name: 'Rotterdam / Constanța', lat: 51.9, lon: 4.1, basin: 'europe' },
  'Pacific & Oceania': { name: 'Honolulu / Burnie', lat: 5.0, lon: 155.0, basin: 'pacific' },
  'Pacific Northwest': { name: 'Local Mill / Portland', lat: 45.5, lon: -122.7, basin: 'local_na' },
  'Eastern North America': { name: 'Appalachian Rail/Road', lat: 40.5, lon: -78.5, basin: 'local_na' }
};

const IMPORT_PORTS = {
  us_west: { name: 'Port of Portland / Seattle', lat: 46.2, lon: -124.0, coast: 'us_west' },
  us_la: { name: 'Port of Los Angeles', lat: 33.7, lon: -118.3, coast: 'us_west' },
  us_east: { name: 'Port of Newark / Savannah', lat: 36.5, lon: -76.0, coast: 'us_east' },
  eu: { name: 'Port of Rotterdam', lat: 51.9, lon: 4.1, coast: 'eu' },
  eu_med: { name: 'Port of Algeciras / Valencia', lat: 37.5, lon: -2.5, coast: 'eu' },
  asia: { name: 'Port of Tokyo', lat: 35.5, lon: 139.8, coast: 'asia' }
};

const PANAMA = { lat: 9.1, lon: -79.7 };
const GIBRALTAR = { lat: 35.9, lon: -5.6 };
const SUEZ = { lat: 30.5, lon: 32.3 };
const MALACCA = { lat: 1.4, lon: 103.5 };
const NORTH_PACIFIC = { lat: 43.0, lon: -165.0 };

function degDist(a, b) {
  return Math.hypot(a.lat - b.lat, a.lon - b.lon);
}

function selectImportPort(workshop, expBasin) {
  // North American workshops: European & African specialty hardwoods enter via USFWS CITES ports
  // on the US East Coast (Newark/Savannah) and move west by intermodal rail/LTL truck.
  if (workshop.lon < -50 && workshop.lat > 20) {
    if (expBasin === 'europe' || expBasin === 'east_atlantic') {
      return IMPORT_PORTS.us_east;
    }
    if (workshop.lon > -100) return IMPORT_PORTS.us_east;
    return workshop.lat < 37 ? IMPORT_PORTS.us_la : IMPORT_PORTS.us_west;
  }
  const candidates = Object.values(IMPORT_PORTS);
  return candidates.reduce((best, p) => (degDist(p, workshop) < degDist(best, workshop) ? p : best));
}

function interpolateGreatCircle(p1, p2, steps = 14) {
  const toRad = (d) => (d * Math.PI) / 180;
  const toDeg = (r) => (r * 180) / Math.PI;
  const lat1 = toRad(p1.lat);
  const lon1 = toRad(p1.lon);
  const lat2 = toRad(p2.lat);
  const lon2 = toRad(p2.lon);

  const d =
    2 *
    Math.asin(
      Math.sqrt(
        Math.sin((lat2 - lat1) / 2) ** 2 +
          Math.cos(lat1) * Math.cos(lat2) * Math.sin((lon2 - lon1) / 2) ** 2
      )
    );
  if (d < 1e-5) return [p1, p2];

  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const A = Math.sin((1 - f) * d) / Math.sin(d);
    const B = Math.sin(f * d) / Math.sin(d);
    const x = A * Math.cos(lat1) * Math.cos(lon1) + B * Math.cos(lat2) * Math.cos(lon2);
    const y = A * Math.cos(lat1) * Math.sin(lon1) + B * Math.cos(lat2) * Math.sin(lon2);
    const z = A * Math.sin(lat1) + B * Math.sin(lat2);
    pts.push({ lat: toDeg(Math.atan2(z, Math.hypot(x, y))), lon: toDeg(Math.atan2(y, x)) });
  }
  return pts;
}

export function buildSupplyRoute(origin, workshop, region, freight = 'sea') {
  if (degDist(origin, workshop) < 0.8) {
    return {
      waypoints: [origin, workshop],
      seaWaypoints: [],
      landLegs: [[origin, workshop]],
      summary: 'Local regional haul'
    };
  }

  if (freight === 'air') {
    const gc = interpolateGreatCircle(origin, workshop, 18);
    return {
      waypoints: gc,
      seaWaypoints: gc,
      landLegs: [],
      summary: 'Direct air cargo'
    };
  }

  if (
    (region === 'Pacific Northwest' || region === 'Eastern North America') &&
    workshop.lon < -50 &&
    workshop.lat > 20
  ) {
    return {
      waypoints: [origin, workshop],
      seaWaypoints: [],
      landLegs: [[origin, workshop]],
      summary: 'Overland rail/truck'
    };
  }

  const exp = EXPORT_PORTS[region] || { name: 'Export Port', lat: origin.lat, lon: origin.lon, basin: 'west_atlantic' };
  const imp = selectImportPort(workshop, exp.basin);
  const seaNodes = [{ lat: exp.lat, lon: exp.lon }];

  if (imp.coast === 'us_west') {
    if (exp.basin === 'indian') {
      seaNodes.push(MALACCA, { lat: 22.0, lon: 135.0 }, NORTH_PACIFIC);
    } else if (exp.basin === 'pacific') {
      seaNodes.push({ lat: 30.0, lon: -155.0 });
    } else if (exp.basin === 'west_atlantic') {
      seaNodes.push({ lat: 11.0, lon: -75.0 }, PANAMA, { lat: 18.0, lon: -106.0 });
    }
  } else if (imp.coast === 'us_east') {
    if (exp.basin === 'indian') {
      seaNodes.push({ lat: 12.5, lon: 43.5 }, SUEZ, GIBRALTAR, { lat: 34.0, lon: -42.0 });
    } else if (exp.basin === 'pacific') {
      seaNodes.push(PANAMA, { lat: 22.0, lon: -78.0 });
    } else if (exp.basin === 'europe') {
      seaNodes.push({ lat: 46.0, lon: -38.0 });
    } else if (exp.basin === 'east_atlantic') {
      seaNodes.push({ lat: 18.0, lon: -40.0 });
    }
  } else if (imp.coast === 'eu') {
    if (exp.basin === 'indian') {
      seaNodes.push({ lat: 12.5, lon: 43.5 }, SUEZ, GIBRALTAR);
    } else if (exp.basin === 'pacific') {
      seaNodes.push(MALACCA, { lat: 12.5, lon: 43.5 }, SUEZ, GIBRALTAR);
    }
  } else if (imp.coast === 'asia') {
    if (exp.basin === 'indian') {
      seaNodes.push(MALACCA, { lat: 18.0, lon: 118.0 });
    } else if (exp.basin !== 'pacific') {
      seaNodes.push(PANAMA, NORTH_PACIFIC);
    }
  }

  seaNodes.push({ lat: imp.lat, lon: imp.lon });

  // Add realistic I-80/I-84 waypoint when crossing North America from East Coast port to West Coast shop
  const finalOverland =
    imp.coast === 'us_east' && workshop.lon < -110
      ? [{ lat: imp.lat, lon: imp.lon }, { lat: 41.2, lon: -96.0 }, workshop]
      : [{ lat: imp.lat, lon: imp.lon }, workshop];

  const landLegs = [[origin, { lat: exp.lat, lon: exp.lon }], finalOverland];

  return {
    waypoints: [origin, ...seaNodes, ...finalOverland.slice(1)],
    seaWaypoints: seaNodes,
    landLegs,
    summary: `${exp.name} → ${imp.name}${imp.coast === 'us_east' && workshop.lon < -110 ? ' + Cross-Country Rail/Truck' : ''}`
  };
}
