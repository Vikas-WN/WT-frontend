"use client";

import { EyeOff, Moon, Pin, PinOff, Sparkles, Sun, X } from "lucide-react";
import type { RefObject } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover, PopoverClose, PopoverContent, PopoverPortal, PopoverPositioner, PopoverTitle,
} from "@/components/ui/popover";
import { PET_COPY } from "@/constants/petCopy";
import { CompanionChoices } from "./CompanionPicker";

type CompanionMenuProps = {
  anchor: RefObject<HTMLDivElement | null>;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  action: string;
  asleep: boolean;
  pinned: boolean;
  onPlay: () => void;
  onSleep: () => void;
  onPin: () => void;
  onHide: () => void;
};

export function CompanionMenu({
  anchor, open, onOpenChange, action, asleep, pinned, onPlay, onSleep, onPin, onHide,
}: CompanionMenuProps) {
  const SleepIcon = asleep ? Sun : Moon;
  const PinIcon = pinned ? PinOff : Pin;
  const close = () => onOpenChange(false);
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverPortal>
        <PopoverPositioner anchor={anchor} side="top" align="end" sideOffset={8} collisionPadding={10}>
          <PopoverContent
            finalFocus={anchor}
            className="wt-companion-menu max-h-[min(var(--available-height),calc(100dvh-1.5rem))] w-[min(19rem,calc(100vw-1.5rem))] overflow-y-auto overscroll-contain rounded-2xl border-wt-border-md bg-wt-surface-1 p-3 text-wt-text shadow-[var(--wt-shadow-lg)]"
          >
            <div className="mb-2 flex items-center justify-between pl-1">
              <PopoverTitle className="font-semibold">{PET_COPY.menuTitle}</PopoverTitle>
              <PopoverClose aria-label={PET_COPY.close} className="grid size-8 place-items-center rounded-lg text-wt-text-muted hover:bg-wt-surface-3 pointer-coarse:size-11">
                <X className="size-4" aria-hidden />
              </PopoverClose>
            </div>
            <CompanionChoices compact onChoose={close} />
            <Button className="mt-3 w-full pointer-coarse:h-11" onClick={onPlay}>
              <Sparkles aria-hidden /> {action}
            </Button>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Button variant="outline" className="px-1 pointer-coarse:h-11" onClick={onSleep}>
                <SleepIcon aria-hidden /> {asleep ? PET_COPY.menuWake : PET_COPY.menuNap}
              </Button>
              <Button variant="outline" className="px-1 pointer-coarse:h-11" onClick={onPin}>
                <PinIcon aria-hidden /> {pinned ? PET_COPY.unpin : PET_COPY.pin}
              </Button>
            </div>
            <Button variant="ghost" title={PET_COPY.menuHideHint} className="mt-2 w-full text-xs pointer-coarse:h-11" onClick={onHide}>
              <EyeOff aria-hidden /> {PET_COPY.menuHide}
            </Button>
          </PopoverContent>
        </PopoverPositioner>
      </PopoverPortal>
    </Popover>
  );
}
