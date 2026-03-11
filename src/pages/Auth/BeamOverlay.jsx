import { useId } from "react";

export default function BeamOverlay({ beamY }) {
  const gradientId = useId();
  const blurId = useId();
  const tipX = 400;
  const originX = -10;
  const spread = 38;

  return (
    <svg className="beam-overlay" preserveAspectRatio="none">
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#facc15" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#facc15" stopOpacity="0.03" />
        </linearGradient>
        <filter id={blurId}>
          <feGaussianBlur stdDeviation="2" />
        </filter>
      </defs>

      <polygon
        points={`${originX},${beamY} ${tipX},${beamY - spread} ${tipX},${beamY + spread}`}
        fill={`url(#${gradientId})`}
        filter={`url(#${blurId})`}
        opacity="0.35"
      />
      <polygon
        points={`${originX},${beamY} ${tipX},${beamY - spread * 0.6} ${tipX},${beamY + spread * 0.6}`}
        fill={`url(#${gradientId})`}
        opacity="0.55"
      />
    </svg>
  );
}
