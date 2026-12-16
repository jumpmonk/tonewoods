export const REGIONAL_BIOMES = [
  {
    id: 'pnw_rainforest',
    name: 'Pacific Temperate Rainforest',
    region: 'Pacific Northwest',
    color: 'rgba(56, 189, 248, 0.22)',
    stroke: '#38bdf8',
    climate: 'Cool marine • 1,500–3,500 mm/yr',
    polygon: [
      [-136.0, 58.0], [-126.0, 54.0], [-121.0, 49.0], [-120.5, 44.0],
      [-122.5, 40.5], [-124.8, 42.5], [-125.5, 48.5], [-133.0, 54.5]
    ]
  },
  {
    id: 'amazon_basin',
    name: 'Amazon & Guianan Moist Forest',
    region: 'Amazon & Neotropics',
    color: 'rgba(16, 185, 129, 0.20)',
    stroke: '#10b981',
    climate: 'Equatorial humid • 2,000–3,200 mm/yr',
    polygon: [
      [-77.0, 4.0], [-60.0, 6.5], [-50.0, 1.0], [-48.0, -7.0],
      [-56.0, -14.0], [-68.0, -15.5], [-76.0, -8.0]
    ]
  },
  {
    id: 'mata_atlantica',
    name: 'Mata Atlântica (Atlantic Forest)',
    region: 'Amazon & Neotropics',
    color: 'rgba(245, 158, 11, 0.22)',
    stroke: '#f59e0b',
    climate: 'Subtropical coastal • 1,200–2,200 mm/yr',
    polygon: [
      [-39.0, -8.0], [-36.0, -11.0], [-40.0, -21.0], [-48.5, -26.5],
      [-51.5, -24.0], [-44.5, -18.0], [-41.0, -12.0]
    ]
  },
  {
    id: 'guinean_congolian',
    name: 'Guinean-Congolian Rainforest',
    region: 'West & Central Africa',
    color: 'rgba(192, 132, 252, 0.20)',
    stroke: '#c084fc',
    climate: 'Tropical moist • 1,600–2,800 mm/yr',
    polygon: [
      [-11.0, 8.5], [2.0, 7.2], [10.0, 6.5], [26.0, 4.0],
      [28.0, -4.5], [14.0, -5.5], [8.5, 1.0], [-4.0, 4.8]
    ]
  },
  {
    id: 'western_ghats',
    name: 'Western Ghats & Deccan Monsoon Forest',
    region: 'India & South Asia',
    color: 'rgba(251, 146, 60, 0.22)',
    stroke: '#fb923c',
    climate: 'Monsoon seasonal • 1,800–4,000 mm/yr',
    polygon: [
      [73.2, 19.5], [75.8, 19.0], [78.2, 12.5], [77.6, 8.2],
      [75.4, 9.5], [73.8, 15.0]
    ]
  },
  {
    id: 'madagascar_east',
    name: 'Malagasy Eastern Lowland Forest',
    region: 'Madagascar',
    color: 'rgba(244, 63, 94, 0.22)',
    stroke: '#f43f5e',
    climate: 'Trade-wind humid • 1,500–3,000 mm/yr',
    polygon: [
      [49.2, -12.5], [50.6, -15.5], [48.2, -23.5], [46.8, -24.5],
      [47.2, -19.0], [48.5, -14.0]
    ]
  }
];

REGIONAL_BIOMES.push(
  {
    id: 'appalachian_boreal',
    name: 'Appalachian & Acadian Spruce Forest',
    region: 'Eastern North America',
    color: 'rgba(125, 211, 252, 0.20)',
    stroke: '#7dd3fc',
    climate: 'Cool humid continental • 1,100–1,800 mm/yr',
    polygon: [
      [-84.5, 35.0], [-79.0, 38.0], [-74.0, 44.5], [-68.0, 46.5],
      [-66.5, 44.5], [-73.5, 41.5], [-82.5, 34.5]
    ]
  },
  {
    id: 'alpine_spruce',
    name: 'European Alpine Montane Forest',
    region: 'Europe & Alps',
    color: 'rgba(56, 189, 248, 0.20)',
    stroke: '#38bdf8',
    climate: 'Alpine montane • 1,200–2,400 mm/yr',
    polygon: [
      [6.2, 45.2], [10.5, 47.6], [15.5, 47.8], [14.8, 45.8], [7.8, 44.5]
    ]
  },
  {
    id: 'hawaii_tasmania',
    name: 'Hawaiian & Tasmanian Gondwana Forests',
    region: 'Pacific & Oceania',
    color: 'rgba(52, 211, 153, 0.20)',
    stroke: '#34d399',
    climate: 'Trade-wind / southern temperate • 1,400–3,000 mm/yr',
    polygon: [
      [-160.2, 22.3], [-154.8, 19.0], [-155.8, 18.8], [-160.5, 21.8]
    ]
  }
);
