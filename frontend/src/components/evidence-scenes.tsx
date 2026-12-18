import type { ReactNode } from "react";
import { Icon } from "@/components/ui";

type SceneState = "before" | "after";

function Canvas({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 600 400"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function Speckle({ id, opacity = 0.18 }: { id: string; opacity?: number }) {
  return (
    <>
      <defs>
        <pattern id={id} width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="4" r="1" fill="#000" opacity={opacity} />
          <circle cx="10" cy="9" r="1.2" fill="#fff" opacity={opacity * 0.7} />
          <circle cx="7" cy="12" r="0.8" fill="#000" opacity={opacity} />
        </pattern>
      </defs>
    </>
  );
}

function Gradient({ id, from, to }: { id: string; from: string; to: string }) {
  return (
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={from} />
        <stop offset="1" stopColor={to} />
      </linearGradient>
    </defs>
  );
}

function RoadScene({ state }: { state: SceneState }) {
  const before = state === "before";
  const bg = `road-${state}-bg`;
  const grain = `road-${state}-grain`;
  return (
    <Canvas>
      <Gradient id={bg} from={before ? "#F9E7D2" : "#D7EFEA"} to={before ? "#E8DAC4" : "#EBF6F4"} />
      <Speckle id={grain} />
      <rect width="600" height="400" fill={`url(#${bg})`} />
      <rect y="70" width="600" height="290" fill={before ? "#4A4846" : "#2A3B4C"} />
      <rect y="70" width="600" height="290" fill={`url(#${grain})`} />
      <rect y="70" width="600" height="28" fill={before ? "#7C6F5B" : "#3E6B5C"} />
      <rect y="332" width="600" height="28" fill={before ? "#7C6F5B" : "#3E6B5C"} />
      {before ? (
        <>
          <line x1="0" y1="106" x2="600" y2="106" stroke="#D6D3D1" strokeWidth="3" strokeDasharray="22 12" />
          <line x1="0" y1="324" x2="600" y2="324" stroke="#D6D3D1" strokeWidth="3" strokeDasharray="60 14" />
          <line
            x1="0"
            y1="215"
            x2="600"
            y2="215"
            stroke="#D97706"
            strokeWidth="5"
            strokeDasharray="38 26"
            opacity="0.75"
          />
          <ellipse cx="190" cy="150" rx="56" ry="22" fill="#211F1E" />
          <ellipse cx="190" cy="150" rx="56" ry="22" fill="none" stroke="#F59E0B" strokeWidth="2.5" />
          <path
            d="M96 128 L140 144 L190 150 L248 136 L300 160 L338 150"
            stroke="#FBBF24"
            strokeWidth="2.5"
            fill="none"
          />
          <path
            d="M150 168 L168 196 M222 170 L240 204 M120 150 L100 176"
            stroke="#A8A29E"
            strokeWidth="2"
            fill="none"
          />
          <ellipse cx="430" cy="270" rx="34" ry="13" fill="#211F1E" />
          <ellipse cx="430" cy="270" rx="34" ry="13" fill="none" stroke="#F59E0B" strokeWidth="2" />
          <path d="M380 262 L412 270 L452 268 L486 280" stroke="#FBBF24" strokeWidth="2" fill="none" />
        </>
      ) : (
        <>
          <line x1="0" y1="106" x2="600" y2="106" stroke="#F8FAFC" strokeWidth="4" />
          <line x1="0" y1="324" x2="600" y2="324" stroke="#F8FAFC" strokeWidth="4" />
          <line x1="0" y1="215" x2="600" y2="215" stroke="#F59E0B" strokeWidth="5" strokeDasharray="38 26" />
          <rect
            x="120"
            y="124"
            width="140"
            height="52"
            rx="8"
            fill="#33485C"
            stroke="#2DD4BF"
            strokeWidth="1.8"
            strokeDasharray="7 5"
          />
          <rect
            x="388"
            y="250"
            width="86"
            height="40"
            rx="8"
            fill="#33485C"
            stroke="#2DD4BF"
            strokeWidth="1.8"
            strokeDasharray="7 5"
          />
        </>
      )}
    </Canvas>
  );
}

function DrainageScene({ state }: { state: SceneState }) {
  const before = state === "before";
  const grain = `drain-${state}-grain`;
  return (
    <Canvas>
      <Speckle id={grain} />
      <rect width="600" height="400" fill={before ? "#EADFCF" : "#E4ECF3"} />
      <rect y="0" width="600" height="150" fill={before ? "#DDD2C0" : "#D5DEE8"} />
      <rect y="150" width="600" height="14" fill={before ? "#9C9486" : "#A9B6C6"} />
      <rect y="164" width="600" height="76" fill={before ? "#6B6254" : "#B7C3D2"} />
      <rect y="240" width="600" height="160" fill={before ? "#4A4846" : "#2A3B4C"} />
      <rect y="240" width="600" height="160" fill={`url(#${grain})`} />
      {before ? (
        <>
          <rect y="164" width="600" height="76" fill="#4D4538" opacity="0.55" />
          <ellipse cx="110" cy="206" rx="64" ry="24" fill="#2F2A22" />
          <ellipse cx="205" cy="198" rx="46" ry="20" fill="#3B3329" />
          <ellipse cx="300" cy="210" rx="58" ry="22" fill="#2F2A22" />
          <ellipse cx="410" cy="200" rx="50" ry="20" fill="#3B3329" />
          <ellipse cx="520" cy="208" rx="60" ry="22" fill="#2F2A22" />
          <path
            d="M70 196 l22 -10 l10 18 z M268 190 l26 -8 l8 16 z M470 194 l24 -10 l12 16 z"
            fill="#7A9A4E"
          />
          <rect
            x="150"
            y="186"
            width="34"
            height="14"
            rx="3"
            fill="#C9A77A"
            transform="rotate(-14 167 193)"
          />
          <rect x="356" y="196" width="30" height="12" rx="3" fill="#B8C4CF" transform="rotate(10 371 202)" />
          <ellipse cx="236" cy="296" rx="150" ry="36" fill="#8C7752" opacity="0.7" />
          <ellipse cx="440" cy="330" rx="90" ry="22" fill="#8C7752" opacity="0.55" />
          <path d="M220 166 L232 190 L218 214 L236 236" stroke="#A8A29E" strokeWidth="2" fill="none" />
        </>
      ) : (
        <>
          <rect y="176" width="600" height="52" fill="#8FC3F0" opacity="0.85" />
          <path
            d="M0 192 C60 184 120 200 180 192 C240 184 300 200 360 192 C420 184 480 200 540 192 L600 192"
            stroke="#FFFFFF"
            strokeWidth="2"
            fill="none"
            opacity="0.7"
          />
          <path
            d="M0 212 C60 204 120 220 180 212 C240 204 300 220 360 212 C420 204 480 220 540 212 L600 212"
            stroke="#FFFFFF"
            strokeWidth="2"
            fill="none"
            opacity="0.55"
          />
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <rect x={24 + i * 116} y="168" width="104" height="64" rx="6" fill="#33485C" />
              {[0, 1, 2, 3, 4, 5, 6, 7].map((j) => (
                <rect
                  key={j}
                  x={34 + i * 116 + j * 12}
                  y="176"
                  width="6"
                  height="48"
                  rx="3"
                  fill="#8FC3F0"
                  opacity="0.9"
                />
              ))}
            </g>
          ))}
          <path
            d="M60 330 l44 0 l-10 -8 m10 8 l-10 8 M300 330 l44 0 l-10 -8 m10 8 l-10 8"
            stroke="#A7C8FF"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            opacity="0.7"
          />
        </>
      )}
    </Canvas>
  );
}

function SidewalkScene({ state }: { state: SceneState }) {
  const before = state === "before";
  const tile = before ? "#BDB3A3" : "#CBD3DE";
  const gap = before ? "#8E8576" : "#AEB9C7";
  const tiles: ReactNode[] = [];
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 15; c++) {
      const x = c * 40;
      const y = 60 + r * 38;
      const key = `${r}-${c}`;
      const isStrip = y >= 174 && y < 212;
      if (isStrip) continue;
      const missing = before && ((r === 1 && c === 5) || (r === 1 && c === 6) || (r === 5 && c === 11));
      const tilted = before && ((r === 2 && c === 2) || (r === 4 && c === 8) || (r === 0 && c === 12));
      if (missing) {
        tiles.push(<rect key={key} x={x + 2} y={y + 2} width="36" height="34" fill="#5A4B3A" />);
        continue;
      }
      tiles.push(
        <rect
          key={key}
          x={x + 1.5}
          y={y + 1.5}
          width="37"
          height="35"
          rx="2"
          fill={tile}
          opacity={before ? 0.82 + ((r * 7 + c * 3) % 5) * 0.04 : 1}
          transform={tilted ? `rotate(${(r + c) % 2 ? 6 : -5} ${x + 20} ${y + 19})` : undefined}
        />,
      );
    }
  }
  return (
    <Canvas>
      <rect width="600" height="400" fill={before ? "#EADFCF" : "#E4ECF3"} />
      <rect y="0" width="600" height="60" fill={before ? "#7C8F5A" : "#4F8A74"} />
      <rect y="60" width="600" height="268" fill={gap} />
      {tiles}
      <rect y="174" width="600" height="38" fill={before ? "#B49A4E" : "#F2C230"} />
      {Array.from({ length: 15 }).map((_, i) =>
        before && (i === 4 || i === 5 || i === 6) ? (
          <rect key={i} x={i * 40 + 2} y="176" width="36" height="34" fill="#5A4B3A" />
        ) : (
          <g key={i} opacity={before ? 0.7 : 1}>
            {[0, 1, 2].map((k) =>
              [0, 1].map((m) => (
                <circle
                  key={`${k}-${m}`}
                  cx={i * 40 + 10 + k * 10}
                  cy={186 + m * 14}
                  r="3"
                  fill={before ? "#8A7338" : "#C99A06"}
                />
              )),
            )}
          </g>
        ),
      )}
      {before && (
        <>
          <path d="M268 90 L284 112 L272 134 L292 150" stroke="#3F3A33" strokeWidth="2.2" fill="none" />
          <path d="M440 250 L458 266 L448 286" stroke="#3F3A33" strokeWidth="2.2" fill="none" />
          <ellipse cx="150" cy="288" rx="44" ry="12" fill="#8C7752" opacity="0.55" />
        </>
      )}
      <rect y="328" width="600" height="14" fill={before ? "#9C9486" : "#A9B6C6"} />
      <rect y="342" width="600" height="58" fill={before ? "#4A4846" : "#2A3B4C"} />
    </Canvas>
  );
}

function StreetLight({ x, lit }: { x: number; lit: boolean }) {
  return (
    <g>
      {lit && (
        <>
          <polygon points={`${x + 62},78 ${x - 70},330 ${x + 190},330`} fill="url(#lamp-cone)" />
          <ellipse cx={x + 62} cy="338" rx="150" ry="16" fill="#FFE9A8" opacity="0.28" />
          <circle cx={x + 62} cy="78" r="30" fill="#FFE9A8" opacity="0.4" />
          <circle cx={x + 62} cy="78" r="16" fill="#FFF4CC" opacity="0.85" />
        </>
      )}
      <rect x={x - 5} y="96" width="10" height="244" rx="3" fill={lit ? "#9FB6D0" : "#7C8AA0"} />
      <path
        d={`M${x} 100 C${x} 70 ${x + 20} 66 ${x + 56} 70`}
        stroke={lit ? "#9FB6D0" : "#7C8AA0"}
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
      />
      <rect x={x + 42} y="68" width="42" height="14" rx="7" fill={lit ? "#FFE9A8" : "#566176"} />
    </g>
  );
}

function StreetLightScene({ state }: { state: SceneState }) {
  const lit = state === "after";
  return (
    <Canvas>
      <defs>
        <linearGradient id={`pju-${state}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lit ? "#142238" : "#0E1626"} />
          <stop offset="1" stopColor={lit ? "#33496A" : "#252E3E"} />
        </linearGradient>
        <linearGradient id="lamp-cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE9A8" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FFE9A8" stopOpacity="0.05" />
        </linearGradient>
      </defs>
      <rect width="600" height="400" fill={`url(#pju-${state}-sky)`} />
      <path
        d="M0 270 L40 250 L40 220 L90 220 L90 250 L130 250 L130 200 L190 200 L190 262 L250 262 L250 236 L330 236 L330 270 L380 270 L380 214 L450 214 L450 258 L520 258 L520 232 L600 232 L600 400 L0 400 Z"
        fill={lit ? "#1D2B42" : "#161E2D"}
      />
      {lit &&
        [
          [56, 232],
          [150, 214],
          [208, 276],
          [400, 230],
          [470, 270],
          [548, 246],
        ].map(([wx, wy]) => (
          <rect key={`${wx}-${wy}`} x={wx} y={wy} width="8" height="10" fill="#FFE9A8" opacity="0.7" />
        ))}
      <rect y="338" width="600" height="62" fill={lit ? "#2B3A4F" : "#1B2332"} />
      <rect y="368" width="600" height="4" fill={lit ? "#F59E0B" : "#5C4A1F"} opacity="0.7" />
      <StreetLight x={120} lit={lit} />
      <StreetLight x={380} lit={lit} />
    </Canvas>
  );
}

function SignMarkingScene({ state }: { state: SceneState }) {
  const before = state === "before";
  const grain = `sign-${state}-grain`;
  const stripe = before ? "#A9A9A6" : "#FFFFFF";
  const stripeOpacity = before ? 0.5 : 1;
  return (
    <Canvas>
      <Gradient
        id={`sign-${state}-bg`}
        from={before ? "#F2E4D0" : "#D5E3FF"}
        to={before ? "#E3D3BC" : "#EBF1FF"}
      />
      <Speckle id={grain} />
      <rect width="600" height="400" fill={`url(#sign-${state}-bg)`} />
      <rect y="0" width="600" height="130" fill={before ? "#EDE2D0" : "#DCE8F8"} />
      <polygon points="262,130 338,130 560,400 40,400" fill={before ? "#4A4846" : "#2A3B4C"} />
      <polygon points="262,130 338,130 560,400 40,400" fill={`url(#${grain})`} />
      <polygon points="262,130 258,130 30,400 40,400" fill={before ? "#8A7F6C" : "#4F8A74"} />
      <polygon points="338,130 342,130 570,400 560,400" fill={before ? "#8A7F6C" : "#4F8A74"} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const t = i / 5;
        const y = 140 + t * t * 200;
        const h = 6 + t * 30;
        const w = 4 + t * 12;
        const skip = before && (i === 1 || i === 3);
        return skip ? null : (
          <rect
            key={i}
            x={300 - w / 2}
            y={y}
            width={w}
            height={h}
            fill={before ? "#B9A15A" : "#F59E0B"}
            opacity={before ? 0.5 : 1}
          />
        );
      })}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const skip = before && (i === 2 || i === 5 || i === 6);
        const x = 150 + i * 42;
        return skip ? null : (
          <rect
            key={i}
            x={x}
            y="296"
            width="26"
            height="48"
            rx="2"
            fill={stripe}
            opacity={stripeOpacity}
            transform={`skewX(${(x - 300) * -0.05})`}
          />
        );
      })}
      <g transform={before ? "rotate(-9 506 330)" : undefined}>
        <rect x="502" y="150" width="8" height="190" rx="3" fill={before ? "#8A8176" : "#8FA3BA"} />
        <circle cx="506" cy="130" r="38" fill={before ? "#C9C1B2" : "#FFFFFF"} />
        <circle
          cx="506"
          cy="130"
          r="38"
          fill="none"
          stroke={before ? "#8E5A4C" : "#D92D20"}
          strokeWidth="8"
        />
        <text
          x="506"
          y="143"
          textAnchor="middle"
          fontSize="34"
          fontWeight="800"
          fill={before ? "#6B6459" : "#0B192C"}
          fontFamily="sans-serif"
        >
          40
        </text>
        {before && (
          <>
            <path
              d="M478 112 L500 124 M520 152 L534 140"
              stroke="#5E4A3E"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx="494" cy="146" r="4" fill="#8E4B2F" opacity="0.8" />
          </>
        )}
      </g>
    </Canvas>
  );
}

const OVERVIEW_MARKERS = [
  { icon: "edit_road", label: "Jalan", x: 20, y: 40 },
  { icon: "water_drop", label: "Drainase", x: 48, y: 36 },
  { icon: "accessible", label: "Trotoar", x: 78, y: 42 },
  { icon: "lightbulb", label: "PJU", x: 30, y: 74 },
  { icon: "signpost", label: "Rambu", x: 62, y: 70 },
  { icon: "directions_bus", label: "Fasilitas", x: 86, y: 76 },
];

function OverviewScene({ state }: { state: SceneState }) {
  const before = state === "before";
  return (
    <div className="absolute inset-0">
      <Canvas>
        <rect width="600" height="400" fill={before ? "#EFE6D8" : "#E3EDF8"} />
        {[
          [30, 30, 150, 110],
          [220, 30, 110, 70],
          [370, 30, 200, 120],
          [30, 190, 120, 170],
          [190, 170, 150, 80],
          [190, 290, 150, 70],
          [390, 200, 180, 150],
        ].map(([x, y, w, h]) => (
          <rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width={w}
            height={h}
            rx="10"
            fill={before ? "#DCCFBA" : "#C7D8EC"}
          />
        ))}
        <path
          d="M0 160 H600 M200 0 V400 M360 0 V400 M0 270 H600"
          stroke="#FFFFFF"
          strokeWidth="14"
          opacity="0.95"
        />
        <path
          d="M0 160 H600 M0 270 H600"
          stroke={before ? "#D97706" : "#2DD4BF"}
          strokeWidth="2"
          strokeDasharray="10 10"
          opacity="0.8"
        />
      </Canvas>
      {OVERVIEW_MARKERS.map((m) => (
        <div
          key={m.label}
          className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1"
          style={{ left: `${m.x}%`, top: `${m.y}%` }}
        >
          <span
            className={`relative flex h-9 w-9 items-center justify-center rounded-full border-2 border-white shadow-md sm:h-11 sm:w-11 ${
              before ? "bg-status-amber-text text-white" : "bg-success text-white"
            }`}
          >
            <Icon name={m.icon} className="text-[18px] sm:text-[22px]" />
            <span
              className={`absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full border border-white sm:h-5 sm:w-5 ${
                before ? "bg-brand-red" : "bg-light-primary"
              }`}
            >
              <Icon name={before ? "priority_high" : "check"} className="text-[11px] sm:text-[13px]" />
            </span>
          </span>
          <span className="rounded-full bg-white/90 px-2 py-0.5 font-label text-[10px] text-light-primary shadow-sm sm:text-[11px]">
            {m.label}
          </span>
        </div>
      ))}
    </div>
  );
}

export const SCENE_ART: Record<string, (props: { state: SceneState }) => ReactNode> = {
  road: RoadScene,
  drainage: DrainageScene,
  sidewalk: SidewalkScene,
  lighting: StreetLightScene,
  signage: SignMarkingScene,
  general: OverviewScene,
};
