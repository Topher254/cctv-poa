// Zones on the house plan. Coordinates are for a 400 x 470 SVG.
export const ZONES = [
  { id: "backyard", name: "Backyard", location: "outside", x: 24, y: 24, w: 352, h: 62 },
  { id: "bedroom", name: "Bedroom", location: "inside", x: 64, y: 112, w: 86, h: 72 },
  { id: "kitchen", name: "Kitchen", location: "inside", x: 156, y: 112, w: 86, h: 72 },
  { id: "office", name: "Office", location: "inside", x: 248, y: 112, w: 88, h: 72 },
  { id: "living", name: "Living room", location: "inside", x: 64, y: 190, w: 172, h: 84 },
  { id: "corridor", name: "Corridor", location: "inside", x: 242, y: 190, w: 94, h: 84 },
  { id: "door", name: "Front door", location: "outside", x: 120, y: 284, w: 110, h: 28 },
  { id: "compound", name: "Compound", location: "outside", x: 24, y: 322, w: 204, h: 82 },
  { id: "parking", name: "Parking", location: "outside", x: 240, y: 300, w: 136, h: 104 },
  { id: "gate", name: "Main gate", location: "outside", x: 140, y: 410, w: 120, h: 30 },
];

export const zoneById = Object.fromEntries(ZONES.map((z) => [z.id, z]));

// Ready-made setups used on the home page and as quote starting points
export const PACKAGES = [
  {
    id: "starter",
    name: "Gate and door",
    blurb: "Know who arrives and who leaves. A good first system for a small home.",
    quality: "standard",
    picks: { gate: 1, door: 1, living: 1 },
  },
  {
    id: "family",
    name: "Family home",
    blurb: "The whole compound, the front door and the main rooms inside.",
    quality: "standard",
    picks: { gate: 1, compound: 1, backyard: 1, door: 1, living: 1, corridor: 1 },
  },
  {
    id: "business",
    name: "Shop or small business",
    blurb: "Sharper Ultra HD pictures for faces, number plates and the till.",
    quality: "hd",
    picks: { gate: 1, parking: 2, door: 1, living: 2, office: 1, corridor: 1 },
  },
];

export const picksToAreas = (picks) =>
  Object.entries(picks).map(([id, cameras]) => ({
    name: zoneById[id].name,
    location: zoneById[id].location,
    cameras,
  }));
