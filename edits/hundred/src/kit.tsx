// Flat silhouette kit in the style of the reference (@outis.history): black silhouettes, one red cloak, big glowing discs,
// layered hills on warm gradient skies, parchment, counters. Everything is SVG/CSS; nothing has a face.
import React from "react";
import { AbsoluteFill, Easing, interpolate, random } from "remotion";

export const W = 1080, H = 1920, FPS = 30;
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = Easing.inOut(Easing.cubic), easeOut = Easing.out(Easing.cubic), easeIn = Easing.in(Easing.quad);
export const ip = (f: number, a: number, b: number, c = 0, d = 1, e = ease) => interpolate(f, [a, b], [c, d], { ...clamp, easing: e });
export const INK = "#0b0605", CLOAK = "#8e1b15", CLOAK_D = "#5e0f0c";

export const Sky: React.FC<{ stops: [number, string][] }> = ({ stops }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, ${stops.map(([p, c]) => `${c} ${p}%`).join(", ")})` }} />
);
// a glowing disc (sun / moon / candle light), drawn in frame pixels
export const Disc: React.FC<{ x: number; y: number; r: number; color: string; glow: string; glowR?: number; glowA?: number }> = ({ x, y, r, color, glow, glowR = 3.2, glowA = 0.85 }) => (
  <>
    <div style={{ position: "absolute", left: x - r * glowR, top: y - r * glowR, width: r * glowR * 2, height: r * glowR * 2, borderRadius: "50%",
      background: `radial-gradient(circle, ${glow} 0%, rgba(0,0,0,0) 70%)`, opacity: glowA }} />
    <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: color,
      boxShadow: `0 0 ${r * 0.35}px ${r * 0.08}px ${glow}` }} />
  </>
);
// a smooth hill line across the frame, filled down to the bottom
export const hillPath = (w: number, baseY: number, amp: number, seed: number, freq = 1, h = H + 200) => {
  const n = 36, pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * w;
    const y = baseY - amp * (0.55 * Math.sin(i * 0.33 * freq + seed) + 0.3 * Math.sin(i * 0.81 * freq + seed * 2.3) + 0.15 * Math.sin(i * 1.9 * freq + seed * 0.7));
    pts.push([x, y]);
  }
  let d = `M0,${h} L0,${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    d += ` Q${x0.toFixed(1)},${y0.toFixed(1)} ${((x0 + x1) / 2).toFixed(1)},${((y0 + y1) / 2).toFixed(1)}`;
  }
  return d + ` L${w},${pts[n][1].toFixed(1)} L${w},${h} Z`;
};
export const Hills: React.FC<{ y: number; amp: number; seed: number; color: string; dx?: number; freq?: number }> = ({ y, amp, seed, color, dx = 0, freq = 1 }) => (
  <svg style={{ position: "absolute", left: -200 + dx, top: 0 }} width={W + 400} height={H + 200}>
    <path d={hillPath(W + 400, y, amp, seed, freq)} fill={color} />
  </svg>
);
export const Vignette: React.FC<{ v?: number }> = ({ v = 0.55 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 70% at 50% 50%, rgba(0,0,0,0) 50%, rgba(0,0,0,${v}) 100%)` }} />
);
// floating dust / embers
export const Motes: React.FC<{ f: number; n?: number; color?: string; seed?: string; rise?: number }> = ({ f, n = 26, color = "rgba(255,200,140,0.55)", seed = "m", rise = 0.6 }) => (
  <AbsoluteFill>
    {Array.from({ length: n }, (_, i) => {
      const x0 = random(`${seed}x${i}`) * W, y0 = random(`${seed}y${i}`) * H, sp = 0.4 + random(`${seed}s${i}`) * 1.2, r = 2 + random(`${seed}r${i}`) * 4;
      const x = (x0 + Math.sin(f / 40 + i) * 30 + f * 0.25 * sp) % W, y = ((y0 - f * rise * sp) % H + H) % H;
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: r, height: r, borderRadius: "50%", background: color, filter: "blur(1px)", opacity: 0.4 + 0.6 * random(`${seed}o${i}`) }} />;
    })}
  </AbsoluteFill>
);
// light rays fanning out of a point (screen-blended)
export const Rays: React.FC<{ x: number; y: number; f: number; color: string; a: number; n?: number; len?: number }> = ({ x, y, f, color, a, n = 14, len = 1400 }) => (
  a <= 0 ? null : (
    <svg style={{ position: "absolute", left: 0, top: 0, mixBlendMode: "screen", opacity: a }} width={W} height={H}>
      <defs>
        <radialGradient id={`rg${x}${y}`} cx={x} cy={y} r={len} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={color} stopOpacity={0.9} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      {Array.from({ length: n }, (_, i) => {
        const ang = (i / n) * Math.PI * 2 + f * 0.004, w = 0.05 + 0.04 * Math.sin(i * 2.1);
        const x1 = x + Math.cos(ang - w) * len, y1 = y + Math.sin(ang - w) * len, x2 = x + Math.cos(ang + w) * len, y2 = y + Math.sin(ang + w) * len;
        return <path key={i} d={`M${x},${y} L${x1},${y1} L${x2},${y2} Z`} fill={`url(#rg${x}${y})`} opacity={0.35 + 0.3 * Math.sin(i * 1.7)} />;
      })}
    </svg>
  )
);

// ---------- figures (local units: feet at 0,0, ~400 tall, facing +x) ----------
const Leg: React.FC<{ hx: number; a: number; len?: number }> = ({ hx, a, len = 125 }) => (
  <g transform={`translate(${hx},${-len}) rotate(${a})`}>
    <rect x={-8} y={0} width={16} height={len} rx={8} fill={INK} />
    <ellipse cx={9} cy={len - 3} rx={17} ry={7} fill={INK} />
  </g>
);
const Arm: React.FC<{ sx: number; sy: number; a: number; len?: number; sword?: boolean }> = ({ sx, sy, a, len = 120, sword }) => (
  <g transform={`translate(${sx},${sy}) rotate(${a})`}>
    <rect x={-9} y={0} width={18} height={len} rx={9} fill={INK} />
    <circle cx={0} cy={len} r={11} fill={INK} />
    {sword && (
      <g transform={`translate(0,${len})`}>
        <rect x={-3.5} y={0} width={7} height={170} rx={2} fill={INK} />
        <rect x={-18} y={-4} width={36} height={8} rx={3} fill={INK} />
      </g>
    )}
  </g>
);
export type Pose = { legs?: [number, number]; arms?: [number, number]; bob?: number; head?: [number, number]; sword?: boolean; cloakWave?: number; kneel?: number };
export const walkPose = (f: number, speed = 0.85, phase = 0): Pose => {
  const p = (f / FPS) * Math.PI * 2 * speed + phase, s = Math.sin(p);
  return { legs: [24 * s, -24 * s], arms: [-16 * s, 16 * s], bob: 5 * Math.abs(Math.sin(p)), cloakWave: f };
};
// the man: hooded, red cloak (his identity, like the reference hero's red cape)
export const Man: React.FC<{ x: number; y: number; s: number; pose: Pose; dir?: 1 | -1; rot?: number; cloak?: boolean; color?: string }> = ({ x, y, s, pose, dir = 1, rot = 0, cloak = true }) => {
  const [l1, l2] = pose.legs ?? [4, -4];
  const [a1, a2] = pose.arms ?? [6, -6];
  const bob = pose.bob ?? 0, [hx, hy] = pose.head ?? [0, 0], wv = pose.cloakWave ?? 0;
  const k = pose.kneel ?? 0; // 0 standing, 1 on the knees
  const w = Math.sin(wv / 7) * 10, w2 = Math.sin(wv / 5 + 1) * 8;
  return (
    <g transform={`translate(${x},${y}) scale(${s * dir},${s}) rotate(${rot})`}>
      <g transform={`translate(0,${-bob + k * 95})`}>
        {cloak && (
          <path d={`M22,-306 C-6,-306 -38,-292 -50,-250 C-62,-200 -74,-150 ${-96 + w},-92 C${-80 + w2},-86 ${-66 + w},-98 ${-52 + w2},-94 C-40,-160 -24,-230 12,-282 Z`} fill={CLOAK} />
        )}
        <Arm sx={-24} sy={-292} a={a2} />
        <g transform={`rotate(${k * -55}, 0, -125)`}><Leg hx={-6} a={l2 + k * 70} /></g>
        <path d="M-30,-312 C-46,-300 -50,-262 -52,-200 L-60,-108 Q0,-96 60,-108 L52,-200 C50,-262 46,-300 30,-312 Z" fill={INK} />
        <g transform={`rotate(${k * -55}, 0, -125)`}><Leg hx={6} a={l1 + k * 70} /></g>
        <Arm sx={26} sy={-292} a={a1} sword={pose.sword} />
        <g transform={`translate(${hx},${hy})`}>
          <circle cx={4} cy={-346} r={33} fill={INK} />
          <path d="M-30,-326 C-40,-360 -26,-388 4,-392 C-12,-394 -30,-398 -44,-392 C-40,-380 -38,-360 -36,-338 Z" fill={INK} />
        </g>
        {cloak && <path d={`M30,-312 C16,-300 -14,-300 -30,-312 C-20,-322 18,-324 30,-312 Z`} fill={CLOAK_D} />}
      </g>
    </g>
  );
};
// the worshipper: a hooded figure kneeling in prayer
export const Worshipper: React.FC<{ x: number; y: number; s: number; headX?: number; dir?: 1 | -1 }> = ({ x, y, s, headX = 0, dir = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s * dir},${s})`}>
    <path d="M-78,0 C-80,-60 -62,-120 -36,-158 C-28,-176 26,-178 34,-156 C58,-118 76,-60 74,0 Z" fill={INK} />
    <g transform={`translate(${headX},0)`}>
      <circle cx={4} cy={-190} r={30} fill={INK} />
      <path d="M-26,-176 C-34,-210 -16,-232 8,-232 C30,-232 40,-210 34,-180 Z" fill={INK} />
    </g>
  </g>
);
// the scholar: turban, long robe, staff; arm can point
export const Scholar: React.FC<{ x: number; y: number; s: number; point?: number; dir?: 1 | -1; bob?: number }> = ({ x, y, s, point = 0, dir = 1, bob = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s * dir},${s})`}>
    <g transform={`translate(0,${-bob})`}>
      <rect x={-56} y={-372} width={7} height={372} rx={3} fill={INK} />
      <Arm sx={-26} sy={-288} a={18} len={110} />
      <path d="M-34,-300 C-52,-282 -58,-200 -66,0 L66,0 C58,-200 52,-282 34,-300 Z" fill={INK} />
      <Arm sx={28} sy={-288} a={interpolate(point, [0, 1], [-8, -100])} len={124} />
      <circle cx={2} cy={-332} r={28} fill={INK} />
      <ellipse cx={0} cy={-354} rx={38} ry={22} fill={INK} />
      <path d="M-10,-312 L26,-312 L12,-268 Z" fill={INK} />
    </g>
  </g>
);
export const Candle: React.FC<{ x: number; y: number; s: number; f: number; lit?: number }> = ({ x, y, s, f, lit = 1 }) => {
  const fl = 1 + 0.08 * Math.sin(f * 1.7) + 0.05 * Math.sin(f * 4.1);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {lit > 0 && <circle cx={0} cy={-58} r={90 * fl} fill="url(#candleGlow)" opacity={lit} />}
      <rect x={-7} y={-44} width={14} height={44} rx={2} fill={INK} />
      {lit > 0 && <path d={`M0,${-48} C-7,-58 -6,-70 0,${-80 * fl} C6,-70 7,-58 0,-48 Z`} fill="#ffe3a6" opacity={lit} />}
    </g>
  );
};
export const Defs: React.FC = () => (
  <defs>
    <radialGradient id="candleGlow"><stop offset="0" stopColor="#ffd38a" stopOpacity="0.95" /><stop offset="0.35" stopColor="#ff9a3c" stopOpacity="0.45" /><stop offset="1" stopColor="#ff7a20" stopOpacity="0" /></radialGradient>
  </defs>
);
export const Palm: React.FC<{ x: number; y: number; s: number; f: number; color?: string }> = ({ x, y, s, f, color = INK }) => {
  const sw = Math.sin(f / 25) * 3;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M-6,0 C-2,-80 6,-160 18,-230 L26,-230 C16,-160 10,-80 8,0 Z" fill={color} />
      <g transform={`translate(22,-232) rotate(${sw})`}>
        {[-160, -130, -100, -60, -25, 10, 35].map((a, i) => (
          <path key={i} transform={`rotate(${a})`} d="M0,0 C30,-14 70,-12 104,10 C70,-2 34,-2 0,6 Z" fill={color} />
        ))}
      </g>
    </g>
  );
};
// a town skyline: flat-roofed houses; window colour sets the mood
export const Town: React.FC<{ x: number; y: number; s: number; win: string; seed: string; n?: number; color?: string; f?: number }> = ({ x, y, s, win, seed, n = 7, color = INK, f = 0 }) => {
  let cx = 0;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {Array.from({ length: n }, (_, i) => {
        const w = 60 + random(`${seed}w${i}`) * 70, h = 70 + random(`${seed}h${i}`) * 110, x0 = cx;
        cx += w - 6;
        const wins = Math.floor(random(`${seed}n${i}`) * 3);
        return (
          <g key={i}>
            <rect x={x0} y={-h} width={w} height={h} fill={color} />
            {Array.from({ length: wins }, (_, j) => (
              <rect key={j} x={x0 + 14 + j * 22} y={-h + 22 + (j % 2) * 26} width={10} height={14} fill={win} opacity={0.75 + 0.25 * Math.sin(f / 9 + i + j)} />
            ))}
          </g>
        );
      })}
    </g>
  );
};
