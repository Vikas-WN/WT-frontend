import type { ReactNode } from "react";

import { SkinDefs } from "./Defs";
import { SKIN } from "./types";

/** Head, ears, nose and cheeks, drawn under the hair and face features supplied by the character. */
export function HumanHead({ id, children }: { id: string; children?: ReactNode }) {
  return (
    <>
      <defs>
        <SkinDefs id={id} />
      </defs>
      <circle cx="26.5" cy="44" r="4.2" fill={`url(#${id}-skin)`} stroke={SKIN.line} strokeWidth=".9" />
      <circle cx="69.5" cy="44" r="4.2" fill={`url(#${id}-skin)`} stroke={SKIN.line} strokeWidth=".9" />
      <ellipse cx="48" cy="41" rx="22" ry="23" fill={`url(#${id}-skin)`} stroke={SKIN.line} strokeWidth="1" />
      <ellipse cx="33" cy="49" rx="4.5" ry="2.8" fill="#f08c7a" opacity=".38" />
      <ellipse cx="63" cy="49" rx="4.5" ry="2.8" fill="#f08c7a" opacity=".38" />
      <path d="M46.5 44.5 Q48 47.5 50 44.5" fill="none" stroke={SKIN.line} strokeWidth="1.3" strokeLinecap="round" opacity=".7" />
      {children}
    </>
  );
}
