import { EMBER, EMBER_FLAME, noise, samplePose, windowed } from "@/utils/companionPose";

import { bodyTransform, r2 } from "./ActionParts";
import { ShadeGradient } from "./Defs";
import { Face } from "./Face";
import { Arms, Legs } from "./Limbs";
import type { ArtProps } from "./types";

const SKIN_FILL = "url(#charmander-skin)";
const LINE = "#c4772c";
const BELLY = "#ffe3a6";
const MOUTH_X = 56;
const MOUTH_Y = 54;
/** How long one puff of flame lives, as a fraction of the whole action, and how often a new one leaves the mouth. */
const PUFF_LIFE = 0.2;
const PUFF_EVERY = 0.011;

/**
 * The flame stream: puffs leave the mouth, travel right, swell, rise a little and cool from white-yellow to red as
 * they fade. Older puffs are drawn first so the hot new ones sit on top.
 */
function Flame({ p }: { p: number }) {
  const puffs = [];
  for (let birth = EMBER_FLAME.from; birth < Math.min(p, EMBER_FLAME.to - 0.08); birth += PUFF_EVERY) {
    const age = (p - birth) / PUFF_LIFE;
    if (age < 0 || age >= 1) continue;
    const seed = Math.round(birth * 1000);
    const x = MOUTH_X + 4 + age * 74;
    const y = MOUTH_Y + (noise(seed) - 0.5) * 8 * age - age * 7;
    const r = 3 + age * 10;
    const fill = age < 0.3 ? "#ffe48a" : age < 0.6 ? "#ffa13d" : "#f25c2d";
    puffs.push({ x, y, r, fill, opacity: (1 - age) ** 0.8, age });
  }
  if (puffs.length === 0) return null;
  puffs.sort((a, b) => b.age - a.age);
  return (
    <g>
      {puffs.map((puff, i) => (
        <circle key={i} cx={r2(puff.x)} cy={r2(puff.y)} r={r2(puff.r)} fill={puff.fill} opacity={r2(puff.opacity)} />
      ))}
      {/* The hot core right at the mouth. */}
      <ellipse cx={MOUTH_X + 6} cy={MOUTH_Y} rx="7" ry="3.6" fill="#fff6c9" opacity=".95" />
    </g>
  );
}

/** Charmander fan art: orange body, cream belly, blunt snout, teal eyes and a flame-tipped tail. Signature: Ember. */
export function Charmander(props: ArtProps) {
  const p = props.progress;
  const pose = samplePose(EMBER, p ?? 0);
  const breathing = p === null ? 0 : windowed(p, EMBER_FLAME.from, EMBER_FLAME.to, 0.05);
  // The tail flame swells as it breathes in and stays bright while it breathes out.
  const tailFlame = p === null ? 1 : 1 + 0.45 * Math.max(windowed(p, 0.1, 0.4, 0.15), breathing);

  return (
    <>
      <defs>
        <ShadeGradient id="charmander-skin" light="#ffb868" mid="#f79b4a" dark="#e0802f" />
        <radialGradient id="charmander-flame" cx="50%" cy="75%" r="70%">
          <stop offset="0" stopColor="#ffe48a" />
          <stop offset="0.5" stopColor="#ffb13d" />
          <stop offset="1" stopColor="#f2652d" />
        </radialGradient>
      </defs>
      <g transform={p === null ? undefined : bodyTransform(pose)}>
        <path className="wt-companion-tail" d="M68 79 Q89 83 84 62" fill="none" stroke={LINE} strokeWidth="10.5" strokeLinecap="round" />
        <path className="wt-companion-tail" d="M68 79 Q89 83 84 62" fill="none" stroke="#f79b4a" strokeWidth="8.5" strokeLinecap="round" />
        <g transform={tailFlame === 1 ? undefined : `translate(84 64) scale(${r2(tailFlame)}) translate(-84 -64)`}>
          <path className="wt-companion-flame" d="M84 66 C68 60 83 44 80 39 C96 51 95 62 84 66Z" fill="url(#charmander-flame)" />
          <path className="wt-companion-flame" d="M84 63 Q78 56 85 49 Q91 58 84 63Z" fill="#fff0b0" />
        </g>
        <Legs trouser="#f79b4a" shoe="#f79b4a" line={LINE} bare />
        <path d="M25 66 Q24 48 48 47 Q72 48 71 66 L68 83 Q48 90 28 83Z" fill={SKIN_FILL} stroke={LINE} strokeWidth="1" />
        <ellipse cx="48" cy="73" rx="13" ry="12" fill={BELLY} />
        <path d="M38 67 Q48 70 58 67 M37 73 Q48 76.5 59 73 M39 79 Q48 82 57 79" fill="none" stroke="#f2c97a" strokeWidth="1.2" strokeLinecap="round" />
        <Arms sleeve="#f79b4a" hand="#ffb868" handLine={LINE} />
        <ellipse cx="48" cy="41" rx="25" ry="24" fill={SKIN_FILL} stroke={LINE} strokeWidth="1" />
        <ellipse cx="48" cy="53" rx="15" ry="9.5" fill="#ffb868" opacity=".75" />
        <circle cx="43" cy="49.5" r="1" fill="#a85a22" />
        <circle cx="53" cy="49.5" r="1" fill="#a85a22" />
        <Face {...props} style={{ mouth: "#7a3f2a", brow: null, iris: "#2a8fa6" }} />
        {p !== null && breathing > 0 ? (
          <g opacity={r2(breathing)}>
            <Flame p={p} />
          </g>
        ) : null}
      </g>
    </>
  );
}
