import { useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import PlanSvg from "./PlanSvg.jsx";
import Result from "./Result.jsx";
import { buildQuote } from "../../../server/pricing.js";
import { MAX_CAMERAS_TOTAL } from "../../../server/catalog.js";
import { PACKAGES, picksToAreas, zoneById } from "../zones.js";
import { api, kes } from "../api.js";

export default function Planner() {
  const { state } = useLocation();
  const start = PACKAGES.find((p) => p.id === state?.package);
  const [picks, setPicks] = useState(start ? { ...start.picks } : {});
  const [quality, setQuality] = useState(start?.quality || "standard");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [quote, setQuote] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const ids = Object.keys(picks);
  const total = ids.reduce((s, id) => s + picks[id], 0);
  const estimate = useMemo(
    () => (ids.length ? buildQuote(picksToAreas(picks), quality) : null),
    [picks, quality] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const toggle = (id) =>
    setPicks((p) => {
      if (p[id]) {
        const { [id]: _, ...rest } = p;
        return rest;
      }
      if (Object.values(p).reduce((s, n) => s + n, 0) >= MAX_CAMERAS_TOTAL) return p;
      return { ...p, [id]: 1 };
    });

  const setCount = (id, n) =>
    setPicks((p) => {
      const others = Object.values(p).reduce((s, c) => s + c, 0) - p[id];
      return { ...p, [id]: Math.max(1, Math.min(8, n, MAX_CAMERAS_TOTAL - others)) };
    });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const q = await api("/quotations", {
        method: "POST",
        body: JSON.stringify({ name, phone, quality, areas: picksToAreas(picks) }),
      });
      setQuote(q);
      window.scrollTo({ top: 0 });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (quote) return <Result quote={quote} onNew={() => setQuote(null)} />;

  return (
    <div className="planner">
      <div className="planner-plan">
        <PlanSvg picks={picks} onToggle={toggle} label="Tap a place on the plan to add a camera" />
        <p className="hint">Tap a room or an outside area to put a camera there. The yellow cone shows what it will see.</p>
      </div>

      <form className="planner-panel" onSubmit={submit}>
        <fieldset className="fs">
          <legend className="h-sm">Picture quality</legend>
          <div className="choices">
            <button type="button" className="choice" aria-pressed={quality === "standard"} onClick={() => setQuality("standard")}>
              <b>Full HD</b><span>2MP. Clear and good value.</span>
            </button>
            <button type="button" className="choice" aria-pressed={quality === "hd"} onClick={() => setQuality("hd")}>
              <b>Ultra HD</b><span>5MP. Sharper faces and number plates.</span>
            </button>
          </div>
        </fieldset>

        <div>
          <h2 className="h-sm">Your cameras ({total} of {MAX_CAMERAS_TOTAL})</h2>
          {ids.length === 0 ? (
            <p className="empty">Nothing selected yet. Tap the plan, or <button type="button" className="link" onClick={() => setPicks({ ...PACKAGES[1].picks })}>start with a family home setup</button>.</p>
          ) : (
            <ul className="picked">
              {ids.map((id) => (
                <li key={id}>
                  <div>
                    <b>{zoneById[id].name}</b>
                    <span>{zoneById[id].location === "inside" ? "Inside" : "Outside"}</span>
                  </div>
                  <div className="stepper">
                    <button type="button" onClick={() => setCount(id, picks[id] - 1)} aria-label={`Fewer cameras in ${zoneById[id].name}`}>−</button>
                    <output>{picks[id]}</output>
                    <button type="button" onClick={() => setCount(id, picks[id] + 1)} aria-label={`More cameras in ${zoneById[id].name}`}>+</button>
                    <button type="button" className="x" onClick={() => toggle(id)} aria-label={`Remove ${zoneById[id].name}`}>×</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="estimate" aria-live="polite">
          <span>Equipment estimate</span>
          <strong>{estimate ? kes(estimate.subtotal) : "KES 0"}</strong>
          <small>Cameras, recorder, hard disk, cables and power. Installation is priced by the technician.</small>
        </div>

        <div className="stack">
          <label className="f"><span>Your name</span>
            <input className="in" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required minLength={2} placeholder="Jane Wanjiku" />
          </label>
          <label className="f"><span>Phone number</span>
            <input className="in" value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" required placeholder="0712 345 678" />
          </label>
          {error && <p className="err" role="alert">{error}</p>}
          <button className="btn btn-amber btn-big" disabled={busy || total === 0}>
            {busy ? "Preparing your quotation" : "Get my quotation"}
          </button>
          <p className="note">We save your quotation so a technician can pick it up when you ask for one.</p>
        </div>
      </form>
    </div>
  );
}
