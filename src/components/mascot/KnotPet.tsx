"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

import { Companion } from "@/components/mascot/Companion";
import { CompanionMenu } from "@/components/mascot/CompanionMenu";
import { companionById } from "@/constants/companions";
import { PET_COPY, PET_NAME } from "@/constants/petCopy";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { useAuth } from "@/context/AuthContext";
import { useActiveSeason } from "@/hooks/seasonal/useActiveSeason";
import type { SeasonalThemeId } from "@/types/seasonal";
import { useKnotPet } from "@/hooks/pet/useKnotPet";
import { usePetCharacter, usePetEnabled } from "@/lib/petPreference";

const SIZE_DESKTOP = 68;
const SIZE_PHONE = 58;
/** Room under every page while the companion is on, so that the last row and the page buttons can be scrolled clear of it. */
const CLEARANCE_CSS = "#main-content{padding-bottom:6rem}";
function subscribeViewport(update: () => void) {
  window.addEventListener("resize", update);
  return () => window.removeEventListener("resize", update);
}
function readPetSize() { return window.innerWidth < 640 ? SIZE_PHONE : SIZE_DESKTOP; }
function serverPetSize() { return 0; }

function Pet({ size, firstName, season, onHide }: { size: number; firstName: string | null; season: SeasonalThemeId | null; onHide: () => void }) {
  // The refs are taken out of the hook's result first so the rest (plain state and handlers) can be read freely during render.
  const [character] = usePetCharacter();
  const definition = companionById(character);
  const { rootRef, innerRef, ...pet } = useKnotPet({ size, firstName, season, character });

  return (
    <>
      <style>{CLEARANCE_CSS}</style>
      <div
        ref={rootRef}
        className="wt-pet fixed left-0 top-0 z-[25] touch-none select-none"
        style={{ width: size, height: size, cursor: "grab" }}
        role="button"
        tabIndex={0}
        aria-label={PET_COPY.controlsLabel(definition.name)}
        aria-haspopup="dialog"
        aria-expanded={pet.menuOpen}
        aria-keyshortcuts="Shift+F10"
        {...pet.handlers}
      >
        {pet.hearts.map((id, i) => (
          <span
            key={id}
            aria-hidden
            className="wt-pet-heart pointer-events-none absolute text-base"
            style={{ left: size * (0.2 + ((i * 37) % 60) / 100), top: size * 0.1 }}
          >
            ❤
          </span>
        ))}

        <div ref={innerRef} className="wt-pet-inner h-full w-full" style={{ transformOrigin: "50% 100%" }}>
          <Companion character={character} mood={pet.mood} size={size} animate={pet.mood !== "held"} costume={pet.costume} action={pet.action} />
        </div>
      </div>
      <CompanionMenu
        anchor={rootRef}
        open={pet.menuOpen}
        onOpenChange={pet.setMenuOpen}
        action={definition.action}
        asleep={pet.asleep}
        pinned={pet.pinned}
        onPlay={pet.play}
        onSleep={pet.toggleSleep}
        onPin={pet.togglePin}
        onHide={onHide}
      />
      {pet.diya ? (
        <div
          aria-hidden
          className="wt-pet-diya pointer-events-none fixed z-[24]"
          style={{ left: pet.diya.x, bottom: 12 }}
        >
          <svg width="44" height="36" viewBox="0 0 84 64">
            <ellipse className="wt-deco-glow" cx="42" cy="28" rx="34" ry="24" fill="#fbbf24" opacity=".35" />
            <path className="wt-deco-flame" d="M42 4 C 33 18 32 27 42 33 C 52 27 51 18 42 4 Z" fill="#f97316" />
            <path className="wt-deco-flame" d="M42 14 C 38 21 38 27 42 30 C 46 27 46 21 42 14 Z" fill="#fde68a" />
            <path d="M8 36 C 10 54 26 60 42 60 C 58 60 74 54 76 36 C 62 42 22 42 8 36 Z" fill="#c2410c" />
            <path d="M8 36 C 22 42 62 42 76 36 C 70 31 14 31 8 36 Z" fill="#ea580c" />
          </svg>
        </div>
      ) : null}

    </>
  );
}

/** Knot, the desk pet: wanders along the bottom of the window, follows your cursor with its eyes, can be dragged, thrown, poked,
 *  petted and double-clicked, naps when you are away and cheers when you approve something. Hide it from its right-click menu. */
export function KnotPet() {
  const { user } = useAuth();
  const [enabled, setEnabled] = usePetEnabled();
  const season = useActiveSeason();
  const pathname = usePathname();
  const size = useSyncExternalStore(subscribeViewport, readPetSize, serverPetSize);
  // Chat has its buttons along the bottom, exactly where the companion walks.
  if (!size || !enabled || pathname?.startsWith(DASHBOARD_ROUTES.chat)) return null;
  const firstName = (user?.name ?? "").trim().split(/\s+/)[0] || null;
  return <Pet key={size} size={size} firstName={firstName} season={season} onHide={() => setEnabled(false)} />;
}

export { Pet as KnotPetView, PET_NAME };
