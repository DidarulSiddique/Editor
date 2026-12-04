// "He killed 100 people… and Allah still forgave him" (Sahih al-Bukhari 3470, Sahih Muslim 2766).
// 1080x1920, 30 fps, 1665 frames (55.5 s). Flat silhouette animation in the style of the reference: no faces, and the
// angels appear only as light. Scene cuts sit on the narration's words (src/words.json, from the vidIQ "Brian" voice).
import "@fontsource/montserrat/600.css";
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/cinzel/700.css";
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import WORDS from "./words.json";
import { W, H, FPS, INK, CLOAK, clamp, ease, easeOut, easeIn, ip, Sky, Disc, Hills, Vignette, Motes, Rays, Man, Worshipper, Scholar, Candle, Defs, Palm, Town, walkPose } from "./kit";

export const TOTAL = 1665;
const f2 = (s: number) => Math.round(s * FPS);
// scene boundaries (frames) — each cut lands just before the word it shows
const SC = { hook: [0, 137], book: [138, 242], ninety: [243, 325], ask: [326, 441], no: [442, 484], kill: [485, 538], hundred: [539, 584],
  road: [585, 707], speak: [708, 831], point: [832, 947], steps: [948, 989], fall: [990, 1028], angels: [1029, 1157], measure: [1158, 1214],
  span: [1215, 1331], lesson: [1332, 1466], you: [1467, 1550], end: [1551, 1664] } as const;
type K = keyof typeof SC;
const S: React.FC<{ k: K; children: React.ReactNode }> = ({ k, children }) => (
  <Sequence from={SC[k][0]} durationInFrames={SC[k][1] - SC[k][0] + 1} layout="none">{children}</Sequence>
);
const len = (k: K) => SC[k][1] - SC[k][0] + 1;
const Cam: React.FC<{ f: number; n: number; z?: [number, number]; ox?: number; oy?: number; children: React.ReactNode }> = ({ f, n, z = [1, 1.06], ox = 50, oy = 55, children }) => (
  <AbsoluteFill style={{ transform: `scale(${interpolate(f, [0, n], z, clamp)})`, transformOrigin: `${ox}% ${oy}%` }}>{children}</AbsoluteFill>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: "absolute", left: 0, top: 0 }} width={W} height={H}><Defs />{children}</svg>
);
const Title: React.FC<{ text: React.ReactNode; f: number; y?: number; size?: number }> = ({ text, f, y = 430, size = 74 }) => (
  <div style={{ position: "absolute", left: 90, right: 90, top: y, textAlign: "center", fontFamily: "Montserrat", fontWeight: 700, fontSize: size, lineHeight: 1.08, color: "#fff",
    letterSpacing: -1, textShadow: "0 3px 0 rgba(0,0,0,0.55), 0 0 22px rgba(0,0,0,0.6)", opacity: ip(f, 0, 6), transform: `translateY(${ip(f, 0, 8, 14, 0, easeOut)}px)` }}>{text}</div>
);
const R: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: "#e5352b" }}>{children}</span>;
const Counter: React.FC<{ n: string; red?: boolean; f: number; pop?: number }> = ({ n, red, f, pop = -99 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", fontFamily: "Montserrat", fontWeight: 600, fontSize: 150, letterSpacing: -4,
    color: red ? "#e5352b" : "#fff", textShadow: "0 4px 0 rgba(0,0,0,0.45), 0 0 30px rgba(0,0,0,0.5)", transform: `scale(${1 + 0.25 * Math.max(0, 1 - (f - pop) / 6) * (f >= pop ? 1 : 0)})` }}>{n}</div>
);
const Ground: React.FC<{ y: number; color?: string }> = ({ y, color = INK }) => <div style={{ position: "absolute", left: -50, right: -50, top: y, height: H - y + 50, background: color }} />;

// ---------------- scenes ----------------
const SUNSET: [number, string][] = [[0, "#170805"], [30, "#3d130b"], [55, "#8c2c16"], [68, "#d35a25"], [74, "#f08a3c"], [76, "#2a0c06"], [100, "#120503"]];
const Desert: React.FC<{ f: number; n: number; warm?: number }> = ({ f, n, warm = 0 }) => {
  const x = interpolate(f, [0, n], [430, 560], clamp);
  return (
    <Cam f={f} n={n} z={[1.0, 1.07]}>
      <Sky stops={SUNSET} />
      <Disc x={590} y={1180} r={250} color="#ffcf8f" glow={`rgba(255,${150 + warm * 60},70,0.9)`} glowR={3 + warm} />
      <Hills y={1420} amp={26} seed={1.2} color="#5c1b0e" dx={-f * 0.15} />
      <Hills y={1475} amp={38} seed={3.4} color="#2c0c06" dx={-f * 0.3} />
      <Svg>
        <path d={`M-20,1590 Q540,1540 1100,1600 L1100,2000 L-20,2000 Z`} fill={INK} />
        <Man x={x} y={1578} s={1.55} pose={walkPose(f)} />
      </Svg>
      <Motes f={f} seed="d" />
    </Cam>
  );
};
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Desert f={f} n={len("hook")} warm={ip(f, 77, 130, 0, 1)} />
      <Title f={f} size={88} text={<>HE KILLED<br /><R>100</R> PEOPLE.</>} />
    </AbsoluteFill>
  );
};
// parchment with the hadith reference, lines being written, a red seal
const SCRIB = Array.from({ length: 9 }, (_, i) => {
  let d = `M0,0`, x = 0;
  const n = 14 + Math.floor(random(`sl${i}`) * 6);
  for (let k = 0; k < n; k++) { const a = 8 + random(`sa${i}-${k}`) * 16, b = 14 + random(`sb${i}-${k}`) * 22; d += ` c${b * 0.3},${-a} ${b * 0.7},${-a} ${b},0 c${-b * 0.2},${a * 0.7} ${b * 0.2},${a * 0.7} ${b * 0.35},${a * 0.2}`; x += b * 1.35; }
  return { d, w: x };
});
const Book: React.FC = () => {
  const f = useCurrentFrame(), n = len("book");
  const seal = f >= 86 ? 1 : 0, sk = interpolate(f, [86, 92], [1.7, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #3a1a0c 0%, #120704 75%)" }}>
      <Cam f={f} n={n} z={[1.0, 1.06]} oy={45}>
        <div style={{ position: "absolute", left: 150, top: 330, width: 780, height: 1040, transform: "rotate(-1.6deg)",
          background: "radial-gradient(ellipse at 50% 40%, #f4d9a4 0%, #e6bd7c 60%, #c9914f 100%)",
          clipPath: "polygon(1% 2%, 12% 0%, 30% 1.5%, 48% 0.2%, 66% 1.4%, 84% 0%, 99% 1.8%, 98% 20%, 100% 41%, 98.5% 63%, 100% 84%, 98% 99%, 80% 98%, 61% 100%, 42% 98.4%, 22% 100%, 3% 98.5%, 0% 80%, 1.6% 58%, 0% 36%, 1.4% 17%)",
          boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", fontFamily: "Cinzel", fontWeight: 700, fontSize: 52, color: "#3b2212", opacity: ip(f, 2, 10) }}>SAHIH AL-BUKHARI</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 132, textAlign: "center", fontFamily: "Cinzel", fontWeight: 700, fontSize: 78, color: "#8a1712", opacity: ip(f, 6, 14) }}>3470</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center", fontFamily: "Cinzel", fontWeight: 700, fontSize: 30, color: "#5a3a22", letterSpacing: 2, opacity: ip(f, 14, 22) }}>— AND SAHIH MUSLIM 2766 —</div>
          <svg style={{ position: "absolute", left: 70, top: 330 }} width={640} height={640}>
            {SCRIB.map((l, i) => {
              const t = ip(f, 18 + i * 8, 30 + i * 8, 0, 1, easeOut), L = 1600;
              return <path key={i} d={l.d} transform={`translate(${i % 3 === 0 ? 30 : 0},${40 + i * 62}) scale(${Math.min(1, 600 / l.w)},1)`} fill="none" stroke="#4a2c18" strokeWidth={3.2} strokeLinecap="round"
                strokeDasharray={L} strokeDashoffset={L * (1 - t)} opacity={0.85} />;
            })}
          </svg>
          {seal > 0 && (
            <div style={{ position: "absolute", left: 70, top: 880, width: 110, height: 110, borderRadius: "50%", transform: `scale(${sk})`,
              background: "radial-gradient(circle at 40% 35%, #d23a30 0%, #a3161a 55%, #6e0c10 100%)", boxShadow: "0 4px 10px rgba(0,0,0,0.4)" }} />
          )}
        </div>
      </Cam>
      <Motes f={f} seed="b" n={14} />
    </AbsoluteFill>
  );
};
const BLOOD: [number, string][] = [[0, "#090304"], [40, "#250709"], [64, "#5a1210"], [72, "#8a2a18"], [76, "#140504"], [100, "#0a0302"]];
const Ninety: React.FC = () => {
  const f = useCurrentFrame(), n = len("ninety");
  const c = Math.round(interpolate(f, [17, 53], [1, 99], { ...clamp, easing: easeIn }));
  return (
    <AbsoluteFill>
      <Cam f={f} n={n} z={[1.04, 1.0]}>
        <Sky stops={BLOOD} />
        <Disc x={540} y={1170} r={290} color="#e7b08a" glow="rgba(200,60,40,0.9)" />
        <Hills y={1440} amp={30} seed={5.1} color="#2a0807" />
        <Svg>
          <path d="M-20,1600 Q540,1560 1100,1610 L1100,2000 L-20,2000 Z" fill={INK} />
          <Man x={540} y={1595} s={1.7} pose={{ legs: [3, -3], arms: [4, -2], head: [10, 22], cloakWave: f }} />
        </Svg>
        <Motes f={f} seed="n" color="rgba(255,120,90,0.45)" />
      </Cam>
      {f >= 17 && <Counter n={String(c)} f={f} pop={53} />}
    </AbsoluteFill>
  );
};
// candlelit room: an arch, the worshipper inside, the man at the door
const Room: React.FC<{ f: number; manX: number; candle?: number; head?: number; zoom?: number; sword?: number }> = ({ f, manX, candle = 1, head = 0, sword = -1 }) => {
  const swordA = sword < 0 ? 6 : sword < 0.6 ? interpolate(sword, [0, 0.6], [6, -165]) : interpolate(sword, [0.6, 0.75, 1], [-165, -40, -30]);
  return (
    <AbsoluteFill style={{ background: "#0d0604" }}>
      <div style={{ position: "absolute", left: 190, top: 700, width: 700, height: 980, borderRadius: "350px 350px 0 0",
        background: `radial-gradient(ellipse at 62% 78%, rgba(255,170,80,${0.95 * candle}) 0%, rgba(210,95,35,${0.85 * candle}) 35%, rgba(70,24,10,${0.9}) 80%)`, opacity: 0.25 + 0.75 * candle }} />
      <Svg>
        {Array.from({ length: 7 }, (_, i) => <rect key={i} x={i % 2 ? 60 : 900} y={760 + i * 120} width={120} height={8} fill="#1c0d07" />)}
        <rect x={0} y={1680} width={W} height={260} fill={INK} />
        <Worshipper x={690} y={1680} s={1.55} headX={head} />
        <Candle x={845} y={1680} s={1.6} f={f} lit={candle} />
        <Man x={manX} y={1682} s={1.6} pose={{ legs: [3, -3], arms: [sword >= 0 ? swordA : 4, -6], sword: sword >= 0, head: [6, 8], cloakWave: f }} />
      </Svg>
      <Motes f={f} seed="r" n={14} color="rgba(255,190,120,0.5)" rise={0.3} />
    </AbsoluteFill>
  );
};
const Ask: React.FC = () => {
  const f = useCurrentFrame(), n = len("ask");
  return <Cam f={f} n={n} z={[1.0, 1.08]} oy={70}><Room f={f} manX={interpolate(f, [0, 60], [250, 330], { ...clamp, easing: easeOut })} /></Cam>;
};
const No: React.FC = () => {
  const f = useCurrentFrame();
  const shake = f >= 19 && f <= 38 ? Math.sin((f - 19) * 0.95) * 16 : 0; // "no" (local 30)
  return <Cam f={f} n={len("no")} z={[1.35, 1.42]} ox={68} oy={82}><Room f={f + 116} manX={330} head={shake} /></Cam>;
};
const Kill: React.FC = () => {
  const f = useCurrentFrame();
  const sw = ip(f, 0, 26, 0, 1, (t) => t);
  const out = f >= 36 ? ip(f, 36, 40, 1, 0) : 1; // "too": the candle goes out
  const slash = f >= 19 && f <= 23 ? 1 - (f - 19) / 4 : 0;
  return (
    <AbsoluteFill>
      <Cam f={f} n={len("kill")} z={[1.12, 1.18]} ox={40} oy={80}><Room f={f + 160} manX={330} sword={sw} candle={out} /></Cam>
      {slash > 0 && <div style={{ position: "absolute", left: 120, top: 980, width: 900, height: 10, background: "#fff", transform: "rotate(28deg)", opacity: slash, boxShadow: "0 0 30px #fff", filter: "blur(1px)" }} />}
      <AbsoluteFill style={{ background: "#000", opacity: f >= 38 ? ip(f, 38, 42, 0, 0.92) : 0 }} />
    </AbsoluteFill>
  );
};
const Hundred100: React.FC = () => {
  const f = useCurrentFrame();
  const flip = 21; // "one hundred" at 18.66 s
  return (
    <AbsoluteFill>
      <Cam f={f} n={len("hundred")} z={[1.0, 1.05]}>
        <Sky stops={BLOOD} />
        <Disc x={540} y={1170} r={290} color="#d9775a" glow="rgba(200,30,30,0.95)" />
        <Hills y={1440} amp={30} seed={5.1} color="#2a0807" />
        <Svg>
          <path d="M-20,1600 Q540,1560 1100,1610 L1100,2000 L-20,2000 Z" fill={INK} />
          <Man x={540} y={1595} s={1.7} pose={{ legs: [3, -3], arms: [4, -2], head: [10, 26], cloakWave: f }} />
        </Svg>
      </Cam>
      <Counter n={f < flip ? "99" : "100"} red={f >= flip} f={f} pop={flip} />
      <AbsoluteFill style={{ background: "#000", opacity: ip(f, 0, 5, 0.9, 0) }} />
    </AbsoluteFill>
  );
};
const DAWN: [number, string][] = [[0, "#2a2034"], [32, "#6d4352"], [56, "#d2845e"], [68, "#f6c08a"], [71, "#ffe2b0"], [72, "#2a1610"], [100, "#140a07"]];
const RoadScene: React.FC<{ f: number; manX: number; scholarX: number; manPose: any; point?: number; dir?: 1 | -1; bow?: boolean }> = ({ f, manX, scholarX, manPose, point = 0 }) => (
  <>
    <Sky stops={DAWN} />
    <Disc x={560} y={1330} r={170} color="#fff3d6" glow="rgba(255,200,120,0.95)" glowR={3.6} />
    <Hills y={1360} amp={18} seed={2.2} color="#7a4636" />
    <Svg>
      <path d="M-20,1380 L1100,1380 L1100,2000 L-20,2000 Z" fill="#2a1610" />
      <path d="M-20,1450 Q540,1420 1100,1450 L1100,1520 Q540,1490 -20,1520 Z" fill="#5a3426" opacity={0.8} />
      <Palm x={860} y={1388} s={1.5} f={f} />
      <Scholar x={scholarX} y={1470} s={1.45} dir={-1} point={point} />
      <Man x={manX} y={1478} s={1.45} pose={manPose} />
    </Svg>
    <Motes f={f} seed="w" n={18} color="rgba(255,230,190,0.5)" />
  </>
);
const Road: React.FC = () => {
  const f = useCurrentFrame(), n = len("road");
  const x = interpolate(f, [0, 95], [110, 470], clamp);
  return <Cam f={f} n={n} z={[1.0, 1.05]}><RoadScene f={f} manX={x} scholarX={790} manPose={f < 95 ? walkPose(f) : { legs: [3, -3], arms: [4, -4], head: [8, 14], cloakWave: f }} /></Cam>;
};
const Speak: React.FC = () => {
  const f = useCurrentFrame(), n = len("speak");
  const rays = ip(f, 82, 110, 0, 0.9); // "repentance"
  return (
    <AbsoluteFill>
      <Cam f={f} n={n} z={[1.02, 1.1]} oy={62}>
        <Sky stops={DAWN} />
        <Disc x={545} y={1235} r={210 + rays * 30} color="#fff4da" glow="rgba(255,205,130,0.95)" glowR={3.4 + rays} />
        <Rays x={545} y={1235} f={f} color="#ffe2a8" a={rays} />
        <Hills y={1390} amp={18} seed={2.2} color="#7a4636" />
        <Svg>
          <path d="M-20,1480 Q540,1460 1100,1480 L1100,2000 L-20,2000 Z" fill={INK} />
          <Man x={300} y={1478} s={1.6} pose={{ legs: [3, -3], arms: [6, -4], head: [8, 18], cloakWave: f }} />
          <Scholar x={790} y={1480} s={1.6} dir={-1} bob={Math.abs(Math.sin(f / 6)) * 2} />
        </Svg>
        <Motes f={f} seed="s" n={18} color="rgba(255,230,190,0.5)" />
      </Cam>
    </AbsoluteFill>
  );
};
// "Leave this town. Go to a land where people worship Allah." — the scholar points; the camera pans from the old town to the good land
const Point: React.FC = () => {
  const f = useCurrentFrame(), n = len("point");
  const pan = ip(f, 34, 82, 0, -1080);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateX(${pan}px)`, width: W * 2 }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: W * 2, height: H, background: "linear-gradient(90deg, #1b0c10 0%, #3a1a20 30%, #b0704e 62%, #f3c98a 85%, #ffe3ae 100%)" }} />
        <div style={{ position: "absolute", left: 0, top: 0, width: W * 2, height: H, background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 55%)" }} />
        <Disc x={1820} y={1250} r={200} color="#fff4da" glow="rgba(255,210,140,0.95)" glowR={3.4} />
        <svg style={{ position: "absolute", left: 0, top: 0 }} width={W * 2} height={H}>
          <Defs />
          <Town x={30} y={1400} s={1.5} win="#e0442c" seed="bad" n={7} f={f} />
          <Town x={1500} y={1400} s={1.3} win="#ffd27a" seed="good" n={6} f={f} />
          <Palm x={1450} y={1405} s={1.6} f={f} /><Palm x={2020} y={1405} s={1.3} f={f + 20} /><Palm x={1760} y={1410} s={1.1} f={f + 9} />
          <path d={`M-20,1400 L${W * 2 + 20},1400 L${W * 2 + 20},2000 L-20,2000 Z`} fill={INK} />
          <Scholar x={720} y={1640} s={1.7} dir={1} point={ip(f, 2, 12, 0, 1, easeOut)} />
          <Man x={420} y={1648} s={1.7} pose={{ legs: [3, -3], arms: [6, -4], head: [6, 6], cloakWave: f }} />
        </svg>
      </AbsoluteFill>
      <Motes f={f} seed="p" n={16} color="rgba(255,220,170,0.45)" />
    </AbsoluteFill>
  );
};
// footprints appearing in the sand, seen from above
const Steps: React.FC = () => {
  const f = useCurrentFrame();
  const camY = interpolate(f, [0, len("steps")], [0, -260], clamp);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #a5683f 0%, #c98b55 50%, #8a5233 100%)", overflow: "hidden" }}>
      <svg style={{ position: "absolute", left: 0, top: camY }} width={W} height={H + 400}>
        {Array.from({ length: 30 }, (_, i) => <path key={i} d={`M-20,${i * 80 + 20} Q270,${i * 80 - 10} 540,${i * 80 + 22} T1100,${i * 80 + 10}`} stroke="#7a4527" strokeWidth={3} fill="none" opacity={0.35} />)}
        {Array.from({ length: 12 }, (_, i) => {
          const t0 = i * 3.4, a = ip(f, t0, t0 + 3);
          const y = 1900 - i * 135, x = 540 + (i % 2 ? 46 : -46);
          return a > 0 && (
            <g key={i} transform={`translate(${x},${y}) rotate(${i % 2 ? 6 : -6})`} opacity={a}>
              <ellipse cx={0} cy={0} rx={30} ry={52} fill="#5c3218" opacity={0.85} />
              <ellipse cx={0} cy={50} rx={24} ry={26} fill="#5c3218" opacity={0.85} />
              <ellipse cx={4} cy={-6} rx={30} ry={52} fill="none" stroke="#e0a46e" strokeWidth={3} opacity={0.6} />
            </g>
          );
        })}
      </svg>
      <AbsoluteFill style={{ background: "linear-gradient(120deg, rgba(0,0,0,0) 40%, rgba(40,15,5,0.45) 100%)" }} />
    </AbsoluteFill>
  );
};
const Fall: React.FC = () => {
  const f = useCurrentFrame(), n = len("fall");
  const t = ip(f, 4, 18, 0, 1, easeIn); // "died" at local 4
  const kneel = ip(f, 4, 10, 0, 1);
  const rot = interpolate(t, [0, 0.35, 1], [0, 0, 86]);
  const x = interpolate(f, [0, 4], [430, 452], clamp);
  return (
    <AbsoluteFill>
      <Cam f={f} n={n} z={[1.0, 1.06]} oy={72}>
        <Sky stops={[[0, "#241a2a"], [36, "#5a3546"], [58, "#b46a52"], [70, "#e4a874"], [72, "#2a1610"], [100, "#140a07"]]} />
        <Disc x={560} y={1330} r={160} color="#ffe9c8" glow="rgba(255,180,110,0.8)" />
        <Hills y={1360} amp={18} seed={2.2} color="#6a3a2c" />
        <Svg>
          <path d="M-20,1400 L1100,1400 L1100,2000 L-20,2000 Z" fill="#24120d" />
          <path d="M-20,1500 Q540,1470 1100,1500 L1100,1600 Q540,1570 -20,1600 Z" fill="#4a2a1e" opacity={0.85} />
          <Man x={x} y={1560} s={1.5} rot={rot} pose={f < 4 ? walkPose(f + 30) : { legs: [10, -20], arms: [interpolate(t, [0, 1], [10, -168]), -20], kneel: kneel * (1 - t), cloakWave: f / 3 }} />
        </Svg>
        {f >= 16 && f <= 30 && <div style={{ position: "absolute", left: 560, top: 1500, width: 360, height: 90, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(180,120,80,0.55), rgba(0,0,0,0) 70%)", opacity: ip(f, 16, 30, 1, 0), transform: `scale(${ip(f, 16, 30, 0.6, 1.4)})` }} />}
      </Cam>
    </AbsoluteFill>
  );
};
const NIGHT: [number, string][] = [[0, "#05070f"], [40, "#0e1328"], [66, "#26203c"], [72, "#3b2a3e"], [73, "#0c0608"], [100, "#060304"]];
const Lying: React.FC<{ x: number; y: number; s: number; f: number }> = ({ x, y, s, f }) => (
  <Man x={x} y={y} s={s} rot={86} pose={{ legs: [10, -20], arms: [-168, -20], cloakWave: f / 3 }} />
);
const Glow: React.FC<{ x: number; y: number; r: number; core: string; halo: string; a: number }> = ({ x, y, r, core, halo, a }) => (
  <div style={{ position: "absolute", left: x - r * 3, top: y - r * 3, width: r * 6, height: r * 6, opacity: a,
    background: `radial-gradient(circle, ${core} 0%, ${core} 7%, ${halo} 22%, rgba(0,0,0,0) 62%)`, mixBlendMode: "screen" }} />
);
const Angels: React.FC = () => {
  const f = useCurrentFrame(), n = len("angels");
  const d = ip(f, 4, 40, 0, 1, easeOut);
  const mercy = f >= 47 ? 0.75 + 0.25 * Math.sin(f / 3) : 0.7, pun = f >= 71 ? 0.75 + 0.25 * Math.sin(f / 3 + Math.PI) : 0.7;
  return (
    <AbsoluteFill>
      <Cam f={f} n={n} z={[1.0, 1.06]} oy={60}>
        <Sky stops={NIGHT} />
        {Array.from({ length: 50 }, (_, i) => <div key={i} style={{ position: "absolute", left: random(`st${i}`) * W, top: random(`sy${i}`) * 1100, width: 3, height: 3, borderRadius: "50%", background: "#fff", opacity: 0.3 + 0.5 * random(`so${i}`) }} />)}
        <Hills y={1340} amp={20} seed={6.6} color="#151024" />
        <Svg>
          <path d="M-20,1400 L1100,1400 L1100,2000 L-20,2000 Z" fill="#0b0608" />
          <path d="M-20,1500 Q540,1470 1100,1500 L1100,1600 Q540,1570 -20,1600 Z" fill="#1e1418" />
          <Lying x={470} y={1560} s={1.5} f={f} />
        </Svg>
        <Rays x={790} y={interpolate(d, [0, 1], [300, 900])} f={f} color="#fff1c6" a={0.6 * d * mercy} len={1100} />
        <Glow x={790} y={interpolate(d, [0, 1], [300, 900])} r={110} core="#fffaf0" halo="rgba(255,222,150,0.55)" a={d * mercy} />
        <Glow x={290} y={interpolate(d, [0, 1], [300, 900])} r={110} core="#ff6a50" halo="rgba(150,20,20,0.6)" a={d * pun} />
      </Cam>
    </AbsoluteFill>
  );
};
// the distance, measured: dashed lines from where he fell to both towns
const Diagram: React.FC<{ f: number; draw: number }> = ({ f, draw }) => {
  // halfway between the towns is x 547.5; his outstretched hand lies just past it, at 562 — a hand-span closer to the good land
  const y = 1418, hand = 562, L = hand - 250, R = 845 - hand;
  return (
    <>
      <Sky stops={[[0, "#0f0c1c"], [40, "#2c2038"], [64, "#7c4a4a"], [72, "#c98a5e"], [73, "#2a1810"], [100, "#140b07"]]} />
      <Svg>
        <Town x={30} y={1400} s={0.9} win="#e0442c" seed="bad" n={5} f={f} />
        <Town x={850} y={1400} s={0.62} win="#ffd27a" seed="good" n={4} f={f} />
        <Palm x={1010} y={1404} s={0.7} f={f} /><Palm x={820} y={1404} s={0.55} f={f + 7} />
        <path d="M-20,1400 L1100,1400 L1100,2000 L-20,2000 Z" fill="#2a1810" />
        <path d="M-20,1452 L1100,1452 L1100,1512 L-20,1512 Z" fill="#6b4532" />
        <Lying x={hand - 262} y={1486} s={0.62} f={f} />
        <line x1={hand} y1={1470} x2={hand} y2={y} stroke="#fff" strokeWidth={3} opacity={draw > 0 ? 1 : 0} />
        <line x1={hand} y1={y} x2={hand - L * draw} y2={y} stroke="#e5352b" strokeWidth={5} strokeDasharray="16 12" />
        <line x1={hand} y1={y} x2={hand + R * draw} y2={y} stroke="#f3c45a" strokeWidth={5} strokeDasharray="16 12" />
        {draw > 0.98 && <><rect x={hand - L - 3} y={y - 22} width={6} height={44} fill="#e5352b" /><rect x={hand + R - 3} y={y - 22} width={6} height={44} fill="#f3c45a" /></>}
        <circle cx={hand} cy={y} r={9} fill="#fff" />
      </Svg>
    </>
  );
};
const Measure: React.FC = () => {
  const f = useCurrentFrame();
  return <Cam f={f} n={len("measure")} z={[1.55, 1.62]} ox={51} oy={74}><Diagram f={f} draw={ip(f, 8, 44)} /></Cam>;
};
// "closer to the good land… by just a hand-span": zoom to his outstretched hand, past the midpoint
const Span: React.FC = () => {
  const f = useCurrentFrame(), n = len("span");
  const z = interpolate(f, [0, 40], [1, 3.2], { ...clamp, easing: ease });
  const mark = ip(f, 40, 52), br = ip(f, 84, 92); // "hand-span" at local 92
  const gold = ip(f, 92, 117, 0, 1);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <AbsoluteFill style={{ transform: `translateY(${-430 * (z - 1) / 2.2}px) scale(${z})`, transformOrigin: "555px 1450px" }}>
        <Diagram f={f} draw={1} />
        <svg style={{ position: "absolute", left: 0, top: 0 }} width={W} height={H}>
          <line x1={547.5} y1={1380} x2={547.5} y2={1515} stroke="#fff" strokeWidth={2} strokeDasharray="5 4" opacity={mark} />
          {br > 0 && <g opacity={br}><path d="M547.5,1522 L547.5,1534 L562,1534 L562,1522" stroke="#f3c45a" strokeWidth={3} fill="none" /></g>}
        </svg>
      </AbsoluteFill>
      {mark > 0 && <div style={{ position: "absolute", left: 0, right: 0, top: 700, textAlign: "center", fontFamily: "Montserrat", fontWeight: 800, fontSize: 40, color: "#fff", letterSpacing: 3, opacity: mark * (1 - gold) }}>HALFWAY</div>}
      <AbsoluteFill style={{ background: "radial-gradient(circle at 62% 62%, rgba(255,230,170,0.95) 0%, rgba(255,190,110,0.5) 30%, rgba(0,0,0,0) 70%)", opacity: gold, mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};
const Lesson: React.FC = () => {
  const f = useCurrentFrame(), n = len("lesson");
  const g = 0.7 + 0.3 * Math.sin(f / 9);
  return (
    <AbsoluteFill>
      <Cam f={f} n={n} z={[1.08, 1.0]} oy={70}>
        <Sky stops={DAWN} />
        <Disc x={760} y={1330} r={190} color="#fff3d6" glow="rgba(255,205,130,0.95)" glowR={3.8} />
        <Hills y={1360} amp={18} seed={2.2} color="#7a4636" />
        <Svg>
          <path d="M-20,1380 L1100,1380 L1100,2000 L-20,2000 Z" fill="#2a1610" />
          <Town x={-40} y={1385} s={0.8} win="#e0442c" seed="bad" n={4} f={f} />
          {Array.from({ length: 9 }, (_, i) => (
            <ellipse key={i} cx={150 + i * 42} cy={1548 + (i % 2) * 10} rx={11} ry={5} fill="#7a4a34" opacity={ip(f, i * 4, i * 4 + 6)} />
          ))}
          <Lying x={560} y={1560} s={1.1} f={f} />
        </Svg>
        <Rays x={640} y={620} f={f} color="#fff1c6" a={0.55 * g} len={1300} />
        <Glow x={640} y={1440} r={150} core="rgba(255,250,235,0.9)" halo="rgba(255,215,140,0.5)" a={0.75 * g} />
        <Motes f={f} seed="l" n={22} color="rgba(255,236,190,0.6)" rise={1.0} />
      </Cam>
      <Title f={f} y={400} size={66} text={<>HE HADN'T DONE<br /><R>ONE</R> GOOD DEED YET.</>} />
    </AbsoluteFill>
  );
};
const You: React.FC = () => {
  const f = useCurrentFrame(), n = len("you");
  return (
    <Cam f={f} n={n} z={[1.0, 1.12]} oy={68}>
      <Sky stops={DAWN} />
      <Disc x={540} y={1300} r={300} color="#fff6e2" glow="rgba(255,210,140,0.95)" glowR={3.2} />
      <Rays x={540} y={1300} f={f} color="#ffe6b8" a={0.5} />
      <Svg>
        <path d="M-20,1420 L1100,1420 L1100,2000 L-20,2000 Z" fill={INK} />
        <path d="M470,1420 L610,1420 L900,1940 L180,1940 Z" fill="#5a3426" />
        <Man x={540} y={1800} s={0.95} cloak={false} pose={{ legs: [3, -3], arms: [4, -4], cloakWave: f }} />
      </Svg>
    </Cam>
  );
};
const End: React.FC = () => {
  const f = useCurrentFrame(), n = len("end");
  // the opening scene again, timed so the last frame matches frame 0 — the loop
  return (
    <AbsoluteFill>
      <Desert f={f - n} n={len("hook")} />
      <Title f={f} size={88} text={<>IT'S NEVER<br /><R>TOO LATE.</R></>} />
    </AbsoluteFill>
  );
};

// ---------------- captions (one to three words, key words in red or gold) ----------------
type Wd = { w: string; t0: number; t1: number };
const RED = new Set(["killed", "100", "99", "people", "sins", "guilt", "no", "too", "died", "punishment", "late"]);
const GOLD = new Set(["allah", "forgave", "repent", "repentance", "mercy", "closer", "good", "hand-span", "back", "scholar"]);
const groups = (() => {
  const ws: Wd[] = [];
  const src = WORDS as Wd[];
  for (let i = 0; i < src.length; i++) {
    const w = src[i];
    if (w.w.toLowerCase() === "one" && src[i + 1] && src[i + 1].w.toLowerCase().startsWith("hundred")) {
      ws.push({ w: "100" + src[i + 1].w.replace(/^hundred/i, ""), t0: w.t0, t1: src[i + 1].t1 }); i++; continue;
    }
    ws.push({ ...w, w: w.w.replace(/^ninety-nine/i, "99") });
  }
  const out: { t0: number; t1: number; words: string[] }[] = [];
  let cur: string[] = [], t0 = 0;
  ws.forEach((w, i) => {
    if (!cur.length) t0 = w.t0;
    cur.push(w.w.replace(/["“”]/g, ""));
    const chars = cur.join(" ").length, end = /[.,?!…]$/.test(w.w.replace(/["”]/g, "")), next = ws[i + 1];
    if (end || chars >= 11 || cur.length >= 3 || !next || next.t0 - w.t1 > 0.3) { out.push({ t0, t1: next ? Math.min(next.t0, w.t1 + 0.5) : w.t1 + 0.6, words: cur }); cur = []; }
  });
  return out;
})();
const word = (w: string, i: number) => {
  const k = w.toLowerCase().replace(/[^a-z0-9-]/g, "");
  const color = RED.has(k) ? "#e5352b" : GOLD.has(k) ? "#f3c45a" : "#fff";
  return <span key={i} style={{ color }}>{w.toUpperCase()}{" "}</span>;
};
const Captions: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const g = groups.find((g) => t >= g.t0 - 0.03 && t < g.t1);
  if (!g) return null;
  const k = (t - g.t0 + 0.03) * FPS;
  const ol = "#000";
  return (
    <div style={{ position: "absolute", left: 100, right: 100, top: 1290, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 58, letterSpacing: 0.5, lineHeight: 1.1,
      transform: `scale(${1.12 - 0.12 * Math.min(1, k / 3)})`,
      textShadow: `3px 3px 0 ${ol}, -3px 3px 0 ${ol}, 3px -3px 0 ${ol}, -3px -3px 0 ${ol}, 0 3px 0 ${ol}, 0 -3px 0 ${ol}, 3px 0 0 ${ol}, -3px 0 0 ${ol}, 0 6px 14px rgba(0,0,0,0.6)` }}>
      {g.words.map(word)}
    </div>
  );
};

export const Hundred: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <S k="hook"><Hook /></S>
    <S k="book"><Book /></S>
    <S k="ninety"><Ninety /></S>
    <S k="ask"><Ask /></S>
    <S k="no"><No /></S>
    <S k="kill"><Kill /></S>
    <S k="hundred"><Hundred100 /></S>
    <S k="road"><Road /></S>
    <S k="speak"><Speak /></S>
    <S k="point"><Point /></S>
    <S k="steps"><Steps /></S>
    <S k="fall"><Fall /></S>
    <S k="angels"><Angels /></S>
    <S k="measure"><Measure /></S>
    <S k="span"><Span /></S>
    <S k="lesson"><Lesson /></S>
    <S k="you"><You /></S>
    <S k="end"><End /></S>
    <Vignette v={0.5} />
    <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: "overlay" }}>
      <GrainLayer />
    </AbsoluteFill>
    <Captions />
    <Audio src={staticFile("voice.wav")} />
    <Audio src={staticFile("sfx.wav")} />
  </AbsoluteFill>
);
const GrainLayer: React.FC = () => {
  const f = useCurrentFrame();
  return <Img src={staticFile("grain.png")} style={{ position: "absolute", left: -((f * 37) % 200), top: -((f * 53) % 200), width: W + 400, height: H + 400, imageRendering: "pixelated" }} />;
};
void easeIn; void CLOAK; void f2;
