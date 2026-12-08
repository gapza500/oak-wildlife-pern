import countryBorders from './country-borders.json';

export const MAP_BOUNDS = Object.freeze({ west: 96.5, south: 5, east: 106.5, north: 21 });

// These anchors identify public parks, islands, lakes, beaches, and protected areas.
// They are exhibition wayfinding anchors—not wildlife observations or nesting sites.
export const STATION_ANCHORS = Object.freeze({
  'camera-tower': {
    code: 'A1', region: 'ป่าทับลาน', short: 'เสือ · กล้องป่า', latitude: 14.2, longitude: 101.917,
    sourceLabel: 'อุทยานแห่งชาติทับลาน', sourceUrl: 'https://portal.dnp.go.th/Content/nationalpark?contentId=35325', side: 'right', displayOffset: { x: 38, y: -20 },
  },
  seagrass: {
    code: 'A2', region: 'ชายฝั่งตรัง', short: 'พะยูน · หญ้าทะเล', latitude: 7.24722, longitude: 99.39222,
    sourceLabel: 'เกาะลิบง จังหวัดตรัง', sourceUrl: 'https://en.wikipedia.org/wiki/Ko_Libong', side: 'left', featured: true, displayOffset: { x: 5, y: -12 },
  },
  'songkhla-dolphin': {
    code: 'A3', region: 'ทะเลสาบสงขลา', short: 'โลมา · ทะเลสาบ', latitude: 7.215966, longitude: 100.468922,
    sourceLabel: 'ทะเลสาบสงขลา', sourceUrl: 'https://geonames.nga.mil/geon-ags/rest/services/RESEARCH/GIS_OUTPUT/MapServer/0/524611', side: 'right', displayOffset: { x: 34, y: -2 },
  },
  'rest-table': {
    code: 'B1', region: 'ชายป่าเขาใหญ่', short: 'ลิง · อาหารจากคน', latitude: 14.35, longitude: 101.44,
    sourceLabel: 'อุทยานแห่งชาติเขาใหญ่', sourceUrl: 'https://www.khaoyainationalpark.com/about/get-to-know', side: 'left', featured: true, displayOffset: { x: -25, y: -25 },
  },
  'dark-beach': {
    code: 'B2', region: 'หาดท้ายเหมือง', short: 'เต่า · แสงชายหาด', latitude: 8.438461, longitude: 98.233346,
    sourceLabel: 'อุทยานแห่งชาติเขาลำปี–หาดท้ายเหมือง', sourceUrl: 'https://www.yellowpages.co.th/en/profile/Khao-Lampi-Hat-Thai-Mueang-National-Park-8Z9LzFyuF', side: 'right', displayOffset: { x: -5, y: -5 },
  },
  'elephant-road': {
    code: 'B3', region: 'ป่าตะวันออก', short: 'ช้าง · ถนนป่า', latitude: 13.2, longitude: 101.73333,
    sourceLabel: 'เขตรักษาพันธุ์สัตว์ป่าเขาอ่างฤๅไน', sourceUrl: 'https://www.tourismthailand.org/Attraction/khao-ang-rue-nai-wildlife-preserve-area', side: 'right', displayOffset: { x: 42, y: 34 },
  },
});

export const SEA_LABELS = Object.freeze([
  { label: 'ทะเลอันดามัน', latitude: 10.3, longitude: 97.2 },
  { label: 'อ่าวไทย', latitude: 10.1, longitude: 103.5 },
]);

export function projectGeoPoint({ latitude, longitude }, bounds = MAP_BOUNDS) {
  return {
    x: ((longitude - bounds.west) / (bounds.east - bounds.west)) * 100,
    y: ((bounds.north - latitude) / (bounds.north - bounds.south)) * 100,
  };
}

export function borderPath(coordinates) {
  return coordinates.map(([longitude, latitude], index) => {
    const point = projectGeoPoint({ longitude, latitude });
    return `${index ? 'L' : 'M'}${point.x.toFixed(3)} ${point.y.toFixed(3)}`;
  }).join(' ');
}

export const COUNTRY_BORDER_PATHS = Object.freeze(countryBorders.segments.map(borderPath));
