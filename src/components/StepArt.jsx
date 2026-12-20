// Flat illustrations for the "How it works" steps. Colours come from the theme tokens so they follow the navy theme.
const Svg = ({ children, label }) => (
  <svg viewBox="0 0 400 300" role="img" aria-label={label} className="h-full w-full">
    <circle cx="200" cy="150" r="118" className="fill-gold" opacity=".45" />
    <circle cx="200" cy="150" r="84" className="fill-white" opacity=".6" />
    {children}
  </svg>
);

const Check = ({ x, y, s = 1, className = "stroke-white" }) => (
  <path d={`M${x - 6 * s} ${y} l${5 * s} ${5 * s} l${8 * s} ${-10 * s}`} fill="none" strokeWidth={3.5 * s} strokeLinecap="round" strokeLinejoin="round" className={className} />
);

export const SignUpArt = () => (
  <Svg label="A phone showing a sign-up form with a verified badge">
    <rect x="140" y="46" width="120" height="208" rx="20" className="fill-brand" />
    <rect x="149" y="62" width="102" height="176" rx="10" className="fill-white" />
    <circle cx="200" cy="98" r="19" className="fill-gold" />
    <circle cx="200" cy="93" r="7" className="fill-brand" />
    <path d="M186 110 q14 -14 28 0" className="fill-brand" />
    <rect x="162" y="134" width="76" height="14" rx="7" className="fill-cream stroke-gold" />
    <rect x="162" y="156" width="76" height="14" rx="7" className="fill-cream stroke-gold" />
    <rect x="162" y="190" width="76" height="24" rx="12" className="fill-brand" />
    <g className="rb-drift">
      <circle cx="276" cy="84" r="23" className="fill-positive" />
      <Check x={276} y={84} />
    </g>
    <g className="rb-drift" style={{ "--d": "900ms" }}>
      <rect x="64" y="116" width="62" height="42" rx="7" className="fill-white stroke-brand" strokeWidth="3" />
      <path d="M66 120 l29 22 l29 -22" fill="none" className="stroke-brand" strokeWidth="3" strokeLinejoin="round" />
    </g>
    <circle cx="300" cy="196" r="6" className="fill-sun" />
    <circle cx="96" cy="206" r="4" className="fill-sun" />
  </Svg>
);

export const VerifyArt = () => (
  <Svg label="An ID card being scanned and a shield with a check mark">
    <rect x="84" y="96" width="206" height="128" rx="14" className="fill-white stroke-brand" strokeWidth="4" />
    <rect x="102" y="114" width="58" height="70" rx="8" className="fill-gold" />
    <circle cx="131" cy="138" r="13" className="fill-brand" />
    <path d="M110 184 q21 -30 42 0 z" className="fill-brand" />
    <rect x="174" y="116" width="92" height="9" rx="4.5" className="fill-brand" />
    <rect x="174" y="136" width="66" height="7" rx="3.5" className="fill-gold" />
    <rect x="174" y="152" width="78" height="7" rx="3.5" className="fill-gold" />
    <rect x="102" y="196" width="170" height="12" rx="6" className="fill-cream" />
    {[[78, 90, 1, 1], [296, 90, -1, 1], [78, 230, 1, -1], [296, 230, -1, -1]].map(([x, y, a, b]) => (
      <path key={x + y} d={`M${x} ${y + 16 * b} V${y} H${x + 16 * a}`} fill="none" className="stroke-sun" strokeWidth="4" strokeLinecap="round" />
    ))}
    <g className="rb-drift" style={{ "--d": "600ms" }}>
      <rect x="74" y="150" width="226" height="3" rx="1.5" className="fill-sun" opacity=".85" />
    </g>
    <g className="rb-drift">
      <path d="M318 52 l44 15 v36 c0 29 -19 46 -44 56 c-25 -10 -44 -27 -44 -56 v-36 z" className="fill-brand" />
      <Check x={318} y={104} s={1.4} />
    </g>
  </Svg>
);

export const FindArt = () => (
  <Svg label="A house with a map pin, a magnifying glass and a new-match alert">
    <rect x="112" y="136" width="140" height="98" className="fill-white stroke-brand" strokeWidth="4" />
    <path d="M100 140 L182 72 L264 140 Z" className="fill-brand" />
    <rect x="166" y="174" width="32" height="60" rx="3" className="fill-sun" />
    <rect x="128" y="158" width="26" height="26" rx="3" className="fill-gold" />
    <rect x="210" y="158" width="26" height="26" rx="3" className="fill-gold" />
    <rect x="224" y="86" width="16" height="30" className="fill-brand-accent" />
    <g className="rb-drift">
      <path d="M296 58 c-17 0 -30 13 -30 29 c0 22 30 48 30 48 s30 -26 30 -48 c0 -16 -13 -29 -30 -29 z" className="fill-sun" />
      <circle cx="296" cy="87" r="11" className="fill-white" />
    </g>
    <circle cx="104" cy="206" r="28" className="fill-white stroke-brand" strokeWidth="8" opacity=".92" />
    <path d="M84 227 L62 252" className="stroke-brand" strokeWidth="10" strokeLinecap="round" />
    <g className="rb-drift" style={{ "--d": "1200ms" }}>
      <rect x="252" y="190" width="114" height="50" rx="12" className="fill-white stroke-gold" strokeWidth="3" />
      <circle cx="277" cy="215" r="11" className="fill-sun" />
      <rect x="296" y="206" width="56" height="7" rx="3.5" className="fill-brand" />
      <rect x="296" y="220" width="38" height="6" rx="3" className="fill-gold" />
    </g>
  </Svg>
);

export const CheckArt = () => (
  <Svg label="A checklist document with a seal, a calendar and a magnifying glass">
    <rect x="124" y="44" width="152" height="200" rx="12" className="fill-white stroke-brand" strokeWidth="4" />
    <rect x="142" y="62" width="76" height="11" rx="5.5" className="fill-brand" />
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <circle cx="150" cy={104 + i * 30} r="9" className={i < 3 ? "fill-positive" : "fill-white stroke-gold"} strokeWidth="3" />
        {i < 3 && <Check x={150} y={104 + i * 30} s={0.62} />}
        <rect x="168" y={100 + i * 30} width={i === 1 ? 70 : 90} height="8" rx="4" className="fill-gold" />
      </g>
    ))}
    <g className="rb-drift">
      <circle cx="266" cy="222" r="30" className="fill-sun" />
      <circle cx="266" cy="222" r="21" fill="none" className="stroke-white" strokeWidth="3" />
      <Check x={266} y={222} s={1.1} />
    </g>
    <g className="rb-drift" style={{ "--d": "1000ms" }}>
      <circle cx="316" cy="92" r="27" className="fill-white stroke-brand-accent" strokeWidth="7" opacity=".95" />
      <path d="M336 112 L358 134" className="stroke-brand-accent" strokeWidth="9" strokeLinecap="round" />
    </g>
    <rect x="52" y="146" width="64" height="66" rx="9" className="fill-white stroke-brand" strokeWidth="3.5" />
    <path d="M52 168 v-13 a9 9 0 0 1 9 -9 h46 a9 9 0 0 1 9 9 v13 z" className="fill-brand" />
    <Check x={84} y={192} s={1.1} className="stroke-brand" />
  </Svg>
);

export const EscrowArt = () => (
  <Svg label="A shield with the naira sign, coins, a key and a closing progress tracker">
    <path d="M200 46 l70 24 v58 c0 46 -30 74 -70 90 c-40 -16 -70 -44 -70 -90 v-58 z" className="fill-brand" />
    <path d="M200 62 l56 19 v47 c0 36 -24 60 -56 73 c-32 -13 -56 -37 -56 -73 v-47 z" className="fill-brand-accent" />
    <text x="200" y="146" textAnchor="middle" fontSize="66" fontWeight="800" className="fill-white">₦</text>
    <g className="rb-drift">
      <circle cx="96" cy="188" r="20" className="fill-sun" />
      <circle cx="96" cy="188" r="13" fill="none" className="stroke-white" strokeWidth="2.5" />
      <circle cx="124" cy="212" r="15" className="fill-sun" opacity=".85" />
    </g>
    <g className="rb-drift" style={{ "--d": "800ms" }}>
      <circle cx="306" cy="96" r="16" fill="none" className="stroke-sun" strokeWidth="7" />
      <path d="M322 96 H362 M346 96 v14 M356 96 v10" fill="none" className="stroke-sun" strokeWidth="7" strokeLinecap="round" />
    </g>
    <path d="M88 266 H312" className="stroke-gold" strokeWidth="4" strokeLinecap="round" />
    {[88, 138, 188, 238, 288].map((x, i) => (
      <g key={x}>
        <circle cx={x} cy="266" r="9" className={i < 3 ? "fill-positive" : "fill-white stroke-gold"} strokeWidth="3" />
        {i < 3 && <Check x={x} y={266} s={0.55} />}
      </g>
    ))}
  </Svg>
);
