import { KAMEHAMEHA, KI_BEAM, KI_CHARGE, noise, samplePose, windowed } from "@/utils/companionPose";

import { bodyTransform, r2, SHOULDER_LEFT, SHOULDER_RIGHT, StretchArm, type Point } from "./ActionParts";
import { ShadeGradient } from "./Defs";
import { Face } from "./Face";
import { HumanHead } from "./Human";
import { Arms, Legs } from "./Limbs";
import { SKIN, type ArtProps } from "./types";

const GI = "url(#goku-gi)";
const BLUE = "#2852a0";
const HAIR = "#252d3d";
const BEAM_LENGTH = 130;

/** The ki ball between the cupped hands: grows while charging, with a crackle of sparks around it. */
function KiOrb({ at, size, p }: { at: Point; size: number; p: number }) {
  if (size <= 0) return null;
  const r = 2 + 7 * size + Math.sin(p * 90) * 0.7 * size;
  const sparks = [0, 1, 2, 3, 4, 5].map((i) => {
    const a = ((i * 60 + p * 900) * Math.PI) / 180;
    const inner = r + 1.5;
    const outer = r + 3 + noise(i + Math.floor(p * 40)) * 4;
    return `M${r2(at[0] + Math.cos(a) * inner)} ${r2(at[1] + Math.sin(a) * inner)} L${r2(at[0] + Math.cos(a) * outer)} ${r2(at[1] + Math.sin(a) * outer)}`;
  });
  return (
    <g>
      <circle cx={r2(at[0])} cy={r2(at[1])} r={r2(r * 2.1)} fill="url(#goku-ki)" opacity={r2(0.55 * size)} />
      <circle cx={r2(at[0])} cy={r2(at[1])} r={r2(r)} fill="url(#goku-ki)" />
      <path d={sparks.join(" ")} stroke="#e9fdff" strokeWidth="1.1" strokeLinecap="round" opacity={r2(size)} />
    </g>
  );
}

/** The beam: a soft outer glow, the blue body and a white-hot core, flaring at the hands and at its head. */
function KiBeam({ from, reach, strength, p }: { from: Point; reach: number; strength: number; p: number }) {
  if (strength <= 0 || reach <= 0) return null;
  const wobble = 1 + Math.sin(p * 260) * 0.08;
  const h = 12 * wobble * (0.6 + 0.4 * strength);
  const [x, y] = from;
  return (
    <g opacity={r2(strength)}>
      <rect x={r2(x)} y={r2(y - h * 0.95)} width={r2(reach)} height={r2(h * 1.9)} rx={r2(h * 0.95)} fill="#7fe3ff" opacity=".35" />
      <rect x={r2(x)} y={r2(y - h / 2)} width={r2(reach)} height={r2(h)} rx={r2(h / 2)} fill="url(#goku-beam)" />
      <rect x={r2(x)} y={r2(y - h / 5)} width={r2(reach)} height={r2(h / 2.5)} rx={r2(h / 5)} fill="#ffffff" />
      <circle cx={r2(x)} cy={r2(y)} r={r2(h * 0.95)} fill="url(#goku-ki)" />
      <circle cx={r2(x + reach)} cy={r2(y)} r={r2(h * 0.8)} fill="url(#goku-ki)" />
    </g>
  );
}

/** Goku fan art: spiky black hair, orange gi with blue undershirt, belt and wristbands. Signature: the Kamehameha. */
export function Goku(props: ArtProps) {
  const p = props.progress;
  const pose = samplePose(KAMEHAMEHA, p ?? 0);
  const left: Point = [pose.lx, pose.ly];
  const right: Point = [pose.rx, pose.ry];
  const hands: Point = [(left[0] + right[0]) / 2 + 2, (left[1] + right[1]) / 2];
  const charge = p === null ? 0 : windowed(p, KI_CHARGE.from, KI_CHARGE.to, 0.06);
  const growth = p === null ? 0 : Math.min(1, Math.max(0, (p - KI_CHARGE.from) / (KI_CHARGE.to - KI_CHARGE.from - 0.08)));
  const beam = p === null ? 0 : windowed(p, KI_BEAM.from, KI_BEAM.to, 0.04);
  const reach = p === null ? 0 : BEAM_LENGTH * Math.min(1, Math.max(0, (p - KI_BEAM.from) / 0.07));

  return (
    <>
      <defs>
        <ShadeGradient id="goku-gi" light="#ff9c4a" mid="#f47b20" dark="#d4600f" />
        <radialGradient id="goku-ki">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.4" stopColor="#c9f7ff" />
          <stop offset="0.75" stopColor="#5fd3ff" stopOpacity=".8" />
          <stop offset="1" stopColor="#5fd3ff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="goku-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5fd3ff" />
          <stop offset="0.5" stopColor="#c9f7ff" />
          <stop offset="1" stopColor="#5fd3ff" />
        </linearGradient>
      </defs>
      {/* Charging: a pale blue aura; otherwise the golden happy aura. */}
      {p !== null && charge > 0 ? (
        <ellipse cx="48" cy="52" rx={r2(36 + Math.sin(p * 120) * 1.5)} ry={r2(44 + Math.sin(p * 120) * 1.5)} fill="url(#goku-ki)" opacity={r2(0.45 * charge)} />
      ) : props.happy && p === null ? (
        <path className="wt-companion-aura" d="M18 80 Q5 48 22 20 L28 30 L39 6 L47 21 L61 7 L65 30 L79 19 Q91 57 78 81Z" fill="#ffda6b" opacity=".6" />
      ) : null}
      <g transform={p === null ? undefined : bodyTransform(pose)}>
        <Legs trouser="#f47b20" shoe={BLUE} line="#c25a0d" />
        <path d="M25 66 Q24 48 48 47 Q72 48 71 66 L68 83 Q48 90 28 83Z" fill={GI} stroke="#c25a0d" strokeWidth="1" />
        <path d="M37 48.5 L48 64 L59 48.5 L57 70 H39Z" fill={BLUE} />
        <path d="M28 77 Q48 83 69 77 L69 82 Q48 88 28 82Z" fill={BLUE} />
        {p === null ? (
          <>
            <Arms sleeve={SKIN.base} hand={SKIN.light} handLine={SKIN.line} width={8} />
            <path d="M21 67 L24 71.5" stroke={BLUE} strokeWidth="4.2" strokeLinecap="round" />
            <path d="M75 67 L72 71.5" stroke={BLUE} strokeWidth="4.2" strokeLinecap="round" />
          </>
        ) : null}
        <HumanHead id="goku">
          <path d="M25 36 L15 26 L27 25 L19 12 L35 19 L35 4 L48 16.5 L58 3 L62 18.5 L78 11 L71 26.5 L82 29 L69 37 L61 25 L49 29 L41 23 L33 37Z" fill={HAIR} />
          <path d="M37 10 L41 18 M57 10 L56 18 M21 17 L27 22" fill="none" stroke="#4a566c" strokeWidth="1.6" strokeLinecap="round" opacity=".8" />
          <Face {...props} style={{ mouth: "#7a4538", brow: HAIR, determined: true }} />
        </HumanHead>
        {p !== null ? (
          <>
            <StretchArm from={SHOULDER_LEFT} to={left} sleeve={SKIN.base} cuff={BLUE} bend={left[0] > SHOULDER_LEFT[0] ? 7 : -4} />
            <StretchArm from={SHOULDER_RIGHT} to={right} sleeve={SKIN.base} cuff={BLUE} bend={right[0] < SHOULDER_RIGHT[0] ? -9 : 4} />
            <KiOrb at={hands} size={growth * charge} p={p} />
            <KiBeam from={[hands[0] + 2, hands[1]]} reach={reach} strength={beam} p={p} />
          </>
        ) : null}
      </g>
    </>
  );
}
