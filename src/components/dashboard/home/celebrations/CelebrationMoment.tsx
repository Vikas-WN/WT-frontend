"use client";

import { useEffect, useRef, useState } from "react";

import { isMine, type Celebration } from "@/utils/home/celebrations";
import { MilestoneCelebration } from "@/components/dashboard/home/MilestoneCelebration";
import { useAuth } from "@/context/AuthContext";
import { fireConfetti } from "@/lib/confetti";
import { isMilestoneYear } from "@/utils/milestones";

/** Your own birthday or work anniversary: confetti once that day, or the bigger moment for a milestone year. */
export function CelebrationMoment({ entries }: { entries: readonly Celebration[] }) {
  const { user } = useAuth();
  const firedRef = useRef(false);
  // UI state: the milestone dialog is shown once, then dismissed.
  const [milestoneOpen, setMilestoneOpen] = useState(false);
  const mine = entries.find((entry) => entry.days_until === 0 && isMine(entry, user?.email));

  // Side effect: celebrate once per occasion in this browser.
  useEffect(() => {
    if (!mine || firedRef.current) return;
    const storageKey = `wt-celebration-${mine.kind}-${mine.user_id}-${mine.occurrence_year}`;
    try {
      if (localStorage.getItem(storageKey)) return;
      localStorage.setItem(storageKey, "1");
    } catch {
      // Blocked storage: celebrate anyway, just without the once-only guard.
    }
    firedRef.current = true;
    if (mine.kind === "anniversary" && mine.years != null && isMilestoneYear(mine.years)) {
      setMilestoneOpen(true);
      return;
    }
    fireConfetti({ originYRatio: 0.18, particleCount: 220 });
  }, [mine]);

  if (!milestoneOpen || !mine || mine.years == null) return null;
  return <MilestoneCelebration name={mine.name} years={mine.years} onClose={() => setMilestoneOpen(false)} />;
}
