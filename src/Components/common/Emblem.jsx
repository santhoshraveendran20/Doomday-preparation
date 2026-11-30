import "./emblem.css";

/*
 * Original, hand-drawn emblems — simple geometric marks that evoke each
 * hero without copying any studio artwork. Colors come from the item's
 * `palette` in mockdata.js and are passed as SVG fill attributes.
 */

// Points for an n-pointed star centered on (cx, cy).
function starPoints(cx, cy, outer, inner, count = 5) {
  const points = [];
  for (let index = 0; index < count * 2; index += 1) {
    const radius = index % 2 === 0 ? outer : inner;
    const angle = (Math.PI / count) * index - Math.PI / 2;
    points.push(`${(cx + radius * Math.cos(angle)).toFixed(2)},${(cy + radius * Math.sin(angle)).toFixed(2)}`);
  }
  return points.join(" ");
}

// Positions spaced evenly around a circle.
function ringPositions(count, radius, cx = 50, cy = 50) {
  const list = [];
  for (let index = 0; index < count; index += 1) {
    const angle = ((Math.PI * 2) / count) * index - Math.PI / 2;
    list.push({ x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) });
  }
  return list;
}

const STONE_COLORS = ["#7B2FBE", "#2F6FE4", "#D7263D", "#F28C28", "#2BA84A", "#F2C14E"];

function EmblemShape({ name, a, b, c }) {
  if (name === "shield") {
    return (
      <g>
        <circle cx="50" cy="50" r="46" fill={b} />
        <circle cx="50" cy="50" r="36" fill={c} />
        <circle cx="50" cy="50" r="27" fill={b} />
        <circle cx="50" cy="50" r="18" fill={a} />
        <polygon points={starPoints(50, 50, 16, 6.5)} fill={c} />
      </g>
    );
  }

  if (name === "reactor") {
    return (
      <g>
        <circle cx="50" cy="50" r="44" fill={c} opacity="0.18" />
        <circle cx="50" cy="50" r="36" fill="none" stroke={c} strokeWidth="6" />
        <polygon points="50,24 74,64 26,64" fill="none" stroke={b} strokeWidth="6" strokeLinejoin="round" />
        <circle cx="50" cy="52" r="10" fill={c} />
        <circle cx="50" cy="50" r="44" fill="none" stroke={a} strokeWidth="4" />
      </g>
    );
  }

  if (name === "hammer") {
    return (
      <g>
        <rect x="18" y="14" width="64" height="32" rx="5" fill={b} />
        <rect x="18" y="24" width="64" height="4" fill={a} opacity="0.55" />
        <rect x="18" y="34" width="64" height="4" fill={a} opacity="0.35" />
        <rect x="45" y="46" width="10" height="38" rx="3" fill={c} />
        <rect x="43" y="82" width="14" height="8" rx="2" fill={a} />
      </g>
    );
  }

  if (name === "horns") {
    return (
      <g>
        <path d="M44 66 C30 56 20 36 24 10 C34 30 40 42 48 52 Z" fill={b} />
        <path d="M56 66 C70 56 80 36 76 10 C66 30 60 42 52 52 Z" fill={b} />
        <path d="M28 56 Q50 98 72 56 L66 78 Q50 92 34 78 Z" fill={a} />
        <rect x="38" y="62" width="24" height="5" rx="2" fill={c} />
      </g>
    );
  }

  if (name === "mask") {
    return (
      <g>
        <path d="M14 30 Q50 -6 86 30 L86 70 Q50 100 14 70 Z" fill={a} />
        <path d="M28 20 H72 Q77 20 77 26 V58 Q77 70 65 80 L50 88 L35 80 Q23 70 23 58 V26 Q23 20 28 20 Z" fill={b} />
        <rect x="31" y="38" width="13" height="5" rx="1" fill={c} />
        <rect x="56" y="38" width="13" height="5" rx="1" fill={c} />
        <rect x="48" y="28" width="4" height="30" fill={a} opacity="0.6" />
        <rect x="39" y="64" width="3" height="10" fill={c} />
        <rect x="45" y="64" width="3" height="11" fill={c} />
        <rect x="52" y="64" width="3" height="11" fill={c} />
        <rect x="58" y="64" width="3" height="10" fill={c} />
      </g>
    );
  }

  if (name === "claws") {
    return (
      <g>
        <circle cx="50" cy="50" r="44" fill={c} />
        <path d="M30 14 L40 14 L30 86 L21 86 Z" fill={b} />
        <path d="M50 12 L60 12 L50 88 L41 88 Z" fill={b} />
        <path d="M70 14 L80 14 L70 86 L61 86 Z" fill={b} />
        <circle cx="50" cy="50" r="44" fill="none" stroke={a} strokeWidth="5" />
      </g>
    );
  }

  if (name === "ant") {
    return (
      <g>
        <path d="M38 26 L26 6" stroke={b} strokeWidth="4" strokeLinecap="round" />
        <path d="M62 26 L74 6" stroke={b} strokeWidth="4" strokeLinecap="round" />
        <circle cx="50" cy="54" r="34" fill={a} />
        <rect x="30" y="38" width="40" height="12" rx="4" fill={b} />
        <ellipse cx="38" cy="58" rx="8" ry="10" fill={c} />
        <ellipse cx="62" cy="58" rx="8" ry="10" fill={c} />
        <rect x="42" y="74" width="16" height="6" rx="2" fill={b} />
      </g>
    );
  }

  if (name === "four") {
    return (
      <g>
        <circle cx="50" cy="50" r="42" fill={b} stroke={a} strokeWidth="8" />
        <path
          d="M54 20 H66 V52 H74 V62 H66 V80 H54 V62 H28 V53 Z M54 36 L40 52 H54 Z"
          fill={a}
          fillRule="evenodd"
        />
      </g>
    );
  }

  if (name === "hourglass") {
    return (
      <g>
        <circle cx="50" cy="50" r="44" fill={a} />
        <polygon points="30,22 70,22 50,48" fill={b} />
        <polygon points="30,78 70,78 50,52" fill={b} />
        <circle cx="50" cy="50" r="44" fill="none" stroke={c} strokeWidth="3" opacity="0.6" />
      </g>
    );
  }

  if (name === "wings") {
    return (
      <g>
        <path d="M47 52 C36 30 18 26 4 30 C16 38 22 44 26 50 C18 52 12 58 8 66 C22 64 36 62 47 58 Z" fill={a} />
        <path d="M53 52 C64 30 82 26 96 30 C84 38 78 44 74 50 C82 52 88 58 92 66 C78 64 64 62 53 58 Z" fill={a} />
        <path d="M47 52 C40 42 30 40 22 42" stroke={b} strokeWidth="3" fill="none" />
        <path d="M53 52 C60 42 70 40 78 42" stroke={b} strokeWidth="3" fill="none" />
        <circle cx="50" cy="56" r="9" fill={c} />
      </g>
    );
  }

  if (name === "star") {
    return (
      <g>
        <circle cx="50" cy="50" r="44" fill={a} />
        <circle cx="50" cy="50" r="36" fill="none" stroke={b} strokeWidth="3" opacity="0.6" />
        <polygon points={starPoints(50, 51, 30, 12)} fill={c} />
      </g>
    );
  }

  if (name === "x") {
    return (
      <g>
        <circle cx="50" cy="50" r="42" fill={b} stroke={a} strokeWidth="7" />
        <rect x="44" y="14" width="12" height="72" rx="2" fill={a} transform="rotate(45 50 50)" />
        <rect x="44" y="14" width="12" height="72" rx="2" fill={a} transform="rotate(-45 50 50)" />
        <circle cx="50" cy="50" r="7" fill={c} />
      </g>
    );
  }

  if (name === "rings") {
    return (
      <g>
        {ringPositions(10, 34).map((spot, index) => (
          <circle
            key={index}
            cx={spot.x}
            cy={spot.y}
            r="7"
            fill="none"
            stroke={index % 2 === 0 ? a : b}
            strokeWidth="3.5"
          />
        ))}
        <circle cx="50" cy="50" r="14" fill={a} />
        <circle cx="50" cy="50" r="6" fill={b} />
      </g>
    );
  }

  if (name === "trident") {
    return (
      <g>
        <circle cx="50" cy="50" r="44" fill={c} />
        <rect x="47" y="36" width="6" height="54" rx="2" fill={b} />
        <path d="M28 14 L33 14 L35 34 Q50 42 65 34 L67 14 L72 14 L70 40 Q50 54 30 40 Z" fill={b} />
        <polygon points="50,6 56,20 53,42 47,42 44,20" fill={a} />
      </g>
    );
  }

  if (name === "sun") {
    return (
      <g>
        {ringPositions(12, 0).map((spot, index) => (
          <polygon
            key={index}
            points="50,4 55,26 45,26"
            fill={b}
            transform={`rotate(${index * 30} 50 50)`}
          />
        ))}
        <circle cx="50" cy="50" r="22" fill={a} />
        <circle cx="50" cy="50" r="12" fill={c} opacity="0.9" />
      </g>
    );
  }

  if (name === "flame") {
    return (
      <g>
        <path d="M50 6 C62 26 80 38 74 62 C70 80 58 92 50 92 C40 92 24 82 24 62 C24 46 36 40 38 26 C44 36 46 42 50 46 C53 34 53 20 50 6 Z" fill={a} />
        <path d="M50 40 C56 52 64 58 62 72 C60 82 54 86 50 86 C45 86 36 80 37 70 C38 60 45 56 46 48 C48 54 50 56 51 58 C52 52 52 46 50 40 Z" fill={b} />
      </g>
    );
  }

  if (name === "spider") {
    return (
      <g>
        <circle cx="50" cy="50" r="44" fill={b} opacity="0.25" />
        <path d="M46 46 L20 22 L12 34" stroke={a} strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M54 46 L80 22 L88 34" stroke={a} strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M45 52 L16 48 L8 58" stroke={a} strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M55 52 L84 48 L92 58" stroke={a} strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M46 58 L22 72 L18 86" stroke={a} strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M54 58 L78 72 L82 86" stroke={a} strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M47 64 L36 84 L38 94" stroke={a} strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M53 64 L64 84 L62 94" stroke={a} strokeWidth="4" fill="none" strokeLinecap="round" />
        <ellipse cx="50" cy="58" rx="8" ry="14" fill={a} />
        <circle cx="50" cy="38" r="7" fill={a} />
      </g>
    );
  }

  if (name === "eye") {
    return (
      <g>
        <path d="M6 50 Q50 6 94 50 Q50 94 6 50 Z" fill={b} />
        <circle cx="50" cy="50" r="18" fill={a} />
        <circle cx="50" cy="50" r="7" fill={c} />
        <path d="M6 50 Q50 6 94 50 Q50 94 6 50 Z" fill="none" stroke={a} strokeWidth="3" />
      </g>
    );
  }

  if (name === "stones") {
    return (
      <g>
        <circle cx="50" cy="50" r="44" fill={a} opacity="0.35" />
        <circle cx="50" cy="50" r="30" fill="none" stroke={b} strokeWidth="3" />
        {ringPositions(6, 30).map((spot, index) => (
          <circle
            key={index}
            cx={spot.x}
            cy={spot.y}
            r="9"
            fill={STONE_COLORS[index]}
          />
        ))}
        <circle cx="50" cy="50" r="10" fill={b} />
      </g>
    );
  }

  if (name === "hex") {
    return (
      <g>
        <polygon points="50,6 88,28 88,72 50,94 12,72 12,28" fill="none" stroke={a} strokeWidth="6" />
        <polygon points="50,24 72,37 72,63 50,76 28,63 28,37" fill={a} opacity="0.75" />
        <polygon points="50,36 62,43 62,57 50,64 38,57 38,43" fill={b} />
      </g>
    );
  }

  if (name === "gamma") {
    return (
      <g>
        <circle cx="50" cy="50" r="42" fill={c} stroke={a} strokeWidth="8" />
        <polygon points="58,12 30,54 48,54 40,88 72,42 54,42 64,12" fill={a} />
      </g>
    );
  }

  if (name === "galaxy") {
    return (
      <g>
        <circle cx="50" cy="50" r="44" fill={c} />
        <path d="M50 50 C50 30 72 26 80 40" stroke={a} strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M50 50 C50 70 28 74 20 60" stroke={a} strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M50 50 C70 50 74 72 60 80" stroke={b} strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M50 50 C30 50 26 28 40 20" stroke={b} strokeWidth="4" fill="none" strokeLinecap="round" />
        <circle cx="50" cy="50" r="7" fill={b} />
        <circle cx="22" cy="24" r="2" fill={b} />
        <circle cx="80" cy="74" r="2" fill={b} />
        <circle cx="76" cy="20" r="1.5" fill={a} />
      </g>
    );
  }

  if (name === "diamond") {
    return (
      <g>
        <polygon points="50,6 86,50 50,94 14,50" fill={a} />
        <polygon points="50,22 72,50 50,78 28,50" fill={b} />
        <polygon points="50,36 60,50 50,64 40,50" fill={c} />
      </g>
    );
  }

  if (name === "triad") {
    return (
      <g>
        <circle cx="37" cy="40" r="24" fill={a} opacity="0.9" />
        <circle cx="63" cy="40" r="24" fill={b} opacity="0.85" />
        <circle cx="50" cy="63" r="24" fill={c} opacity="0.85" />
        <polygon points={starPoints(50, 48, 9, 4)} fill="#FFFFFF" />
      </g>
    );
  }

  if (name === "bolt") {
    return (
      <g>
        <circle cx="50" cy="50" r="44" fill={a} />
        <polygon points="58,10 26,56 46,56 40,90 76,42 55,42 64,10" fill={b} />
        <circle cx="50" cy="50" r="44" fill="none" stroke={c} strokeWidth="4" />
      </g>
    );
  }

  if (name === "phase") {
    return (
      <g>
        <circle cx="50" cy="50" r="42" fill="none" stroke={a} strokeWidth="4" strokeDasharray="10 6" />
        <circle cx="50" cy="50" r="30" fill="none" stroke={a} strokeWidth="3" strokeDasharray="6 6" opacity="0.7" />
        <circle cx="50" cy="50" r="18" fill={b} />
        <circle cx="50" cy="50" r="8" fill={a} />
      </g>
    );
  }

  return <circle cx="50" cy="50" r="40" fill={a} />;
}

function Emblem({ name, palette = ["#E23636", "#F2C14E", "#1A1A1A"], className = "", title }) {
  const [a, b, c] = palette;

  return (
    <svg
      className={`emblem ${className}`}
      viewBox="0 0 100 100"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : "true"}
      focusable="false"
    >
      <EmblemShape
        name={name}
        a={a}
        b={b}
        c={c}
      />
    </svg>
  );
}

export default Emblem;
