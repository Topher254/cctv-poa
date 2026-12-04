import { useId, useMemo } from "react";
import { ZONES } from "../zones.js";

const RAD = Math.PI / 180;

function conePath(R, half) {
  const x1 = R * Math.cos(-half * RAD), y1 = R * Math.sin(-half * RAD);
  const x2 = R * Math.cos(half * RAD), y2 = R * Math.sin(half * RAD);
  return `M0 0 L${x1.toFixed(1)} ${y1.toFixed(1)} A${R.toFixed(1)} ${R.toFixed(1)} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`;
}

const reduced =
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * picks: { zoneId: cameraCount }
 * onToggle(zoneId): makes zones tappable. Leave it out for a still picture.
 */
export default function PlanSvg({ picks = {}, onToggle, label = "House plan" }) {
  const uid = useId().replace(/:/g, "");
  const interactive = typeof onToggle === "function";
  const zones = useMemo(
    () =>
      ZONES.map((z) => {
        const small = z.h < 40;
        const px = z.x + (small ? 12 : 16);
        const py = z.y + (small ? z.h / 2 : 16);
        const cx = z.x + z.w / 2, cy = z.y + z.h / 2;
        const angle = Math.atan2(cy - py, cx - px) / RAD;
        return { ...z, px, py, angle, R: Math.hypot(z.w, z.h) };
      }),
    []
  );

  return (
    <svg className="plan" viewBox="0 0 400 470" role="group" aria-label={label}>
      <defs>
        {zones.map((z) => (
          <clipPath id={`${uid}-${z.id}`} key={z.id}>
            <rect x={z.x} y={z.y} width={z.w} height={z.h} />
          </clipPath>
        ))}
      </defs>

      <rect x="8" y="8" width="384" height="454" fill="#fff" stroke="#000" strokeWidth="2" />
      <rect x="56" y="104" width="288" height="178" fill="#EDEDED" stroke="#000" strokeWidth="3" />
      <rect x="8" y="444" width="384" height="18" fill="#000" />
      <text x="200" y="457" textAnchor="middle" fontSize="10" fill="#fff" fontWeight="600">Street</text>

      {zones.map((z) => {
        const count = picks[z.id] || 0;
        const on = count > 0;
        const props = interactive
          ? {
              role: "button",
              tabIndex: 0,
              "aria-pressed": on,
              "aria-label": `${z.name}, ${z.location}${on ? `, ${count} camera${count > 1 ? "s" : ""}` : ""}`,
              onClick: () => onToggle(z.id),
              onKeyDown: (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onToggle(z.id);
                }
              },
            }
          : { "aria-hidden": true };
        return (
          <g key={z.id} className={"zone" + (on ? " on" : "") + (interactive ? " tap" : "")} {...props}>
            <rect x={z.x} y={z.y} width={z.w} height={z.h} className="zone-box" />
            <text
              x={z.x + z.w / 2 + (z.h < 40 ? 8 : 0)}
              y={z.y + z.h / 2 + 4.5}
              textAnchor="middle"
              className="zone-label"
              fontSize={z.h < 40 ? 11.5 : 13}
            >
              {z.name}
            </text>
            {on && (
              <g clipPath={`url(#${uid}-${z.id})`}>
                <g transform={`translate(${z.px} ${z.py}) rotate(${z.angle.toFixed(1)})`}>
                  <g>
                    {!reduced && (
                      <animateTransform
                        attributeName="transform"
                        type="rotate"
                        values="-14;14;-14"
                        dur="5s"
                        repeatCount="indefinite"
                      />
                    )}
                    <path d={conePath(z.R, 26)} fill="#FFB000" fillOpacity="0.38" stroke="#000" strokeOpacity="0.5" strokeWidth="0.75" />
                  </g>
                </g>
              </g>
            )}
            {on && (
              <>
                <rect x={z.px - 8} y={z.py - 5} width="16" height="10" fill="#000" />
                <circle cx={z.px + 3} cy={z.py} r="2.6" fill="#FFB000" />
                <circle cx={z.x + z.w - 11} cy={z.y + 11} r="8" fill="#000" />
                <text x={z.x + z.w - 11} y={z.y + 14.5} textAnchor="middle" fontSize="10" fontWeight="800" fill="#FFB000">
                  {count}
                </text>
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}
