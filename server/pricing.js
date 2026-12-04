import * as C from "./catalog.js";

const clampInt = (v, min, max) => Math.min(max, Math.max(min, Math.floor(Number(v) || 0)));

/**
 * areas: [{ name: string, location: "inside" | "outside", cameras: number }]
 * quality: "standard" | "hd"
 * Returns { areas, items, subtotal, totalCameras, quality } or throws Error with .status = 400
 */
export function buildQuote(areasInput, qualityInput) {
  const quality = qualityInput === "hd" ? "hd" : "standard";
  if (!Array.isArray(areasInput) || areasInput.length === 0) {
    throw Object.assign(new Error("Add at least one area to cover."), { status: 400 });
  }

  const areas = areasInput.slice(0, 30).map((a) => ({
    name: String(a?.name || "Area").trim().slice(0, 40) || "Area",
    location: a?.location === "outside" ? "outside" : "inside",
    cameras: clampInt(a?.cameras, 1, 8),
  }));

  const count = { inside: 0, outside: 0 };
  areas.forEach((a) => (count[a.location] += a.cameras));
  const totalCameras = count.inside + count.outside;

  if (totalCameras > C.MAX_CAMERAS_TOTAL) {
    throw Object.assign(
      new Error(`For more than ${C.MAX_CAMERAS_TOTAL} cameras please request a custom quote.`),
      { status: 400 }
    );
  }

  const items = [];
  const add = (p, qty) => {
    if (qty > 0) items.push({ sku: p.sku, name: p.name, qty, unitPrice: p.price, total: p.price * qty });
  };

  add(C.CAMERAS.outside[quality], count.outside);
  add(C.CAMERAS.inside[quality], count.inside);
  add(C.RECORDERS.find((r) => totalCameras <= r.maxCameras), 1);
  add(C.DISKS[quality].find((d) => totalCameras <= d.maxCameras), 1);
  add(C.CABLE.outside, count.outside);
  add(C.CABLE.inside, count.inside);
  add(C.POWER, totalCameras);

  const subtotal = items.reduce((s, i) => s + i.total, 0);
  return { areas, items, subtotal, totalCameras, quality };
}
