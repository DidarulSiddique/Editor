// Messi lyric/hyper edit, 1080x1920, 30 fps, 477 frames (15.9 s, the length of the r04 song).
// Built in the grammar of the user's 15 references: full-frame images, a cut every 0.2-0.5 s on the drum hits,
// one word per sung syllable (the song isn't in English, so the words are ours), words behind the cut-out player,
// mixed type (yellow condensed, outlined, 3D, gold glowing serif, neon), zoom punches, shake, flashes, RGB split,
// a negative flash and a football-pentagon graphic hit. Every frame number below comes from the isolated vocal and
// the instrumental's onsets (work/song_vox.wav, work/song_inst.wav).
import "@fontsource/anton/400.css";
import "@fontsource/bebas-neue/400.css";
import "@fontsource/playfair-display/900.css";
import React from "react";
import { AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, Sequence, interpolate, random, staticFile, useCurrentFrame } from "remotion";

export const TOTAL = 477;
const W = 1080, H = 1920;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (f: number, a: number, b: number, c: number, d: number) => interpolate(f, [a, b], [c, d], clamp);
// words are timed in absolute frames; each shot's Sequence tells them where the shot starts
const ShotStart = React.createContext(0);

// ---------- photos: full frame, with an aligned cut-out layer so words can sit behind him ----------
type Pic = { src: string; w: number; h: number; fx: number; fy: number };
const P: Record<string, Pic> = {
  p02: { src: "p02", w: 2118, h: 1898, fx: 0.5, fy: 0.3 },
  p03: { src: "p03", w: 1604, h: 2360, fx: 0.42, fy: 0.27 },
  p04: { src: "p04", w: 844, h: 1810, fx: 0.5, fy: 0.42 },
  p05: { src: "p05", w: 1312, h: 2026, fx: 0.56, fy: 0.3 },
  p06: { src: "p06", w: 2074, h: 1188, fx: 0.47, fy: 0.5 },
  p07: { src: "p07", w: 1776, h: 1428, fx: 0.38, fy: 0.45 },
  p08: { src: "p08", w: 1568, h: 1552, fx: 0.42, fy: 0.45 },
  p09: { src: "p09", w: 1560, h: 1510, fx: 0.45, fy: 0.4 },
  p10: { src: "p10", w: 1038, h: 2342, fx: 0.5, fy: 0.4 },
  p11: { src: "p11", w: 1350, h: 2386, fx: 0.47, fy: 0.3 },
};
const layout = (p: Pic, z: number, fx = p.fx, fy = p.fy) => {
  const s = Math.max(W / p.w, H / p.h) * z, w = p.w * s, h = p.h * s;
  const left = Math.min(0, Math.max(W - w, W / 2 - fx * w)), top = Math.min(0, Math.max(H - h, H / 2 - fy * h));
  return { left, top, width: w, height: h };
};
const Photo: React.FC<{ id: string; z: [number, number]; n: number; fy?: [number, number]; fx?: number; grade?: string; behind?: React.ReactNode; front?: React.ReactNode; bg?: string }> = ({ id, z, n, fy, fx, grade = "contrast(1.08) saturate(1.12)", behind, front, bg }) => {
  const f = useCurrentFrame(), p = P[id];
  const L = layout(p, ip(f, 0, n, z[0], z[1]), fx ?? p.fx, fy ? ip(f, 0, n, fy[0], fy[1]) : p.fy);
  const st: React.CSSProperties = { position: "absolute", ...L, filter: grade };
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      {bg ? <Img src={staticFile(bg)} style={{ position: "absolute", inset: 0, width: W, height: H, opacity: 0.0 }} /> : null}
      <Img src={staticFile(`${p.src}.jpg`)} style={st} />
      {behind}
      {behind ? <Img src={staticFile(`${p.src}-cut.png`)} style={st} /> : null}
      {front}
    </AbsoluteFill>
  );
};
// ---------- clips: 1920x1080 sources, cropped to 9:16 around Messi (x = his position across the frame) ----------
const Clip: React.FC<{ src: string; from: number; x: number; x2?: number; rate?: number; n: number; z?: [number, number]; grade?: string }> = ({ src, from, x, x2, rate = 1, n, z = [1.0, 1.06], grade = "contrast(1.12) saturate(1.15)" }) => {
  const f = useCurrentFrame();
  const zz = ip(f, 0, n, z[0], z[1]), vw = (H / 1080) * 1920 * zz, vh = H * zz;
  const cx = x2 === undefined ? x : ip(f, 0, n, x, x2);
  const left = Math.min(0, Math.max(W - vw, W / 2 - cx * vw)), top = (H - vh) / 2;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <Freeze frame={Math.round(from * 30 + f * rate)}>
        <OffthreadVideo src={staticFile(src)} muted style={{ position: "absolute", left, top, width: vw, height: vh, filter: grade }} />
      </Freeze>
    </AbsoluteFill>
  );
};
// ---------- type ----------
type Sty = "yellow" | "outline" | "outlineMag" | "threeD" | "gold" | "neonPink" | "neonBlue" | "white";
const Word: React.FC<{ text: string; at: number; sty: Sty; x?: number; y: number; size: number; until?: number; cond?: number; rot?: number }> = ({ text, at, sty, x = W / 2, y, size, until = 1e9, cond = 1, rot = 0 }) => {
  const f = useCurrentFrame() + React.useContext(ShotStart), k = f - at;
  if (k < 0 || f > until) return null;
  const base: React.CSSProperties = { position: "absolute", left: x, top: y, transform: "translate(-50%, 0)", whiteSpace: "nowrap", lineHeight: 0.9, fontSize: size };
  let st: React.CSSProperties = {}, tf = "", blur = 0, op = 1;
  if (sty === "yellow") {
    st = { fontFamily: "Bebas Neue", color: "#FFD21F", wordSpacing: "0.18em", textShadow: "0 6px 0 rgba(0,0,0,0.35), 0 0 30px rgba(255,190,0,0.35)" };
    tf = `scale(${ip(k, 0, 3, 1.45, 1)})`; blur = ip(k, 0, 3, 10, 0);
  } else if (sty === "outline" || sty === "outlineMag") {
    st = { fontFamily: "Anton", color: sty === "outlineMag" ? "#ff3fb4" : "#fff", WebkitTextStroke: `${Math.round(size * 0.06)}px #000`, paintOrder: "stroke fill", letterSpacing: size * 0.01 };
    tf = `translateY(${ip(k, 0, 3, size * 0.18, 0)}px)`; blur = ip(k, 0, 3, 8, 0); op = ip(k, 0, 2, 0, 1);
  } else if (sty === "threeD") {
    const depth = Array.from({ length: 22 }, (_, i) => `${i + 1}px ${i + 1}px 0 #2b5fa8`).join(", ");
    st = { fontFamily: "Anton", color: "#9fd0ff", textShadow: `${depth}, 26px 30px 30px rgba(0,0,0,0.45)` };
    tf = `translateY(${ip(k, 0, 6, size * 0.5, 0)}px) perspective(900px) rotateX(${ip(k, 0, 6, 35, 12)}deg)`; op = ip(k, 0, 3, 0, 1);
  } else if (sty === "gold") {
    st = { fontFamily: "Playfair Display", fontWeight: 900, background: "linear-gradient(180deg, #fff6d0 0%, #f6cf6b 45%, #b8801e 70%, #fbe7a1 100%)", WebkitBackgroundClip: "text", color: "transparent",
      filter: `drop-shadow(0 ${size * 0.03}px ${size * 0.04}px rgba(0,0,0,0.75)) drop-shadow(0 0 ${size * 0.08}px rgba(255,180,50,0.9)) drop-shadow(0 0 ${size * 0.2}px rgba(255,150,30,0.55))` };
    tf = `translateX(${ip(k, 0, 5, -260, 0)}px)`; blur = ip(k, 0, 5, 16, 0);
  } else if (sty === "neonPink" || sty === "neonBlue") {
    const c = sty === "neonPink" ? "255,60,170" : "80,170,255", core = sty === "neonPink" ? "#ffe0f2" : "#e2f2ff";
    st = { fontFamily: "Bebas Neue", color: core, textShadow: `0 0 8px rgba(${c},1), 0 0 24px rgba(${c},0.9), 0 0 60px rgba(${c},0.7), 0 0 110px rgba(${c},0.5)` };
    op = k < 4 ? [0.3, 1, 0.5, 1][k] : 1;
  } else {
    st = { fontFamily: "Anton", color: "#fff", textShadow: "0 4px 18px rgba(0,0,0,0.6)" };
    op = ip(k, 0, 2, 0, 1);
  }
  return <div style={{ ...base, ...st, opacity: op, transform: `translate(-50%, 0) rotate(${rot}deg) scaleX(${cond}) ${tf}`, filter: [st.filter, blur > 0.3 ? `blur(${blur}px)` : ""].filter(Boolean).join(" ") || undefined }}>{text}</div>;
};
// ---------- graphic hit: football pentagons spinning out of a white flash (r08) ----------
const Pentagons: React.FC<{ n: number }> = ({ n }) => {
  const f = useCurrentFrame(), t = f / n;
  const pent = (cx: number, cy: number, r: number, a: number) => Array.from({ length: 5 }, (_, i) => `${cx + r * Math.cos(((a + i * 72 - 90) * Math.PI) / 180)},${cy + r * Math.sin(((a + i * 72 - 90) * Math.PI) / 180)}`).join(" ");
  return (
    <AbsoluteFill style={{ background: "#f4f4f4" }}>
      <svg width={W} height={H}>
        <polygon points={pent(540, 960, 120 + 900 * t * t, f * 9)} fill="#0a0a0a" />
        {[[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1.6]].map(([dx, dy], i) => (
          <polygon key={i} points={pent(540 + dx * (260 + 520 * t), 960 + dy * (300 + 520 * t), 70 - 30 * t, -f * 12 + i * 30)} fill="#0a0a0a" opacity={1 - t * 0.6} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};
// ---------- the timeline: [from frame, to frame, element] ----------
const shot = (a: number, b: number, el: React.ReactNode) => ({ a, b, el });
const SHOTS = [
  shot(0, 19, <Photo id="p03" z={[1.62, 1.72]} n={20} front={<>
    <Word text="TOO" at={1} sty="outline" y={200} size={320} />
    <Word text="SMALL," at={6} sty="outline" y={520} size={320} />
    <Word text="THEY SAID." at={13} sty="outlineMag" y={1440} size={190} />
  </>} />),
  shot(20, 26, <Clip src="clip4.mp4" from={1.4} x={0.27} n={7} z={[1.25, 1.12]} />),
  shot(27, 33, <Clip src="clip5.mp4" from={0.3} x={0.5} n={7} z={[1.3, 1.15]} />),
  shot(34, 41, <Pentagons n={8} />),
  shot(42, 47, <Clip src="clip4.mp4" from={7.0} x={0.6} n={6} z={[1.2, 1.1]} />),
  shot(48, 54, <Clip src="clip2.mp4" from={3.0} x={0.46} n={7} z={[1.35, 1.2]} />),
  shot(55, 62, <Clip src="clip4.mp4" from={9.0} x={0.52} n={8} z={[1.2, 1.08]} />),
  shot(63, 68, <Photo id="p11" z={[1.15, 1.2]} n={6} grade="grayscale(1) invert(1) contrast(2.4)" />),
  shot(69, 79, <Clip src="clip5.mp4" from={4.1} x={0.3} x2={0.28} n={11} z={[1.3, 1.15]} />),
  shot(80, 89, <Clip src="clip3.mp4" from={7.75} x={0.5} n={10} z={[1.15, 1.3]} />),
  shot(90, 132, <Photo id="p11" z={[1.0, 1.12]} n={43} fy={[0.34, 0.28]} front={<>
    <Word text="SO" at={92} sty="yellow" y={330} size={330} until={100} />
    <Word text="SO HE" at={101} sty="yellow" y={330} size={330} until={111} />
    <Word text="MADE" at={112} sty="yellow" y={620} size={400} />
    <Word text="SO HE" at={112} sty="yellow" y={330} size={330} />
  </>} />),
  shot(133, 175, <Photo id="p10" z={[1.08, 1.18]} n={43} fy={[0.6, 0.22]} behind={<Word text="UP" at={168} sty="threeD" y={540} size={760} />} front={<>
    <Word text="THE WORLD" at={135} sty="outline" y={250} size={150} />
    <Word text="LOOK" at={148} sty="outline" y={410} size={200} />
  </>} />),
  shot(176, 185, <Clip src="clip4.mp4" from={10.25} x={0.46} n={10} z={[1.3, 1.1]} />),
  shot(186, 191, <Clip src="clip5.mp4" from={2.6} x={0.47} n={6} z={[1.2, 1.1]} />),
  shot(192, 200, <Clip src="clip2.mp4" from={4.1} x={0.5} n={9} z={[1.2, 1.35]} />),
  shot(201, 254, <AbsoluteFill>
    <Img src={staticFile("paper.jpg")} style={{ position: "absolute", inset: 0, width: W, height: H }} />
    <AbsoluteFill style={{ mixBlendMode: "multiply" }}>
      <Photo id="p06" z={[1.0, 1.08]} n={54} grade="contrast(1.05) saturate(0.95) sepia(0.15)" behind={<>
        <Word text="8" at={203} sty="gold" x={300} y={120} size={900} />
      </>} front={<>
        <Word text="BALLONS" at={217} sty="gold" y={1420} size={200} />
        <Word text="D’OR" at={238} sty="gold" y={1620} size={210} />
      </>} />
    </AbsoluteFill>
  </AbsoluteFill>),
  shot(255, 270, <Photo id="p08" z={[1.05, 1.15]} n={16} front={<Word text="35" at={258} sty="outline" y={1180} size={560} />} />),
  shot(271, 283, <Photo id="p07" z={[1.15, 1.05]} n={13} front={<Word text="TROPHIES" at={276} sty="yellow" y={1420} size={300} />} />),
  shot(284, 295, <Photo id="p09" z={[1.05, 1.15]} n={12} front={<Word text="AT" at={288} sty="outline" y={1450} size={300} />} />),
  shot(296, 314, <Photo id="p04" z={[1.0, 1.1]} n={19} front={<Word text="BARÇA" at={299} sty="yellow" y={1300} size={420} rot={-4} />} />),
  shot(315, 342, <Photo id="p05" z={[1.05, 1.15]} n={28} grade="contrast(1.08) saturate(1.25)" behind={<Word text="MIAMI" at={326} sty="neonPink" x={300} y={40} size={250} />} />),
  shot(343, 390, <Photo id="p02" z={[1.0, 1.1]} n={48} behind={<>
    <Word text="COPA" at={371} sty="neonBlue" y={70} size={380} />
    <Word text="AMÉRICA" at={382} sty="neonBlue" y={380} size={300} />
  </>} front={<>
    <Word text="BACK" at={345} sty="outline" y={1300} size={230} until={354} />
    <Word text="BACK TO" at={355} sty="outline" y={1300} size={230} until={365} />
    <Word text="BACK TO BACK" at={366} sty="outline" y={1300} size={210} />
  </>} />),
  shot(391, 428, <Clip src="clip2.mp4" from={7.75} x={0.42} x2={0.4} rate={0.45} n={38} z={[1.15, 1.3]} grade="contrast(1.15) saturate(1.1) brightness(1.08)" />),
  shot(429, 454, <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 46%, #2a1a06 0%, #000 60%)" }}><Word text="LEO." at={429} sty="gold" y={720} size={330} /></AbsoluteFill>),
  shot(455, 476, <Photo id="p03" z={[3.2, 1.62]} n={21} />),
];
// hits: cuts that get a shake / flash / RGB split
const HITS: Record<number, { shake?: number; flash?: number; rgb?: number }> = {
  20: { shake: 14, rgb: 10 }, 34: { flash: 0.9 }, 42: { rgb: 8 }, 55: { shake: 10 }, 63: { flash: 0.6 }, 90: { shake: 16, rgb: 8 },
  133: { flash: 0.5 }, 168: { shake: 22, rgb: 12 }, 176: { rgb: 12, shake: 12 }, 192: { rgb: 10 }, 201: { flash: 1 }, 255: { shake: 12 },
  271: { shake: 10 }, 284: { shake: 10 }, 299: { shake: 24, rgb: 14 }, 315: { flash: 0.85 }, 326: { shake: 12 }, 343: { flash: 0.6, shake: 12 },
  382: { shake: 14, rgb: 10 }, 391: { flash: 1 }, 429: { flash: 0.7 },
};
const zoomPunch = (f: number) => {
  // every cut starts slightly too big and snaps back over 4 frames
  const s = SHOTS.find((x) => f >= x.a && f <= x.b)!, k = f - s.a;
  return k < 4 ? 1 + 0.12 * (1 - k / 4) ** 2 : 1;
};
export const Messi: React.FC = () => {
  const f = useCurrentFrame();
  let shake = 0, flash = 0, rgb = 0;
  for (const [k, h] of Object.entries(HITS)) {
    const d = f - Number(k);
    if (d < 0 || d > 5) continue;
    if (h.shake) shake = Math.max(shake, h.shake * (1 - d / 5));
    if (h.flash) flash = Math.max(flash, h.flash * (1 - d / 4));
    if (h.rgb && d < 3) rgb = Math.max(rgb, h.rgb * (1 - d / 3));
  }
  const sx = shake ? (random(`sx${f}`) - 0.5) * 2 * shake : 0, sy = shake ? (random(`sy${f}`) - 0.5) * 2 * shake : 0;
  const scene = (
    <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px) scale(${zoomPunch(f)})` }}>
      {SHOTS.map((s, i) => (
        <Sequence key={i} from={s.a} durationInFrames={s.b - s.a + 1} layout="none"><ShotStart.Provider value={s.a}>{s.el}</ShotStart.Provider></Sequence>
      ))}
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          {[4, 8, 12, 16].map((d) => (
            <filter key={d} id={`rgb${d}`} x="-5%" y="-5%" width="110%" height="110%">
              <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
              <feOffset in="r" dx={d} result="r2" />
              <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
              <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
              <feOffset in="b" dx={-d} result="b2" />
              <feBlend in="r2" in2="g" mode="screen" result="rg" />
              <feBlend in="rg" in2="b2" mode="screen" />
            </filter>
          ))}
        </defs>
      </svg>
      <AbsoluteFill style={{ filter: rgb > 1 ? `url(#rgb${[4, 8, 12, 16].reduce((a, b) => (Math.abs(b - rgb) < Math.abs(a - rgb) ? b : a))})` : undefined }}>{scene}</AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 75% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: "overlay" }}>
        <Img src={staticFile("grain.png")} style={{ position: "absolute", left: -((f * 37) % 200), top: -((f * 53) % 200), width: W + 400, height: H + 400 }} />
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{ background: "#fff", opacity: flash }} />}
      <Audio src={staticFile("song.wav")} />
    </AbsoluteFill>
  );
};
