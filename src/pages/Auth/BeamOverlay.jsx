import { useId } from "react";

export default function BeamOverlay({ originX, originY, targetY, className = "beam-overlay" }) {
  const ids = {
    gradHalo:   useId(),
    gradBody:   useId(),
    gradCore:   useId(),
    gradSource: useId(),
    gradImpact: useId(),
    blurHalo:   useId(),
    blurBody:   useId(),
    blurSource: useId(),
    blurImpact: useId(),
  };

  const beamLen = 700;

  // Direction vector: from eye toward aimed point on the left
  const aimX = 16;
  const aimY = targetY;
  const dx = aimX - originX;
  const dy = aimY - originY;
  const dist = Math.sqrt(dx * dx + dy * dy) || 1;
  const nx = dx / dist;
  const ny = dy / dist;
  const px = -ny; // perpendicular
  const py = nx;

  // Far end of the beam
  const fx = originX + nx * beamLen;
  const fy = originY + ny * beamLen;

  const cone = (spread) =>
    `${originX},${originY} ${fx + px * spread},${fy + py * spread} ${fx - px * spread},${fy - py * spread}`;

  return (
    <svg className={className} preserveAspectRatio="none">
      <defs>
        <linearGradient id={ids.gradHalo} gradientUnits="userSpaceOnUse"
          x1={originX} y1={originY} x2={fx} y2={fy}>
          <stop offset="0%"   stopColor="#fde68a" stopOpacity="0.6" />
          <stop offset="50%"  stopColor="#facc15" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
        </linearGradient>

        <linearGradient id={ids.gradBody} gradientUnits="userSpaceOnUse"
          x1={originX} y1={originY} x2={fx} y2={fy}>
          <stop offset="0%"   stopColor="#fef3c7" stopOpacity="0.82" />
          <stop offset="55%"  stopColor="#facc15" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
        </linearGradient>

        <linearGradient id={ids.gradCore} gradientUnits="userSpaceOnUse"
          x1={originX} y1={originY} x2={fx} y2={fy}>
          <stop offset="0%"   stopColor="#ffffff" stopOpacity="1" />
          <stop offset="35%"  stopColor="#fef9c3" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
        </linearGradient>

        <radialGradient id={ids.gradSource} cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor="#ffffff" stopOpacity="1" />
          <stop offset="45%"  stopColor="#fde68a" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
        </radialGradient>

        <radialGradient id={ids.gradImpact} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fffbe9" stopOpacity="0.98" />
          <stop offset="38%" stopColor="#fde68a" stopOpacity="0.78" />
          <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
        </radialGradient>

        <filter id={ids.blurHalo}><feGaussianBlur stdDeviation="9" /></filter>
        <filter id={ids.blurBody}><feGaussianBlur stdDeviation="4" /></filter>
        <filter id={ids.blurSource}><feGaussianBlur stdDeviation="5" /></filter>
        <filter id={ids.blurImpact}><feGaussianBlur stdDeviation="4.5" /></filter>
      </defs>

      {/* Outer halo */}
      <polygon className="beam-halo"
        points={cone(95)}
        fill={`url(#${ids.gradHalo})`}
        filter={`url(#${ids.blurHalo})`}
        opacity="0.6"
      />

      {/* Body */}
      <polygon className="beam-body"
        points={cone(55)}
        fill={`url(#${ids.gradBody})`}
        filter={`url(#${ids.blurBody})`}
        opacity="0.75"
      />

      {/* Sharp bright core */}
      <polygon className="beam-core"
        points={cone(20)}
        fill={`url(#${ids.gradCore})`}
        opacity="0.92"
      />

      {/* Source glow at eye position */}
      <ellipse className="beam-source"
        cx={originX} cy={originY}
        rx="20" ry="20"
        fill={`url(#${ids.gradSource})`}
        filter={`url(#${ids.blurSource})`}
      />

      {/* Impact glow at the beam end */}
      <circle className="beam-impact"
        cx={aimX} cy={aimY}
        r="52"
        fill={`url(#${ids.gradImpact})`}
        filter={`url(#${ids.blurImpact})`}
      />
    </svg>
  );
}
