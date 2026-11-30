"use client";

import type { ComponentType } from "react";

import { Knot, type KnotMood, type KnotCostume, type KnotAction } from "./Knot";
import { Charmander } from "./companion/Charmander";
import { Dhoni } from "./companion/Dhoni";
import { Goku } from "./companion/Goku";
import { GroundShadow } from "./companion/Limbs";
import { Pikachu } from "./companion/Pikachu";
import type { ArtProps } from "./companion/types";
import { useActionProgress } from "./companion/useActionProgress";
import { Virat } from "./companion/Virat";
import type { CompanionId } from "@/constants/companions";

const ART: Record<Exclude<CompanionId, "knot">, ComponentType<ArtProps>> = {
  virat: Virat,
  dhoni: Dhoni,
  goku: Goku,
  pikachu: Pikachu,
  charmander: Charmander,
};

const HAPPY_MOODS: readonly KnotMood[] = ["party", "love", "laugh"];
const SURPRISED_MOODS: readonly KnotMood[] = ["held", "oops", "loading", "lost"];

type CompanionProps = {
  character: CompanionId;
  mood?: KnotMood;
  size?: number;
  animate?: boolean;
  costume?: KnotCostume;
  action?: KnotAction;
  /** Pin the signature action to this progress (0..1) instead of playing it: for visual checks and tests. */
  actionProgress?: number;
};

/** Small vector fan-art companions share the same physics, pointer tracking and moods. */
export function Companion({ character, mood = "hello", size = 72, animate = true, costume, action, actionProgress }: CompanionProps) {
  if (character === "knot") return <Knot mood={mood} size={size} animate={animate} costume={costume} action={action} />;
  return <FanArtCompanion character={character} mood={mood} size={size} animate={animate} actionProgress={actionProgress} />;
}

function FanArtCompanion({
  character,
  mood,
  size,
  animate,
  actionProgress,
}: {
  character: Exclude<CompanionId, "knot">;
  mood: KnotMood;
  size: number;
  animate: boolean;
  actionProgress?: number;
}) {
  // The signature action ("party") is choreographed frame by frame; everything else stays on CSS.
  const playing = useActionProgress(actionProgress === undefined && animate && mood === "party");
  const progress = actionProgress ?? playing;
  const Art = ART[character];
  const art: ArtProps = {
    mood,
    happy: HAPPY_MOODS.includes(mood),
    asleep: mood === "sleep",
    surprised: SURPRISED_MOODS.includes(mood),
    progress,
  };
  const classes = ["wt-companion", animate ? "wt-companion-animated" : "", `wt-companion-${mood}`, progress !== null ? "wt-companion-acting" : ""];
  return (
    // overflow visible: a struck ball, a beam or a flame may travel past the character's own box.
    <svg viewBox="0 0 96 96" width={size} height={size} overflow="visible" aria-hidden data-character={character} className={classes.filter(Boolean).join(" ")}>
      <GroundShadow />
      <g className="wt-companion-body">
        <Art {...art} />
        {art.asleep ? <text x="71" y="22" fill="var(--wt-text-muted)" fontSize="13" fontWeight="700">zZ</text> : null}
        {mood === "dizzy" ? <text x="69" y="20" fill="#e7b63c" fontSize="18">✦</text> : null}
      </g>
    </svg>
  );
}
