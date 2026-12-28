"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";

import { COMPANION_MOTION, companionGait } from "@/utils/companionMotion";
import { companionById, type CompanionId } from "@/constants/companions";
import type { KnotAction, KnotCostume, KnotMood } from "@/components/mascot/Knot";
import type { SeasonalThemeId } from "@/types/seasonal";
import { burstSparks, launchRocket, throwPowder } from "@/lib/fireworks";
import { PET_COPY, PET_LINES } from "@/constants/petCopy";
import { fireConfetti } from "@/lib/confetti";
import { PET_EVENT, type PetEventKind } from "@/lib/petEvents";
import { usePetPin } from "@/lib/petPreference";
import { motionAllowed } from "@/lib/motionAllowed";
import {
  BODY_SPRING,
  TILT_SPRING,
  TURN_SPRING,
  bodyTransform,
  breathe,
  ease,
  landingKick,
  leanForSpeed,
  stepSpring,
  stretchForSpeed,
  type Spring,
} from "@/utils/petMotion";
import {
  clampX,
  floorY,
  freeSpans,
  lookOffset,
  nearestFree,
  pickWanderTarget,
  pinFraction,
  pinnedX,
  stepFalling,
  stepWalk,
  throwVelocity,
  worldWithin,
  type FloorSpan,
  type PetBody,
  type PetWorld,
  type PointerSample,
} from "@/utils/petPhysics";

type Mode = "idle" | "walk" | "fall" | "drag" | "sleep";
export type BubbleAlign = "left" | "center" | "right";

const WANDER_MIN_MS = 5_000;
const WANDER_MAX_MS = 12_000;
const SLEEP_AFTER_MS = 90_000;
const BUBBLE_MS = 2_600;
const DRAG_THRESHOLD = 6;
const PET_HOLD_MS = 650;
const DOUBLE_CLICK_MS = 350;
const DIZZY_CLICKS = 5;
const DIZZY_WINDOW_MS = 1_800;
const HOP_SPEED = 640;

function worldFor(size: number, workspace?: Element | null): PetWorld {
  const small = window.innerWidth < 640;
  const insetLeft = workspace?.getBoundingClientRect().left ?? 0;
  return { width: window.innerWidth, height: window.innerHeight, size, insetLeft, margin: 6, floorGap: small ? 20 : 14 };
}

/** How often it looks whether it stands on a control. */
const LOOK_DOWN_MS = 300;
const CONTROLS = "a[href],button,input,select,textarea,summary,[role=button],[role=tab],[role=combobox],[contenteditable=true]";

/** The page's controls that reach into the strip the pet stands in. */
function controlsOnFloor(world: PetWorld): FloorSpan[] {
  const top = floorY(world);
  const bottom = top + world.size;
  const found: FloorSpan[] = [];
  document.getElementById("main-content")?.querySelectorAll(CONTROLS).forEach((element) => {
    const box = element.getBoundingClientRect();
    if (box.width > 0 && box.bottom > top && box.top < bottom) found.push({ left: box.left, right: box.right });
  });
  return found;
}

/**
 * Knot's brain: where it is, what it is doing and how it reacts. Position and animation run on a requestAnimationFrame loop that
 * writes straight to the DOM (no re-render per frame); only what the screen must *show* — mood, speech, hearts — is React state.
 */
const COSTUMES: Record<SeasonalThemeId, KnotCostume> = { CRICKET: "cricket", DIWALI: "diwali", CHRISTMAS: "christmas", HOLI: "holi" };
const SHAKE_REVERSALS = 4;
const SHAKE_WINDOW_MS = 1_000;
const SHAKE_STEP_PX = 14;
const CRY_IMPACT = 1_150;
const DIYA_MS = 14_000;
const ROCKET_GAP_MS = 650;

const pick = <T,>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)];

export function useKnotPet({ size, firstName, season, character = "knot" }: { size: number; firstName: string | null; season: SeasonalThemeId | null; character?: CompanionId }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [pin, savePin] = usePetPin();
  const pinRef = useRef(pin);
  const stage = useRef<PetWorld | null>(null);

  const body = useRef<PetBody>({ x: 0, y: 0, vx: 0, vy: 0 });
  const mode = useRef<Mode>("idle");
  const facing = useRef<1 | -1>(-1);
  const target = useRef(0);
  const nextWanderAt = useRef(0);
  const lastActiveAt = useRef(0);
  // How the body is posed right now. These are springs (they settle with a little overshoot) rather than values that jump, which
  // is what makes landings, turns and leans look fluid.
  const pose = useRef<{ turn: Spring; stretch: Spring; tilt: Spring; walkBlend: number; walked: number; vx: number; prevX: number; walkSpeed: number }>({
    turn: { x: -1, v: 0 },
    stretch: { x: 0, v: 0 },
    tilt: { x: 0, v: 0 },
    walkSpeed: 0,
    walkBlend: 0,
    walked: 0,
    vx: 0,
    prevX: 0,
  });
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const look = useRef({ x: 0, y: 0 });
  const drag = useRef({ offX: 0, offY: 0, startX: 0, startY: 0, moved: false, petted: false, samples: [] as PointerSample[] });
  const clicks = useRef<number[]>([]);
  const timers = useRef<number[]>([]);
  const holdTimer = useRef<number | null>(null);

  const [mood, setMoodState] = useState<KnotMood>("hello");
  const moodRef = useRef<KnotMood>("hello");
  const [bubble, setBubble] = useState<string | null>(null);
  const [align, setAlign] = useState<BubbleAlign>("center");
  const [hearts, setHearts] = useState<number[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuOpenRef = useRef(false);
  // Read preferences in the animation loop without restarting physics on every change.
  useEffect(() => {
    pinRef.current = pin;
    if (pin === null || mode.current === "drag") return;
    const w = stage.current ?? worldFor(size);
    body.current.x = pinnedX(pin, w);
    body.current.vx = 0;
    pose.current.prevX = body.current.x;
    if (mode.current === "walk") mode.current = "idle";
  }, [pin, size]);
  useEffect(() => {
    menuOpenRef.current = menuOpen;
    if (menuOpen && mode.current === "walk") {
      mode.current = "idle";
      pose.current.walkSpeed = 0;
    }
    nextWanderAt.current = performance.now() + 3500;
  }, [menuOpen]);
  const [action, setAction] = useState<KnotAction>(null);
  const [diya, setDiya] = useState<{ x: number } | null>(null);
  const seasonRef = useRef<SeasonalThemeId | null>(season);
  const nextPlayAt = useRef(0);
  // The season-specific behaviour is defined further down; the loop and the poke handler reach it through these refs.
  const playOnPokeRef = useRef<(double: boolean) => boolean>(() => false);
  const playIdleRef = useRef<() => void>(() => undefined);
  const lastRocketAt = useRef(0);
  const lastLaughAt = useRef(0);
  const shake = useRef({ lastX: 0, dir: 0, flips: [] as number[] });
  const diyaTimer = useRef<number | null>(null);
  const heartId = useRef(0);
  const bubbleTimer = useRef<number | null>(null);
  const moodTimer = useRef<number | null>(null);

  const setMood = useCallback((next: KnotMood, forMs?: number) => {
    moodRef.current = next;
    setMoodState(next);
    if (moodTimer.current) window.clearTimeout(moodTimer.current);
    moodTimer.current = forMs
      ? window.setTimeout(() => {
          const resting: KnotMood = mode.current === "sleep" ? "sleep" : "hello";
          moodRef.current = resting;
          setMoodState(resting);
        }, forMs)
      : null;
  }, []);

  const say = useCallback((text: string) => {
    const world = worldFor(size);
    const ratio = body.current.x / Math.max(1, world.width - size);
    setAlign(ratio < 0.2 ? "left" : ratio > 0.8 ? "right" : "center");
    setBubble(text);
    if (bubbleTimer.current) window.clearTimeout(bubbleTimer.current);
    bubbleTimer.current = window.setTimeout(() => setBubble(null), BUBBLE_MS);
  }, [size]);

  const sprinkleHearts = useCallback((count: number) => {
    if (!motionAllowed()) return;
    const ids = Array.from({ length: count }, () => (heartId.current += 1));
    setHearts((h) => [...h, ...ids]);
    window.setTimeout(() => setHearts((h) => h.filter((id) => !ids.includes(id))), 1300);
  }, []);


  const touch = useCallback(() => {
    lastActiveAt.current = performance.now();
  }, []);

  const wake = useCallback(() => {
    if (mode.current !== "sleep") return false;
    touch();
    nextWanderAt.current = performance.now() + 3500;
    mode.current = "idle";
    setMood("hello");
    say(PET_COPY.wake);
    return true;
  }, [say, setMood, touch]);

  const hop = useCallback((speed = HOP_SPEED) => {
    if (!motionAllowed() || mode.current === "drag") return;
    body.current.vy = -speed;
    mode.current = "fall";
  }, []);

  // ---- seasonal play -------------------------------------------------------------------------------------------
  const centre = useCallback(() => ({ x: body.current.x + size / 2, y: body.current.y + size / 2 }), [size]);

  /** Hit a ball from the bat's side of the screen out of the park (or along the ground for a four). */
  const hitBall = useCallback(
    (kind: "six" | "four") => {
      const c = centre();
      const dir = facing.current;
      const x0 = c.x + dir * 26;
      const y0 = c.y - 8;
      const x1 = dir > 0 ? window.innerWidth + 40 : -40;
      const ball = document.createElement("div");
      ball.setAttribute("aria-hidden", "true");
      ball.style.cssText = "position:fixed;left:0;top:0;width:14px;height:14px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#f87171,#b91c1c);box-shadow:0 0 0 1px #7f1d1d,0 2px 6px rgba(0,0,0,.3);z-index:46;pointer-events:none";
      document.body.appendChild(ball);
      const floor = floorY(worldFor(size)) + size - 7;
      const height = kind === "six" ? Math.min(y0 - 30, 160 + Math.random() * 220) : 0;
      const steps = 18;
      const frames = Array.from({ length: steps + 1 }, (_, i) => {
        const t = i / steps;
        const x = x0 + (x1 - x0) * t;
        const y =
          kind === "six"
            ? y0 - height * 4 * t * (1 - t) + (floor - y0) * t * t * 0.2
            : floor - Math.abs(Math.sin(t * Math.PI * 3.2)) * 46 * (1 - t) - 2;
        return { transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(t * 900 * dir).toFixed(0)}deg)`, opacity: t > 0.92 ? 0 : 1 };
      });
      const run = ball.animate(frames, { duration: kind === "six" ? 1100 : 1300, easing: "linear" });
      run.onfinish = () => ball.remove();
      run.oncancel = () => ball.remove();
    },
    [centre, size]
  );

  const swing = useCallback((then?: () => void) => {
    setAction("swing");
    if (then) timers.current.push(window.setTimeout(then, 190));
    timers.current.push(window.setTimeout(() => setAction(null), 520));
  }, []);

  const lightDiya = useCallback(() => {
    const w = worldFor(size);
    const side = body.current.x > w.width / 2 ? -1 : 1;
    setDiya({ x: Math.min(Math.max(body.current.x + side * (size + 18), 8), w.width - 48) });
    say(PET_COPY.diyaLit);
    setMood("love", 1500);
    if (diyaTimer.current) window.clearTimeout(diyaTimer.current);
    diyaTimer.current = window.setTimeout(() => setDiya(null), DIYA_MS);
  }, [say, setMood, size]);

  const rocket = useCallback(() => {
    const now = performance.now();
    if (now - lastRocketAt.current < ROCKET_GAP_MS) return;
    lastRocketAt.current = now;
    const c = centre();
    launchRocket({ x: c.x + (Math.random() - 0.5) * 36, y: body.current.y, targetY: Math.max(70, body.current.y - 260 - Math.random() * 160) });
    say(pick(PET_COPY.cracker));
    hop(380);
  }, [centre, hop, say]);

  /** What one poke does in each season. Returns false when the season has nothing special (so the usual hop and chat happen). */
  const playOnPoke = useCallback((double: boolean): boolean => {
    const c = centre();
    switch (seasonRef.current) {
      case "CRICKET":
        if (double) {
          say(PET_COPY.cricketCentury);
          setMood("party", 2400);
          [0, 420, 840].forEach((ms) => timers.current.push(window.setTimeout(() => swing(() => hitBall("six")), ms)));
        } else {
          const six = Math.random() < 0.65;
          swing(() => hitBall(six ? "six" : "four"));
          say(pick(six ? PET_COPY.cricketSix : PET_COPY.cricketFour));
        }
        return true;
      case "DIWALI":
        if (double) {
          setMood("party", 2400);
          [0, 450, 900].forEach((ms) => timers.current.push(window.setTimeout(() => { lastRocketAt.current = 0; rocket(); }, ms)));
        } else if (!diya) {
          lightDiya();
          burstSparks({ x: c.x, y: c.y - size / 2, count: 24, speed: 3 });
        } else {
          rocket();
        }
        return true;
      case "HOLI":
        throwPowder({ x: c.x, y: c.y - 6, count: double ? 130 : 70 });
        say(pick(PET_COPY.holi));
        setMood(double ? "party" : "love", 1800);
        hop(double ? 700 : 520);
        return true;
      case "CHRISTMAS":
        say(pick(PET_COPY.christmasLines));
        hop(560);
        if (double) setMood("laugh", 1600);
        return true;
      default:
        return false;
    }
  }, [centre, diya, hitBall, hop, lightDiya, rocket, say, setMood, size, swing]);

  /** Something to do now and then when nobody is touching the pet. */
  const playIdle = useCallback(() => {
    const c = centre();
    switch (seasonRef.current) {
      case "CRICKET":
        swing(() => hitBall(Math.random() < 0.7 ? "six" : "four"));
        say(pick(PET_COPY.cricketNets));
        break;
      case "DIWALI":
        if (!diya) lightDiya();
        else {
          burstSparks({ x: c.x + (Math.random() - 0.5) * 80, y: c.y - size / 2, count: 28, speed: 3.6 });
          say(pick(PET_COPY.crackerPop));
        }
        break;
      case "HOLI":
        throwPowder({ x: c.x, y: c.y - 6, count: 40 });
        say(pick(PET_COPY.holi));
        break;
      case "CHRISTMAS":
        say(pick(PET_COPY.christmasLines));
        hop(420);
        break;
      default:
        break;
    }
  }, [centre, diya, hitBall, hop, lightDiya, say, size, swing]);


  const party = useCallback(() => {
    setMood("party", 2200);
    if (!motionAllowed()) return;
    if (character === "knot") hop(500);
    else {
      mode.current = "idle";
      body.current.y = floorY(worldFor(size));
      body.current.vx = 0;
      pose.current.walkSpeed = 0;
      nextWanderAt.current = performance.now() + 4000;
      return;
    }
    const world = worldFor(size);
    fireConfetti({ originYRatio: Math.min(0.9, (body.current.y + size / 2) / Math.max(1, world.height)), particleCount: 90 });
  }, [character, hop, setMood, size]);

  const poke = useCallback(() => {
    touch();
    if (wake()) return;
    const now = performance.now();
    clicks.current = [...clicks.current.filter((t) => now - t < DIZZY_WINDOW_MS), now];
    const recent = clicks.current;
    if (recent.length >= DIZZY_CLICKS) {
      clicks.current = [];
      setMood("dizzy", 2400);
      say(PET_COPY.dizzy);
      return;
    }
    // Comfort a crying pet before anything else.
    if (moodRef.current === "cry") {
      setMood("love", 1800);
      sprinkleHearts(3);
      say(PET_COPY.comfort);
      return;
    }
    const isDouble = recent.length >= 2 && now - recent[recent.length - 2] < DOUBLE_CLICK_MS;
    if (motionAllowed() && character === "knot" && playOnPokeRef.current(isDouble)) return;
    if (isDouble) {
      party();
      if (character !== "knot") say(companionById(character).line);
      return;
    }
    if (!motionAllowed()) {
      setMood("love", 1200);
      return;
    }
    hop();
    if (Math.random() < 0.3) {
      setMood("love", 1800);
      sprinkleHearts(3);
    }
    say(character === "knot" ? PET_LINES[Math.floor(Math.random() * PET_LINES.length)] : companionById(character).line);
  }, [character, hop, party, say, setMood, sprinkleHearts, touch, wake]);


  const toggleSleep = useCallback(() => {
    setMenuOpen(false);
    if (wake()) return;
    body.current.y = floorY(worldFor(size));
    body.current.vx = body.current.vy = 0;
    mode.current = "sleep";
    setMood("sleep");
    say(PET_COPY.napping);
  }, [say, setMood, size, wake]);

  const pinPosition = () => pinFraction(body.current.x, stage.current ?? worldFor(size));
  const togglePin = () => {
    setMenuOpen(false);
    touch();
    savePin(pin === null ? pinPosition() : null);
  };

  // Side effect: the loop and the click handlers read the latest season and play functions through refs.
  const characterRef = useRef(character);
  const partyRef = useRef(party);
  useEffect(() => {
    characterRef.current = character;
    partyRef.current = party;
    seasonRef.current = season;
    playOnPokeRef.current = playOnPoke;
    playIdleRef.current = playIdle;
  });

  // ---- the loop ----------------------------------------------------------------------------------------------
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const motionOff = () => media.matches || document.documentElement.classList.contains("wt-reduce-motion");
    let reduced = motionOff();
    const workspace = document.querySelector(".wt-app-header");
    let ww = worldFor(size, workspace);
    stage.current = ww;
    let lastX = NaN;
    let lastY = NaN;
    let lastLook = "";
    let walking = false;
    const place = (now: number, dt: number) => {
      const root = rootRef.current;
      const inner = innerRef.current;
      if (!root || !inner) return;
      const b = body.current;
      const m = mode.current;
      if (root.dataset.petMode !== m) root.dataset.petMode = m;
      const p = pose.current;
      if (b.x !== lastX || b.y !== lastY) {
        root.style.transform = `translate3d(${b.x.toFixed(2)}px, ${b.y.toFixed(2)}px, 0)`;
        lastX = b.x;
        lastY = b.y;
      }

      // Horizontal speed, smoothed (the pet moves by different rules while walking, falling and being dragged).
      const rawVx = dt > 0 ? (b.x - p.prevX) / dt : 0;
      p.prevX = b.x;
      p.vx = ease(p.vx, rawVx, dt, 18);

      if (reduced) {
        // No motion for people who ask for none: face the right way, stand still.
        p.turn = { x: facing.current, v: 0 };
        p.stretch = { x: 0, v: 0 };
        p.tilt = { x: 0, v: 0 };
        p.walkBlend = 0;
        p.walkSpeed = 0;
        inner.style.transform = bodyTransform({ turn: facing.current, stretch: 0, breath: 0, tilt: 0, bob: 0 });
        inner.style.setProperty("--wt-knot-look-x", "0px");
        inner.style.setProperty("--wt-knot-look-y", "0px");
        lastLook = "";
        return;
      } else {
        p.turn = stepSpring(p.turn, facing.current, dt, TURN_SPRING);
        const flying = m === "fall" || m === "drag";
        p.stretch = stepSpring(p.stretch, flying && m === "fall" ? stretchForSpeed(b.vy) : 0, dt, BODY_SPRING);
        p.walkBlend = ease(p.walkBlend, m === "walk" ? 1 : 0, dt, 10);
        if (m === "walk") p.walked += Math.abs(p.vx) * dt;
        if (p.walkBlend < .001 && m !== "walk") p.walkBlend = 0;
        const w = companionGait(characterRef.current, p.walked, p.walkBlend);
        if (p.walkBlend > 0 || walking) {
          walking = p.walkBlend > 0;
          inner.style.setProperty("--wt-foot-left", `translate(${w.leftX}px, ${w.leftY}px)`);
          inner.style.setProperty("--wt-foot-right", `translate(${w.rightX}px, ${w.rightY}px)`);
          inner.style.setProperty("--wt-arm-left", `rotate(${w.leftArm}deg)`);
          inner.style.setProperty("--wt-arm-right", `rotate(${w.rightArm}deg)`);
        }
        const lean = flying ? leanForSpeed(p.vx) : 0;
        p.tilt = stepSpring(p.tilt, lean + w.sway * p.walkBlend, dt, TILT_SPRING);
        const calm = flying ? 0 : 1;
        inner.style.transform = bodyTransform({
          turn: p.turn.x,
          stretch: p.stretch.x,
          breath: breathe(now / 1000, m === "sleep") * calm,
          tilt: p.tilt.x + Math.max(-2, Math.min(2, p.turn.v * .18)),
          bob: w.bob,
        });
      }

      // The eyes ease towards the pointer instead of jumping to it.
      const target = pointer.current ? lookOffset({ x: b.x + size / 2, y: b.y + size / 2 }, pointer.current) : { x: 0, y: 0 };
      look.current.x = ease(look.current.x, target.x, dt, 16);
      look.current.y = ease(look.current.y, target.y, dt, 16);
      // Artwork stays front-facing. Direction is conveyed by the gaze and a
      // small shoulder lead, preserving readable jerseys and a solid silhouette.
      const x = look.current.x.toFixed(2);
      const y = look.current.y.toFixed(2);
      if (lastLook !== x + "," + y) {
        inner.style.setProperty("--wt-knot-look-x", `${x}px`);
        inner.style.setProperty("--wt-knot-look-y", `${y}px`);
        lastLook = x + "," + y;
      }
    };

    const restingX = (fallback: number) => pinRef.current === null ? clampX(fallback, ww) : pinnedX(pinRef.current, ww);
    body.current = { x: restingX(ww.width - size - 28), y: floorY(ww), vx: 0, vy: 0 };
    lastActiveAt.current = performance.now();
    nextWanderAt.current = performance.now() + 3500;
    nextPlayAt.current = performance.now() + 7000;
    pose.current.prevX = body.current.x;
    pose.current.turn = { x: facing.current, v: 0 };
    place(performance.now(), 0);

    // Keeping clear of controls: the free stretches of its floor, and what it does when one appears under it.
    let spans: FloorSpan[] | null = null;
    let lookDownAt = 0;
    const stayClear = (now: number) => {
      lookDownAt = now + LOOK_DOWN_MS;
      const controls = controlsOnFloor(ww);
      spans = freeSpans(ww, controls);
      const b = body.current;
      const covering = b.y + size > floorY(ww) && controls.some((control) => b.x < control.right && b.x + size > control.left);
      // While it is over a control, the click belongs to the control.
      const root = rootRef.current;
      if (root) root.style.pointerEvents = covering && mode.current !== "drag" ? "none" : "auto";
      if (mode.current !== "idle" && mode.current !== "sleep") return;
      // A pinned pet steps aside and comes back; the saved pin stays as it is.
      const spot = nearestFree(restingX(b.x), spans);
      if (spot === null || Math.abs(spot - b.x) < 1) return;
      if (reduced || mode.current === "sleep") b.x = spot;
      else {
        target.current = spot;
        mode.current = "walk";
      }
    };
    const onScroll = () => {
      lookDownAt = Math.min(lookDownAt, performance.now() + 100);
    };

    let last = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (menuOpenRef.current) return;
      const wasReduced = reduced;
      reduced = motionOff();
      if (reduced && (mode.current === "walk" || mode.current === "fall")) {
        mode.current = "idle";
        body.current.vx = body.current.vy = 0;
        body.current.y = floorY(ww);
      }

      if (now >= lookDownAt) stayClear(now);

      if (mode.current === "fall") {
        const impact = body.current.vy;
        const r = stepFalling(body.current, dt, ww);
        const landed = impact > 300 && r.body.y >= floorY(ww) - 0.5;
        body.current = r.body;
        if (landed) pose.current.stretch = { x: pose.current.stretch.x, v: pose.current.stretch.v + landingKick(impact) };
        // Christmas: a hard landing hurts.
        if (landed && impact > CRY_IMPACT && seasonRef.current === "CHRISTMAS" && moodRef.current !== "cry") {
          setMood("cry", 3400);
          say(PET_COPY.cry);
        }
        if (r.resting) {
          mode.current = "idle";
          nextWanderAt.current = now + 2500 + Math.random() * 3000;
        }
      } else if (mode.current === "walk") {
        const motion = COMPANION_MOTION[characterRef.current];
        const remaining = Math.abs(target.current - body.current.x);
        const desired = motion.speed * Math.min(1, Math.max(.22, remaining / 36));
        pose.current.walkSpeed = ease(pose.current.walkSpeed, desired, dt, 5);
        const r = stepWalk(body.current.x, target.current, pose.current.walkSpeed, dt);
        body.current.x = clampX(r.x, ww);
        if (r.direction !== 0) facing.current = r.direction === 1 ? 1 : -1;
        if (r.arrived) {
          mode.current = "idle";
          pose.current.walkSpeed = 0;
          nextWanderAt.current = now + WANDER_MIN_MS + Math.random() * (WANDER_MAX_MS - WANDER_MIN_MS);
        }
      } else if (mode.current === "idle") {
        if (now - lastActiveAt.current > SLEEP_AFTER_MS) {
          mode.current = "sleep";
          setMood("sleep");
        } else if (!reduced && pinRef.current === null && now > nextWanderAt.current && moodRef.current === "hello") {
          const here = spans?.find((span) => body.current.x >= span.left - 1 && body.current.x <= span.right + 1);
          nextWanderAt.current = now + WANDER_MIN_MS;
          if (here) {
            target.current = pickWanderTarget(body.current.x, worldWithin(ww, here), Math.random);
            mode.current = "walk";
          }
        } else if (!reduced && pinRef.current === null && characterRef.current === "knot" && seasonRef.current && now > nextPlayAt.current && moodRef.current === "hello") {
          nextPlayAt.current = now + 14_000 + Math.random() * 18_000;
          playIdleRef.current();
        }
      }
      if (wasReduced && reduced && lastX === body.current.x && lastY === body.current.y && rootRef.current?.dataset.petMode === mode.current) return;
      place(now, dt);
    };
    frame = requestAnimationFrame(tick);

    const onResize = () => {
      ww = worldFor(size, workspace);
      stage.current = ww;
      body.current.x = mode.current === "drag" ? clampX(body.current.x, ww) : restingX(body.current.x);
      target.current = clampX(target.current, ww);
      if (mode.current !== "drag" && mode.current !== "fall") body.current.y = floorY(ww);
      else body.current.y = Math.min(body.current.y, floorY(ww));
      place(performance.now(), 0);
    };
    const onVisibility = () => {
      if (document.hidden) cancelAnimationFrame(frame);
      else {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    // The eyes follow the pointer: only its position is noted here; the loop eases the eyes towards it each frame.
    const onPointerMove = (e: PointerEvent) => {
      pointer.current = { x: e.clientX, y: e.clientY };
    };

    const onPetEvent = (e: Event) => {
      const kind = (e as CustomEvent<PetEventKind>).detail;
      touch();
      if (mode.current === "drag" || menuOpenRef.current) return;
      wake();
      if (kind === "approve") {
        partyRef.current();
        say(PET_COPY.approve);
      } else if (kind === "reject") {
        setMood("oops", 1600);
        say(PET_COPY.reject);
      } else if (kind === "undo") {
        setMood("hello");
        hop(480);
        say(PET_COPY.undo);
      } else {
        hop(520);
        say(PET_COPY.success);
      }
    };

    const observer = new ResizeObserver(onResize);
    if (workspace) observer.observe(workspace);
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener(PET_EVENT, onPetEvent);

    const allTimers = timers.current;
    const hello = window.setTimeout(() => {
      try {
        if (firstName && !menuOpenRef.current && mode.current === "idle" && pinRef.current === null && !sessionStorage.getItem("wt-pet-hello")) {
          sessionStorage.setItem("wt-pet-hello", "1");
          say(PET_COPY.firstHello(firstName));
          hop(520);
        }
      } catch {
        /* storage blocked: skip the hello rather than repeat it on every page */
      }
    }, 1400);
    allTimers.push(hello);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll, { capture: true });
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener(PET_EVENT, onPetEvent);
      allTimers.forEach((t) => window.clearTimeout(t));
      if (holdTimer.current) window.clearTimeout(holdTimer.current);
      if (bubbleTimer.current) window.clearTimeout(bubbleTimer.current);
      if (moodTimer.current) window.clearTimeout(moodTimer.current);
      if (diyaTimer.current) window.clearTimeout(diyaTimer.current);
    };
    // The loop is built once per pet size; everything it needs changes through refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size]);

  // ---- pointer: drag, throw, click, pet ----------------------------------------------------------------------
  const clearHold = () => {
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
    holdTimer.current = null;
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !e.isPrimary) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* some browsers refuse capture for synthetic or already-finished pointers; dragging still works while the pointer is over the pet */
    }
    touch();
    setMenuOpen(false);
    mode.current = "drag";
    body.current.vx = 0;
    body.current.vy = 0;
    drag.current = {
      offX: e.clientX - body.current.x,
      offY: e.clientY - body.current.y,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
      petted: false,
      samples: [{ x: e.clientX, y: e.clientY, t: performance.now() }],
    };
    clearHold();
    // Holding still is petting.
    holdTimer.current = window.setTimeout(() => {
      if (mode.current === "drag" && !drag.current.moved) {
        drag.current.petted = true;
        if (e.pointerType === "touch") {
          mode.current = moodRef.current === "sleep" ? "sleep" : "idle";
          setMenuOpen(true);
          return;
        }
        setMood("love");
        sprinkleHearts(4);
        say(PET_COPY.love);
      }
    }, PET_HOLD_MS);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (mode.current !== "drag" || !e.isPrimary) return;
    const d = drag.current;
    if (!d.moved && Math.hypot(e.clientX - d.startX, e.clientY - d.startY) < DRAG_THRESHOLD) return;
    if (!d.moved) {
      d.moved = true;
      clearHold();
      if (moodRef.current !== "laugh") setMood("held");
      shake.current = { lastX: e.clientX, dir: 0, flips: [] };
    }
    const w = stage.current ?? worldFor(size);
    body.current.x = clampX(e.clientX - d.offX, w);
    body.current.y = Math.min(Math.max(0, e.clientY - d.offY), floorY(w));
    d.samples.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    // Christmas: shake it and it laughs (the pointer flips sideways direction several times quickly).
    if (seasonRef.current === "CHRISTMAS") {
      const sh = shake.current;
      const dx = e.clientX - sh.lastX;
      if (Math.abs(dx) >= SHAKE_STEP_PX) {
        const dir = dx > 0 ? 1 : -1;
        const nowMs = performance.now();
        if (sh.dir !== 0 && dir !== sh.dir) sh.flips.push(nowMs);
        sh.dir = dir;
        sh.lastX = e.clientX;
        sh.flips = sh.flips.filter((t) => nowMs - t < SHAKE_WINDOW_MS);
        if (sh.flips.length >= SHAKE_REVERSALS && nowMs - lastLaughAt.current > 3500) {
          lastLaughAt.current = nowMs;
          sh.flips = [];
          setMood("laugh", 2600);
          say(PET_COPY.laugh);
        }
      }
    }
    if (d.samples.length > 12) d.samples.shift();
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (mode.current !== "drag" || !e.isPrimary) return;
    clearHold();
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* already released */
    }
    const d = drag.current;
    if (!d.moved) {
      mode.current = moodRef.current === "sleep" ? "sleep" : "idle";
      if (d.petted) {
        setMood("hello", 1200);
      } else {
        poke();
      }
      return;
    }
    if (pin !== null) savePin(pinPosition());
    const v = pin !== null || !motionAllowed() ? { vx: 0, vy: 0 } : throwVelocity(d.samples, performance.now());
    body.current.vx = v.vx;
    body.current.vy = v.vy;
    mode.current = "fall";
    if (moodRef.current !== "laugh") setMood("hello");
    if (Math.hypot(v.vx, v.vy) > 900 && seasonRef.current !== "CHRISTMAS") say(PET_COPY.thrown);
  };

  const onContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    if (drag.current.moved && mode.current === "drag") return;
    clearHold();
    if (mode.current === "drag") mode.current = moodRef.current === "sleep" ? "sleep" : "idle";
    setMenuOpen(true);
  };

  const onPointerCancel = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (mode.current !== "drag" || !e.isPrimary) return;
    clearHold();
    if (pin !== null) body.current.x = pinnedX(pin, stage.current ?? worldFor(size));
    if (moodRef.current === "sleep") mode.current = "sleep";
    else {
      setMood("hello");
      mode.current = "fall";
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) {
      e.preventDefault(); setMenuOpen((open) => !open);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      poke();
    } else if (e.key === "Escape") {
      setMenuOpen(false);
    }
  };

  return {
    rootRef,
    innerRef,
    mood,
    bubble,
    align,
    hearts,
    menuOpen,
    setMenuOpen,
    action,
    diya,
    costume: season ? COSTUMES[season] : null,
    asleep: mood === "sleep",
    pinned: pin !== null,
    toggleSleep,
    togglePin,
    play: () => { setMenuOpen(false); touch(); wake(); party(); say(companionById(character).line); },
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel, onContextMenu, onKeyDown },
  };
}
