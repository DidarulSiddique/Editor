// Mog edit: a frame-for-frame rebuild of the reference (@pslarena-style "MOGGED" → facial analysis → "Chad").
// 1080x1920, 30 fps, 523 frames (17.43 s). Like the reference, everything plays in a 1080x1080 square in the middle
// (y 420–1500) on black. Shot boundaries are the reference's measured cuts (per-frame difference scan).
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/600.css";
import React from "react";
import EYES from "./marlon_eyes.json";
import { AbsoluteFill, Audio, Easing, Freeze, Img, OffthreadVideo, Sequence, interpolate, random, staticFile, useCurrentFrame } from "remotion";

export const TOTAL = 523;
const SQ = 1080, TOP = 420, FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.out(Easing.cubic), inOut = Easing.inOut(Easing.cubic);

// [from, to] frames, measured on the reference
const S = {
  starter: [0, 245], dark: [246, 279], a: [280, 296], b: [297, 314], c: [315, 332], scan: [333, 390],
  drink: [391, 410], besik: [411, 423], d1: [424, 446], d2: [447, 455], d3: [456, 475], d4: [476, 496], d5: [497, 522],
} as const;
const len = (k: keyof typeof S) => S[k][1] - S[k][0] + 1;

const hand = (f: number, seed: number, amp = 6, rot = 0.35) => {
  const t = f / FPS;
  const x = amp * (0.6 * Math.sin(t * 1.9 + seed) + 0.4 * Math.sin(t * 4.7 + seed * 2.1));
  const y = amp * (0.6 * Math.sin(t * 1.5 + seed * 3.3) + 0.4 * Math.sin(t * 3.9 + seed * 0.7));
  return `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${(rot * Math.sin(t * 1.2 + seed * 5)).toFixed(3)}deg)`;
};
const Vignette: React.FC<{ v: number; tint?: string }> = ({ v, tint }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 70% at 50% 45%, rgba(0,0,0,0) 40%, rgba(0,0,0,${v}) 100%)${tint ? `, ${tint}` : ""}` }} />
);

// A crop of a 720x480 source video filling the square. x,y,w in source pixels; from = source second.
const Clip: React.FC<{ src: string; from: number; x: number; y: number; w: number; grade?: string; push?: [number, number]; n: number; seed: number; amp?: number; vig?: number; tint?: string }> = ({ src, from, x, y, w, grade, push = [1, 1.04], n, seed, amp = 5, vig = 0.5, tint }) => {
  const f = useCurrentFrame();
  const k = SQ / w, z = interpolate(f, [0, n], push, clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `${hand(f, seed, amp)} scale(${z})` }}>
        <Freeze frame={Math.round(from * FPS) + f}>
          <OffthreadVideo src={staticFile(src)} muted style={{ position: "absolute", left: -x * k, top: -y * k, width: 720 * k, height: 480 * k, filter: grade }} />
        </Freeze>
      </AbsoluteFill>
      <Vignette v={vig} tint={tint} />
    </AbsoluteFill>
  );
};
const Photo: React.FC<{ src: string; grade?: string; push?: [number, number]; n: number; seed: number; vig?: number; tint?: string; children?: React.ReactNode }> = ({ src, grade, push = [1.03, 1.1], n, seed, vig = 0.5, tint, children }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `${hand(f, seed, 7)} scale(${interpolate(f, [0, n], push, clamp)})` }}>
        {children ?? <Img src={staticFile(src)} style={{ width: SQ, height: SQ, objectFit: "cover", filter: grade }} />}
      </AbsoluteFill>
      <Vignette v={vig} tint={tint} />
    </AbsoluteFill>
  );
};

const DARK = "brightness(0.62) contrast(1.3) saturate(0.55)";
const WARM = "sepia(0.42) saturate(1.4) brightness(0.86) contrast(1.18) hue-rotate(-8deg)";
const NIGHT = "brightness(0.78) contrast(1.2) saturate(0.8)";
const NIGHT_TINT = "linear-gradient(rgba(8,16,34,0.14), rgba(8,16,34,0.14))";

// ---- the starter: the 9 s clip with Marlon composited behind the friend (work/composite.py) ----
const Starter: React.FC = () => {
  const f = useCurrentFrame();
  const t = interpolate(f, [228, 236], [0, 1], { ...clamp, easing: out });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: hand(f, 1.3, 5, 0.3) + " scale(1.025)" }}>
        <OffthreadVideo src={staticFile("starter_comp.mp4")} muted style={{ position: "absolute", left: -LBL.cropX * (SQ / LBL.cropW), top: 0, width: 720 * (SQ / LBL.cropW), height: 480 * (SQ / LBL.cropW), filter: "contrast(1.06) saturate(1.06)" }} />
        {t > 0 && (() => {
          // the bar sits across Marlon's eyes and follows them (track from work/composite.py); nudged right of the eye
          // midpoint so it clears the phone crop (x ≥ 110) while still covering both eyes
          const [ex, ey] = EYES[Math.min(f, EYES.length - 1)], k = SQ / LBL.cropW;
          return (
            <div style={{ position: "absolute", left: (ex - LBL.cropX) * k + LBL.dx, top: ey * k, transform: `translate(-50%, -50%) scale(${1.35 - 0.35 * t})`, opacity: t,
              background: "#0a0a0a", padding: "11px 18px 13px", borderRadius: 4, fontFamily: "Inter", fontWeight: 900, fontSize: 58, letterSpacing: 1, color: "#e8141c", lineHeight: 1.1, whiteSpace: "nowrap" }}>
              MOGGED
            </div>
          );
        })()}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const LBL = { cropX: 180, cropW: 400, dx: 46 };

// ---- facial analysis (11.10–13.00 s) ----
const CY = "#2fb4ff";
const Corner: React.FC<{ x: number; y: number; sx: number; sy: number }> = ({ x, y, sx, sy }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 64, height: 64, transform: `scale(${sx}, ${sy})`, transformOrigin: "0 0",
    borderLeft: `4px solid ${CY}`, borderTop: `4px solid ${CY}`, boxShadow: `-4px -4px 14px -6px ${CY}`, filter: `drop-shadow(0 0 6px ${CY})` }} />
);
const Mark: React.FC<{ x1: number; y1: number; x2: number; y2: number; label: string; t: number; lx?: number; ly?: number }> = ({ x1, y1, x2, y2, label, t, lx = 0, ly = -14 }) => {
  if (t <= 0) return null;
  const xe = x1 + (x2 - x1) * t, ye = y1 + (y2 - y1) * t;
  return (
    <>
      <line x1={x1} y1={y1} x2={xe} y2={ye} stroke={CY} strokeWidth={2} opacity={0.9} />
      <circle cx={x1} cy={y1} r={4} fill={CY} />
      {t > 0.95 && <circle cx={x2} cy={y2} r={4} fill={CY} />}
      {t > 0.6 && <text x={(x1 + x2) / 2 + lx} y={(y1 + y2) / 2 + ly} fill="#bfe8ff" fontFamily="JetBrains Mono" fontWeight={600} fontSize={17} textAnchor="middle">{label}</text>}
    </>
  );
};
const SCRAMBLE = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789";
const Scan: React.FC = () => {
  const f = useCurrentFrame(); // 0..57  (abs 333..390)
  const shrink = interpolate(f, [30, 37], [0, 1], { ...clamp, easing: inOut });
  const size = 560 - 330 * shrink, cx = 540, cy = 452 - 232 * shrink;
  const px = cx - size / 2, py = cy - size / 2;
  const p1 = interpolate(f, [30, 34], [1, 0], clamp); // phase-1 chrome
  const scanY = interpolate(f, [0, 19], [0, 1], { ...clamp, easing: inOut });
  const marks = (d: number) => interpolate(f, [17 + d, 23 + d], [0, 1], { ...clamp, easing: out });
  const dots = ".".repeat(1 + (Math.floor(f / 5) % 3));
  const prog = interpolate(f, [0, 30], [0.1, 1], clamp);
  const rateIn = interpolate(f, [34, 38], [0, 1], clamp);
  const word = f < 39 ? Array.from({ length: 4 }, (_, i) => SCRAMBLE[Math.floor(random(`s${Math.floor(f / 2)}-${i}`) * SCRAMBLE.length)]).join("") : "Chad";
  const stats = interpolate(f, [40, 47], [0, 1], { ...clamp, easing: out });
  const psl = interpolate(f, [40, 50], [3.2, 6.5], clamp).toFixed(1);
  const top = Math.round(interpolate(f, [40, 50], [41, 8], clamp));
  const caret = Math.floor(f / 8) % 2 === 0;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 62% at 50% 52%, #0d2c48 0%, #061424 45%, #01040a 78%, #000 100%)", fontFamily: "Inter" }}>
      {/* search bar */}
      <div style={{ position: "absolute", left: 150, top: 42, width: 780, height: 62, borderRadius: 31, border: "1.5px solid rgba(70,170,255,0.38)", background: "rgba(8,22,40,0.9)",
        boxShadow: "0 0 24px rgba(30,140,255,0.18)", display: "flex", alignItems: "center", paddingLeft: 26, gap: 16 }}>
        <svg width="24" height="24" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7" stroke="#7cc8ff" strokeWidth="2.4" fill="none" /><line x1="15.5" y1="15.5" x2="21" y2="21" stroke="#7cc8ff" strokeWidth="2.4" strokeLinecap="round" /></svg>
        <span style={{ color: "#8fd0ff", fontWeight: 700, fontSize: 25 }}>AI – Facial Analysis<span style={{ opacity: caret ? 1 : 0, fontWeight: 600 }}> |</span></span>
      </div>
      {/* photo */}
      <div style={{ position: "absolute", left: px, top: py, width: size, height: size, borderRadius: 14 + 6 * shrink, overflow: "hidden",
        border: `2.5px solid ${CY}`, boxShadow: `0 0 28px rgba(47,180,255,0.55), inset 0 0 30px rgba(0,40,80,0.5)` }}>
        <Img src={staticFile("school_face.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "contrast(1.08) saturate(1.05)" }} />
        <AbsoluteFill style={{ opacity: p1 * 0.9, backgroundImage: "linear-gradient(rgba(60,180,255,0.16) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(60,180,255,0.16) 1.5px, transparent 1.5px)", backgroundSize: "40px 40px" }} />
        {f < 22 && (
          <div style={{ position: "absolute", left: 0, right: 0, top: scanY * size - 120, height: 120, background: "linear-gradient(rgba(47,180,255,0), rgba(47,180,255,0.28))", borderBottom: `3px solid #8fe0ff`, boxShadow: `0 6px 18px ${CY}` }} />
        )}
        <svg style={{ position: "absolute", left: 0, top: 0, opacity: p1 }} width={size} height={size} viewBox="0 0 560 560">
          <Mark x1={150} y1={250} x2={410} y2={250} label="63.1mm" t={marks(0)} ly={-12} />
          <Mark x1={190} y1={215} x2={250} y2={212} label="6.5°" t={marks(1)} ly={-10} />
          <Mark x1={320} y1={212} x2={385} y2={215} label="1.8°" t={marks(1)} ly={-10} />
          <Mark x1={280} y1={160} x2={280} y2={420} label="" t={marks(2)} />
          <Mark x1={225} y1={330} x2={335} y2={330} label="38.4mm" t={marks(3)} ly={-10} />
          <Mark x1={240} y1={385} x2={320} y2={385} label="19.0mm" t={marks(4)} ly={22} />
          <Mark x1={170} y1={300} x2={230} y2={400} label="" t={marks(5)} />
          <Mark x1={390} y1={300} x2={330} y2={400} label="11.8mm" t={marks(5)} lx={48} ly={4} />
        </svg>
      </div>
      {/* phase-1 brackets + ANALYZING */}
      <div style={{ opacity: p1 }}>
        <Corner x={208} y={120} sx={1} sy={1} /><Corner x={872} y={120} sx={-1} sy={1} />
        <Corner x={208} y={784} sx={1} sy={-1} /><Corner x={872} y={784} sx={-1} sy={-1} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 800, textAlign: "center", color: CY, fontWeight: 800, fontSize: 25, letterSpacing: 12, textShadow: `0 0 12px ${CY}` }}>ANALYZING{dots}</div>
        <div style={{ position: "absolute", left: 390, top: 846, width: 300, height: 3, background: "rgba(47,180,255,0.18)" }}>
          <div style={{ width: `${prog * 100}%`, height: "100%", background: CY, boxShadow: `0 0 10px ${CY}` }} />
        </div>
      </div>
      {/* phase-2 rating */}
      <div style={{ opacity: rateIn }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 372, textAlign: "center", color: "rgba(120,190,255,0.7)", fontWeight: 700, fontSize: 20, letterSpacing: 9 }}>RATING</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 398, textAlign: "center", fontWeight: 900, fontSize: 172, letterSpacing: -4, lineHeight: 1.1,
          background: "linear-gradient(#8adcff 0%, #2fb4ff 48%, #137ccc 100%)", WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(0 0 26px rgba(40,160,255,0.65))" }}>{word}</div>
      </div>
      <div style={{ position: "absolute", left: 150, top: 640, width: 780, display: "flex", gap: 22, opacity: stats, transform: `translateY(${(1 - stats) * 26}px)` }}>
        {[["PSL", `${psl}/8`], ["POTENTIAL", "Chad"], ["TOP", `${top}%`]].map(([k, v]) => (
          <div key={k} style={{ flex: 1, height: 118, borderRadius: 14, background: "rgba(12,32,56,0.88)", border: "1px solid rgba(80,170,255,0.25)", boxShadow: "0 0 18px rgba(30,140,255,0.15)", position: "relative", textAlign: "center" }}>
            <div style={{ marginTop: 18, color: "#6fa9d8", fontWeight: 700, fontSize: 15, letterSpacing: 4 }}>{k}</div>
            <div style={{ marginTop: 6, color: "#fff", fontWeight: 800, fontSize: 44, letterSpacing: -1 }}>{v}</div>
            <div style={{ position: "absolute", left: "16%", right: "16%", bottom: 12, height: 3, background: CY, boxShadow: `0 0 8px ${CY}` }} />
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---- the whole edit ----
const Seq: React.FC<{ k: keyof typeof S; children: React.ReactNode }> = ({ k, children }) => (
  <Sequence from={S[k][0]} durationInFrames={len(k)} layout="none">{children}</Sequence>
);
export const MogEdit: React.FC = () => {
  const f = useCurrentFrame();
  const fade = interpolate(f, [505, 522], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <div style={{ position: "absolute", left: 0, top: TOP, width: SQ, height: SQ, overflow: "hidden", background: "#000" }}>
        <Seq k="starter"><Starter /></Seq>
        <Seq k="dark"><Clip src="clip.mp4" from={1.6} x={225} y={20} w={300} grade={DARK} n={len("dark")} seed={2} push={[1.0, 1.07]} vig={0.55} tint={NIGHT_TINT} /></Seq>
        <Seq k="a"><Clip src="clip.mp4" from={4.8} x={240} y={50} w={300} grade={WARM} n={len("a")} seed={3} vig={0.55} /></Seq>
        <Seq k="b"><Clip src="clip.mp4" from={6.2} x={240} y={50} w={300} grade={WARM} n={len("b")} seed={4} vig={0.55} /></Seq>
        <Seq k="c"><Clip src="clip.mp4" from={3.0} x={230} y={25} w={300} grade={WARM} n={len("c")} seed={5} vig={0.55} /></Seq>
        <Seq k="scan"><Scan /></Seq>
        <Seq k="drink"><Photo src="drink.jpg" grade="brightness(0.98) contrast(1.1) saturate(1.08) sepia(0.12)" n={len("drink")} seed={6} vig={0.35} /></Seq>
        <Seq k="besik">
          <Photo src="" n={len("besik")} seed={7} vig={0.55} push={[1.02, 1.08]}>
            <AbsoluteFill style={{ background: "radial-gradient(ellipse 55% 60% at 52% 40%, #6e6352 0%, #3a3228 55%, #15120e 100%)" }} />
            <Img src={staticFile("besiktas.png")} style={{ position: "absolute", left: 230, top: -50, height: 1760, filter: "brightness(1.38) contrast(1.02) saturate(1.08)" }} />
          </Photo>
        </Seq>
        <Seq k="d1"><Clip src="clip.mp4" from={7.0} x={265} y={50} w={300} grade={NIGHT} n={len("d1")} seed={8} vig={0.5} tint={NIGHT_TINT} /></Seq>
        <Seq k="d2"><Photo src="stickerface.jpg" grade={NIGHT} n={len("d2")} seed={9} vig={0.5} tint={NIGHT_TINT} push={[1.06, 1.1]} /></Seq>
        <Seq k="d3"><Clip src="clip.mp4" from={5.0} x={240} y={50} w={300} grade={NIGHT} n={len("d3")} seed={10} vig={0.5} tint={NIGHT_TINT} /></Seq>
        <Seq k="d4"><Clip src="clip.mp4" from={0.15} x={250} y={0} w={320} grade={NIGHT} n={len("d4")} seed={11} vig={0.5} tint={NIGHT_TINT} /></Seq>
        <Seq k="d5"><Clip src="clip.mp4" from={8.45} x={270} y={30} w={320} grade={NIGHT} n={len("d5")} seed={12} vig={0.5} tint={NIGHT_TINT} push={[1.0, 1.06]} /></Seq>
        <AbsoluteFill style={{ background: "#000", opacity: fade }} />
      </div>
      <Audio src={staticFile("music.wav")} />
    </AbsoluteFill>
  );
};
