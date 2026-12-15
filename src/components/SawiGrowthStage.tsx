interface SawiGrowthStageProps {
  stage: 1 | 7 | 14 | 21 | 28;
  size?: number;
}

/**
 * Ilustrasi SVG sawi samhong hidroponik sistem wick
 * untuk milestone hari ke-1, 7, 14, 21, dan 28.
 */
export function SawiGrowthStage({ stage, size = 96 }: SawiGrowthStageProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className="sawi-stage-svg"
      role="img"
      aria-label={`Visualisasi sawi samhong hari ke-${stage}`}
    >
      {/* Wadah netpot & sumbu flanel */}
      <path
        d="M34 72 L66 72 L61 90 L39 90 Z"
        fill="#cbd5e1"
        stroke="#94a3b8"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect x="31" y="68" width="38" height="6" rx="3" fill="#94a3b8" />
      <rect x="47" y="88" width="6" height="10" rx="2" fill="#e2e8f0" />

      {stage === 1 && (
        <g className="sawi-foliage">
          <path
            d="M50 68 L50 53"
            stroke="#22c55e"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path d="M50 55 Q39 48 37 54 Q40 61 50 57 Z" fill="#4ade80" />
          <path d="M50 55 Q61 48 63 54 Q60 61 50 57 Z" fill="#22c55e" />
        </g>
      )}

      {stage === 7 && (
        <g className="sawi-foliage">
          <path
            d="M50 68 L42 46"
            stroke="#16a34a"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M50 68 L58 46"
            stroke="#16a34a"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <ellipse cx="38" cy="44" rx="10" ry="7" transform="rotate(-25 38 44)" fill="#4ade80" />
          <ellipse cx="62" cy="44" rx="10" ry="7" transform="rotate(25 62 44)" fill="#22c55e" />
          <ellipse cx="50" cy="40" rx="8" ry="11" fill="#86efac" />
          <path d="M50 68 L50 42" stroke="#15803d" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}

      {stage === 14 && (
        <g className="sawi-foliage">
          <ellipse cx="30" cy="48" rx="13" ry="8" transform="rotate(-30 30 48)" fill="#22c55e" />
          <ellipse cx="70" cy="48" rx="13" ry="8" transform="rotate(30 70 48)" fill="#16a34a" />
          <ellipse cx="37" cy="36" rx="11" ry="13" transform="rotate(-18 37 36)" fill="#4ade80" />
          <ellipse cx="63" cy="36" rx="11" ry="13" transform="rotate(18 63 36)" fill="#4ade80" />
          <ellipse cx="50" cy="33" rx="10" ry="14" fill="#86efac" />
          <path d="M44 68 L50 46 L56 68" fill="#bbf7d0" />
        </g>
      )}

      {stage === 21 && (
        <g className="sawi-foliage">
          {/* Hari 21: daun semakin lebar, roset padat */}
          <ellipse cx="27" cy="49" rx="14" ry="9" transform="rotate(-32 27 49)" fill="#16a34a" />
          <ellipse cx="73" cy="49" rx="14" ry="9" transform="rotate(32 73 49)" fill="#16a34a" />
          <ellipse cx="33" cy="35" rx="13" ry="14" transform="rotate(-20 33 35)" fill="#22c55e" />
          <ellipse cx="67" cy="35" rx="13" ry="14" transform="rotate(20 67 35)" fill="#22c55e" />
          <ellipse cx="43" cy="28" rx="10" ry="15" transform="rotate(-8 43 28)" fill="#4ade80" />
          <ellipse cx="57" cy="28" rx="10" ry="15" transform="rotate(8 57 28)" fill="#4ade80" />
          <ellipse cx="50" cy="28" rx="9" ry="14" fill="#86efac" />
          <path d="M42 68 Q50 51 58 68 Z" fill="#dcfce7" />
        </g>
      )}

      {stage === 28 && (
        <g className="sawi-foliage">
          <ellipse cx="24" cy="48" rx="15" ry="10" transform="rotate(-34 24 48)" fill="#15803d" />
          <ellipse cx="76" cy="48" rx="15" ry="10" transform="rotate(34 76 48)" fill="#15803d" />
          <ellipse cx="30" cy="34" rx="14" ry="15" transform="rotate(-24 30 34)" fill="#22c55e" />
          <ellipse cx="70" cy="34" rx="14" ry="15" transform="rotate(24 70 34)" fill="#22c55e" />
          <ellipse cx="41" cy="25" rx="12" ry="16" transform="rotate(-12 41 25)" fill="#4ade80" />
          <ellipse cx="59" cy="25" rx="12" ry="16" transform="rotate(12 59 25)" fill="#4ade80" />
          <ellipse cx="50" cy="24" rx="11" ry="16" fill="#86efac" />
          <path d="M41 68 Q50 50 59 68 Z" fill="#dcfce7" />
        </g>
      )}
    </svg>
  );
}
