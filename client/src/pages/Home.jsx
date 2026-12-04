import { Link } from "react-router-dom";
import CctvMonitor from "../components/CctvMonitor.jsx";
import PlanSvg from "../components/PlanSvg.jsx";
import { buildQuote } from "../../../server/pricing.js";
import { PACKAGES, picksToAreas, zoneById } from "../zones.js";
import { kes } from "../api.js";

const includes = [
  ["Cameras for each place", "Weatherproof bullet cameras with night vision for outside, discreet domes for inside."],
  ["A recorder and disk that fit", "The recorder and hard disk are sized to the number of cameras, so recordings are kept for about two weeks."],
  ["Cables and power", "Enough cable and power supplies for every camera, counted for inside and outside runs."],
  ["A PDF you can keep", "An itemised quotation with your quotation number. Show it to anyone, and we keep a copy."],
];

export default function Home() {
  const priced = PACKAGES.map((p) => ({ ...p, quote: buildQuote(picksToAreas(p.picks), p.quality) }));

  return (
    <>
      <section className="hero">
        <div className="wrap hero-in">
          <div className="hero-copy">
            <h1 className="display">Every corner covered. Priced in a minute.</h1>
            <p className="lede">
              Pick the places you want to watch, inside or outside. You get the right cameras, the full
              equipment price and a PDF quotation. If you want it installed, a technician comes to you.
            </p>
            <div className="hero-actions">
              <Link to="/quote" className="btn btn-amber btn-big">Get a quote</Link>
              <Link to="/how-it-works" className="btn btn-line-light btn-big">See how it works</Link>
            </div>
          </div>
          <CctvMonitor />
        </div>
        <div className="wrap">
          <ul className="facts">
            <li><b>Full HD or Ultra HD</b><span>Choose 2MP or 5MP pictures</span></li>
            <li><b>Night vision outside</b><span>Weatherproof cameras for gates and yards</span></li>
            <li><b>Technician near you</b><span>Installation priced by your location</span></li>
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2 className="h-lg">What your quotation includes</h2>
          <div className="cols4">
            {includes.map(([t, d]) => (
              <div key={t} className="col">
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <div className="split-plan">
            <PlanSvg picks={{ gate: 1, door: 1, living: 1, compound: 2, backyard: 1 }} label="Sample plan with cameras" />
          </div>
          <div className="split-copy">
            <h2 className="h-lg">Tap a room. See the camera.</h2>
            <p className="lede">
              The quote page is a plan of a house and compound. Tap the gate, the parking, the living room,
              wherever you worry. A camera appears with the area it will watch, and the price updates as you go.
            </p>
            <Link to="/quote" className="btn btn-amber btn-big">Plan your cameras</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2 className="h-lg">Typical setups and what they cost</h2>
          <p className="lede lede-dark">Equipment prices from our current price list. Open one to adjust it to your property.</p>
          <ul className="pkgs">
            {priced.map((p) => (
              <li key={p.id} className="pkg">
                <div className="pkg-main">
                  <h3>{p.name}</h3>
                  <p>{p.blurb}</p>
                </div>
                <p className="pkg-where">
                  {Object.entries(p.picks).map(([id, n]) => `${zoneById[id].name}${n > 1 ? ` (${n})` : ""}`).join(", ")}
                </p>
                <div className="pkg-price">
                  <strong>{kes(p.quote.subtotal)}</strong>
                  <span>{p.quote.totalCameras} cameras, {p.quality === "hd" ? "Ultra HD" : "Full HD"}</span>
                </div>
                <Link to="/quote" state={{ package: p.id }} className="btn btn-black">Open this setup</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section-grey">
        <div className="wrap solar">
          <div>
            <h2 className="h-lg">Cameras only work when there is power.</h2>
          </div>
          <div>
            <p className="lede lede-dark">
              Invata Engineering also designs and installs solar systems. Ask your technician about running
              your cameras and recorder on solar, so they keep watching through a blackout.
            </p>
            <Link to="/solutions#solar" className="link">How CCTV and solar work together</Link>
          </div>
        </div>
      </section>

      <section className="cta">
        <div className="wrap cta-in">
          <h2 className="display display-sm">See your price now.</h2>
          <Link to="/quote" className="btn btn-black btn-big">Get a quote</Link>
        </div>
      </section>
    </>
  );
}
