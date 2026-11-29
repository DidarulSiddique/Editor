// "MARLON BEING A CHUD." → "VIKTOR." → montage: a frame-for-frame rebuild of the second reference (@platnumxi-style edit),
// with the user's change: the red title reads VIKTOR instead of MARLON LAST YEAR, and the montage is the friend (Viktor).
// 1080x1920, 30 fps, 688 frames (22.93 s). As in the mog edit, everything plays in a centred 1080x1080 square (y 420–1500).
// Frame numbers are the reference's measured cuts (per-frame difference scan). The montage (6.1–12.8 s) repeats at +228 frames,
// exactly as in the reference. The editor's signature card ("platnum…") becomes "viktor…".
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import React from "react";
import { AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, Sequence, interpolate, random, staticFile, useCurrentFrame } from "remotion";

export const VTOTAL = 688;
const SQ = 1080, TOP = 420, FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const hand = (f: number, seed: number, amp = 6, rot = 0.35) => {
  const t = f / FPS;
  const x = amp * (0.6 * Math.sin(t * 1.9 + seed) + 0.4 * Math.sin(t * 4.7 + seed * 2.1));
  const y = amp * (0.6 * Math.sin(t * 1.5 + seed * 3.3) + 0.4 * Math.sin(t * 3.9 + seed * 0.7));
  return `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${(rot * Math.sin(t * 1.2 + seed * 5)).toFixed(3)}deg)`;
};
const Vig: React.FC<{ v?: number }> = ({ v = 0.35 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 78% 74% at 50% 46%, rgba(0,0,0,0) 45%, rgba(0,0,0,${v}) 100%)` }} />
);
const Flash: React.FC<{ o: number; c?: string }> = ({ o, c = "#fff" }) => (o > 0 ? <AbsoluteFill style={{ background: c, opacity: o }} /> : null);

// ---- sources ----
// clip.mp4 is 720x480; x,y,w crop in source pixels; from = source second (advances with the shot)
type Look = { grade?: string; invert?: boolean; blur?: number; extra?: string };
const ClipShot: React.FC<{ from: number; x: number; y: number; w: number; f: number; seed: number; push?: [number, number]; n?: number } & Look> = ({ from, x, y, w, f, seed, push = [1.0, 1.05], n = 30, grade = "", invert, blur, extra = "" }) => {
  const k = SQ / w, z = interpolate(f, [0, n], push, clamp);
  const filt = `${grade}${invert ? " invert(1)" : ""}${blur ? ` blur(${blur}px)` : ""}`;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `${hand(f, seed, 5)} scale(${z}) ${extra}` }}>
        <Freeze frame={Math.min(277, Math.round(from * FPS) + f)}>
          <OffthreadVideo src={staticFile("clip.mp4")} muted style={{ position: "absolute", left: -x * k, top: -y * k, width: 720 * k, height: 480 * k, filter: filt }} />
        </Freeze>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
// a still: crop (sx, sy, sw) in image pixels of an image iw x ih
const ImgShot: React.FC<{ src: string; iw: number; ih: number; sx: number; sy: number; sw: number; f: number; seed: number; push?: [number, number]; n?: number } & Look> = ({ src, iw, ih, sx, sy, sw, f, seed, push = [1.02, 1.1], n = 30, grade = "", invert, blur, extra = "" }) => {
  const k = SQ / sw, z = interpolate(f, [0, n], push, clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `${hand(f, seed, 7)} scale(${z}) ${extra}` }}>
        <Img src={staticFile(src)} style={{ position: "absolute", left: -sx * k, top: -sy * k, width: iw * k, height: ih * k, filter: `${grade}${invert ? " invert(1)" : ""}${blur ? ` blur(${blur}px)` : ""}` }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---- 0–113: "MARLON BEING A CHUD." over the Marlon photo (three framings) ----
const MG = "saturate(0.72) contrast(1.12) brightness(0.95)";
const MW = 1322, MH = 2364;
const Chud: React.FC = () => {
  const f = useCurrentFrame();
  const streak = f >= 3 && f <= 5 ? [1, 0.75, 0.3][f - 3] : 0;
  const flash = f === 37 || f === 71 ? 0.85 : 0;
  let shot: React.ReactNode;
  if (f <= 37) shot = <ImgShot src="marlon_full.jpg" iw={MW} ih={MH} sx={0} sy={40} sw={MW} f={f} seed={1} push={[1.0, 1.06]} n={37} grade={MG} />;
  else if (f <= 71) shot = <ImgShot src="marlon_full.jpg" iw={MW} ih={MH} sx={140} sy={60} sw={760} f={f - 38} seed={2} push={[1.04, 1.1]} n={33} grade={MG} />;
  else {
    // the whole photo, fitted to the square's height over a blurred fill of itself
    const g = f - 72, z = interpolate(g, [0, 41], [1.0, 1.05], clamp), h = SQ, w = (MW / MH) * h;
    shot = (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Img src={staticFile("marlon_full.jpg")} style={{ position: "absolute", left: -60, top: -500, width: SQ + 120, height: (SQ + 120) * (MH / MW), filter: `${MG} blur(26px) brightness(0.55)` }} />
        <AbsoluteFill style={{ transform: `${hand(g, 3, 5)} scale(${z})` }}>
          <Img src={staticFile("marlon_full.jpg")} style={{ position: "absolute", left: (SQ - w) / 2, top: 0, width: w, height: h, filter: MG }} />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {shot}
      <Vig v={0.4} />
      {f >= 6 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 488, textAlign: "center", fontFamily: "Inter", fontWeight: 800, fontSize: 56, letterSpacing: -2.6, lineHeight: 0.98, color: "#fff",
          textShadow: "0 0 6px rgba(255,255,255,0.95), 0 0 16px rgba(255,255,255,0.6), 0 2px 26px rgba(0,0,0,0.75), 0 0 46px rgba(0,0,0,0.5)" }}>
          MARLON BEING<br />A CHUD..
        </div>
      )}
      {streak > 0 && (
        <AbsoluteFill style={{ opacity: streak }}>
          {[[392, 26], [432, 10], [452, 44], [508, 14], [530, 30], [570, 8]].map(([x, w], i) => (
            <div key={i} style={{ position: "absolute", left: x, top: 0, width: w, height: SQ, background: "#fff", filter: "blur(3px)" }} />
          ))}
        </AbsoluteFill>
      )}
      <Flash o={flash} />
    </AbsoluteFill>
  );
};

// ---- 114–182: "VIKTOR." in red neon over the friend ----
const VG = "saturate(0.75) contrast(1.12) brightness(1.02)";
const Title: React.FC = () => {
  const f = useCurrentFrame(); // 0..68 (abs 114..182)
  const g = f - 30; // second shot starts at abs 144
  const glitch = f >= 46 && f <= 57; // abs 160–171: red streaks tear through the title
  const gone = f >= 58;
  const jx = glitch ? (random(`gx${f}`) - 0.5) * 26 : 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {f < 30
        ? <ClipShot from={5.0} x={170} y={10} w={460} f={f} seed={4} push={[1.0, 1.05]} n={30} grade={VG} invert={f === 0} />
        : <ClipShot from={6.3} x={245} y={70} w={290} f={g} seed={5} push={[1.02, 1.1]} n={39} grade={VG} />}
      <Vig v={0.4} />
      {!gone && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 500, textAlign: "center", transform: `translateX(${jx}px)`, fontFamily: "Inter", fontWeight: 800, fontSize: 92, letterSpacing: -3,
          color: "#ff2d2d", textShadow: "0 0 6px rgba(255,40,40,0.95), 0 0 18px rgba(255,20,20,0.85), 0 0 40px rgba(255,0,0,0.6)", opacity: f === 0 ? 0.9 : 1 }}>
          VIKTOR.
        </div>
      )}
      {glitch && (
        <AbsoluteFill>
          {Array.from({ length: 7 }, (_, i) => {
            const x = 300 + random(`rx${i}-${Math.floor(f / 2)}`) * 480, w = 4 + random(`rw${i}-${f}`) * 22;
            return <div key={i} style={{ position: "absolute", left: x, top: 0, width: w, height: SQ, background: "#ff2020", opacity: 0.85, filter: "blur(2px)", boxShadow: "0 0 18px #ff0000" }} />;
          })}
        </AbsoluteFill>
      )}
      <Flash o={f === 29 ? 0.8 : f === 67 || f === 68 ? 0.7 : 0} />
    </AbsoluteFill>
  );
};

// ---- montage: 201 frames (abs 183–383, repeated at 411–611) ----
const MON = "saturate(0.42) contrast(1.2) brightness(1.06)";
const TINT = <AbsoluteFill style={{ background: "rgba(40,70,100,0.12)" }} />;
const punch = (g: number) => `scale(${interpolate(g, [0, 4], [1.1, 1.0], clamp)}) translate(${g < 3 ? (random(`p${g}`) - 0.5) * 18 : 0}px, ${g < 3 ? (random(`q${g}`) - 0.5) * 18 : 0}px)`;
const Montage: React.FC = () => {
  const f = useCurrentFrame(); // 0..200
  const cut = (a: number, b: number) => f >= a && f <= b;
  let shot: React.ReactNode = null;
  let flash = 0;
  if (cut(0, 30)) {
    // the fast photo change: the five face-centred selfies swap every 3 frames (twice round), with a smear and punch on each swap
    const i = Math.floor(f / 3) % 5, first = f % 3 === 0;
    shot = <ImgShot src={`fast${i + 1}.jpg`} iw={1080} ih={1080} sx={0} sy={0} sw={1080} f={f} seed={6 + i} push={[1.03, 1.08]} n={30} grade={MON} blur={first ? 3 : 0} extra={first ? "scale(1.06)" : ""} />;
  } else if (cut(31, 44)) shot = <ClipShot from={5.6} x={285} y={60} w={230} f={f - 31} seed={8} push={[1.0, 1.14]} n={14} grade={MON} extra={punch(f - 31)} />;
  else if (cut(45, 57)) { shot = <ClipShot from={0.2} x={150} y={0} w={450} f={f - 45} seed={9} grade={MON} extra={punch(f - 45)} />; flash = f === 52 ? 0.9 : f === 53 ? 0.4 : 0; }
  else if (cut(58, 69)) shot = <ImgShot src="drink.jpg" iw={1300} ih={1300} sx={0} sy={0} sw={1300} f={f - 58} seed={10} push={[1.04, 1.12]} n={12} grade={MON} extra={punch(f - 58)} />;
  else if (cut(70, 80)) shot = <ClipShot from={2.0} x={170} y={0} w={430} f={f - 70} seed={11} grade={MON} extra={punch(f - 70)} />;
  else if (cut(81, 89)) {
    const g = f - 81;
    shot = (
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 55% 60% at 52% 40%, #8a8f96 0%, #4a4f56 55%, #1c1f24 100%)" }}>
        <AbsoluteFill style={{ transform: `translateX(${interpolate(g, [0, 3], [-140, 0], clamp)}px) ${hand(g, 12, 6)}` }}>
          <Img src={staticFile("besiktas.png")} style={{ position: "absolute", left: 230, top: -50, height: 1760, filter: `${MON} brightness(1.3)${g < 2 ? " blur(4px)" : ""}` }} />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  } else if (cut(90, 115)) shot = <ClipShot from={7.4} x={265} y={45} w={290} f={f - 90} seed={13} push={[1.0, 1.08]} n={26} grade={MON} extra={punch(f - 90)} />;
  else if (cut(116, 128)) shot = <ClipShot from={3.4} x={200} y={20} w={380} f={f - 116} seed={14} grade={MON} extra={punch(f - 116)} />;
  else if (cut(129, 143)) shot = <ClipShot from={8.6} x={270} y={40} w={300} f={f - 129} seed={15} grade={MON} invert={f === 129} extra={punch(f - 129)} />;
  else if (cut(144, 157)) shot = <ImgShot src="school_wide.jpg" iw={1200} ih={1200} sx={0} sy={0} sw={1200} f={f - 144} seed={16} push={[1.15, 1.02]} n={6} grade={MON} blur={f - 144 < 3 ? 5 - (f - 144) * 1.6 : 0} />;
  else if (cut(158, 167)) {
    const g = f - 158, d = 10 - g;
    shot = (
      <AbsoluteFill>
        <ImgShot src="school_face.jpg" iw={900} ih={900} sx={60} sy={60} sw={780} f={g} seed={17} grade={MON} extra={`translate(${(random(`s${f}`) - 0.5) * 20}px, 0)`} />
        <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.55, transform: `translateX(${d}px)` }}>
          <ImgShot src="school_face.jpg" iw={900} ih={900} sx={60} sy={60} sw={780} f={g} seed={17} grade={`${MON} sepia(1) hue-rotate(-50deg) saturate(4)`} />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  } else {
    const g = f - 168;
    shot = <ClipShot from={0.7} x={230} y={0} w={340} f={g} seed={18} push={[1.0, 1.1]} n={33} grade={MON} invert={f === 186} extra={punch(g)} />;
    flash = f === 199 || f === 200 ? 0.9 : 0;
  }
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {shot}
      {TINT}
      <Vig v={0.35} />
      <Flash o={flash} />
    </AbsoluteFill>
  );
};

// ---- lyric cards: black, a live waveform line and the sung word ----
const Wave: React.FC<{ f: number; bright?: boolean }> = ({ f, bright }) => (
  <svg style={{ position: "absolute", left: 0, top: 0 }} width={SQ} height={SQ}>
    {Array.from({ length: 132 }, (_, i) => {
      const x = 180 + i * 5.5, mid = Math.abs(i - 66) < 26;
      if (mid) return null;
      const spike = i > 3 && i < 30 ? random(`w${i}-${Math.floor(f / 2)}`) : random(`w${i}-${Math.floor(f / 2)}`) * 0.22;
      const h = 3 + spike * 80;
      return <rect key={i} x={x} y={540 - h / 2} width={2.2} height={h} fill={bright ? "#222" : "#e9e9e9"} opacity={0.9} />;
    })}
  </svg>
);
const Card: React.FC<{ word: string; wave?: boolean; white?: boolean; glitch?: boolean; big?: boolean }> = ({ word, wave = true, white, glitch, big }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: white ? "#fff" : "#000" }}>
      {wave && !glitch && <Wave f={f} bright={white} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: big ? 500 : 505, textAlign: "center", fontFamily: "Inter", fontWeight: 800, fontSize: big ? 66 : 56, letterSpacing: -2.6,
        color: white ? "#111" : "#f2f2f2", textShadow: white ? "none" : "0 0 6px rgba(255,255,255,0.8), 0 0 16px rgba(255,255,255,0.4)",
        transform: glitch ? "scaleY(9)" : undefined, opacity: glitch ? 0.85 : 1 }}>
        {word}
      </div>
    </AbsoluteFill>
  );
};
const C: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({ a, b, children }) => <Sequence from={a} durationInFrames={b - a + 1} layout="none">{children}</Sequence>;

export const Viktor: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <div style={{ position: "absolute", left: 0, top: TOP, width: SQ, height: SQ, overflow: "hidden", background: "#000" }}>
      <C a={0} b={113}><Chud /></C>
      <C a={114} b={182}><Title /></C>
      <C a={183} b={383}><Montage /></C>
      <C a={384} b={390}><Card word="me." /></C>
      <C a={391} b={394}><Card word="they." /></C>
      <C a={395} b={395}><Card word="foamin'!" glitch /></C>
      <C a={396} b={397}><Card word="foamin'!" white /></C>
      <C a={398} b={410}><Card word="foamin'!" /></C>
      <C a={411} b={611}><Montage /></C>
      <C a={612} b={614}><Card word="full." white /></C>
      <C a={615} b={617}><Card word="of." /></C>
      <C a={618} b={623}><Card word="bad." /></C>
      <C a={624} b={626}><Card word="omens." white /></C>
      <C a={627} b={638}><Card word="omens." /></C>
      <C a={639} b={639}><Card word="viktor" glitch big /></C>
      <C a={640} b={648}><Card word="viktor" wave={false} big /></C>
      <C a={649} b={686}><Card word="viktor..." wave={false} big /></C>
      <C a={687} b={687}><Card word="viktor..." glitch big wave={false} /></C>
    </div>
    <Audio src={staticFile("music2.wav")} />
  </AbsoluteFill>
);
