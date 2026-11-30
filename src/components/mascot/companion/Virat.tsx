import { ShadeGradient } from "./Defs";
import { Face } from "./Face";
import { Cricketer } from "./Cricketer";
import { HumanHead } from "./Human";
import type { ArtProps } from "./types";

const JERSEY = "url(#virat-jersey)";
const JERSEY_MID = "#2f6fd0";

/** Virat Kohli fan art: full beard, India blue kit with orange trim, number 18. Signature: the cover drive. */
export function Virat(props: ArtProps) {
  return (
    <>
      <defs>
        <ShadeGradient id="virat-jersey" light="#5b97ee" mid={JERSEY_MID} dark="#1f4ea0" />
      </defs>
      <Cricketer
        progress={props.progress}
        shot="drive"
        sleeve={JERSEY_MID}
        legs={{ trouser: "#223566", shoe: "#f4f6fb", line: "#16254d" }}
        torso={
          <>
            <path d="M25 66 Q24 48 48 47 Q72 48 71 66 L68 83 Q48 90 28 83Z" fill={JERSEY} stroke="#1f4ea0" strokeWidth="1" />
            <path d="M38 48.5 L48 59 L58 48.5" fill="none" stroke="#ff9f2e" strokeWidth="2.4" strokeLinejoin="round" />
            <text x="48" y="71" textAnchor="middle" fontSize="7" fontWeight="800" fill="white" letterSpacing=".6">INDIA</text>
            <text x="48" y="80.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="#dbe9ff">18</text>
          </>
        }
        head={
          <HumanHead id="virat">
            {/* Short faded sides, volume swept up and back on top. */}
            <path d="M26.5 37 Q24.5 24 30 16 Q37 7.5 49 8 Q62 7.5 68.5 16 Q72.5 23 70.5 37 Q69 30 66 26.5 Q60 21.5 50 22.5 Q40 21 33 25.5 Q28.5 29 26.5 37Z" fill="#20262f" />
            <path d="M33 16 Q42 9.5 55 11 Q63 12.5 66 17 Q58 13.5 49 14.5 Q40 15 33 16Z" fill="#3a4452" />
            <path d="M27.5 36 Q27 30 29.5 26 M69.5 36 Q70 30 67.5 26" fill="none" stroke="#5a6472" strokeWidth="1.6" strokeLinecap="round" opacity=".6" />
            {/* Full but neat beard along the jaw, open around the mouth, with a moustache above it. */}
            <path d="M27.5 41 Q27 55 34 61.5 Q40.5 67.5 48 67.5 Q55.5 67.5 62 61.5 Q69 55 68.5 41 L66 45 Q64.5 52 59.5 55.5 Q56 59.5 48 60 Q40 59.5 36.5 55.5 Q31.5 52 30 45Z" fill="#2a2d35" />
            <path d="M33 53 Q36 58.5 41 61 M63 53 Q60 58.5 55 61 M44 63.5 Q48 65 52 63.5" fill="none" stroke="#4a4f5c" strokeWidth="1.1" strokeLinecap="round" opacity=".7" />
            <path d="M38.5 50.8 Q43 47.8 48 49.6 Q53 47.8 57.5 50.8 Q53 51.8 48 50.9 Q43 51.8 38.5 50.8Z" fill="#2a2d35" />
            <Face {...props} style={{ mouth: "#c9776a", brow: "#20262f", determined: true }} />
          </HumanHead>
        }
      />
    </>
  );
}
