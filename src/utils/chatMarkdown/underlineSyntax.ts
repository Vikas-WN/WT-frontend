/**
 * `++underline++` for the Markdown parser, built like GitHub's `~~strikethrough~~` (micromark-extension-gfm-strikethrough).
 * The opening ++ may not follow a letter or digit and the closing one may not come before one, so "C++" and "i++" stay text.
 */

const PLUS = 43;
const TEMPORARY = "underlineSequenceTemporary";
const LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;

type Code = number | null;
type State = (code: Code) => State | undefined;
interface Point {
  offset: number;
}
interface Token {
  type: string;
  start: Point;
  end: Point;
  _open?: boolean;
  _close?: boolean;
}
type ParseEvent = ["enter" | "exit", Token, Context];
type Resolver = (events: ParseEvent[], context: Context) => ParseEvent[];
interface Construct {
  name: string;
  tokenize: (this: Context, effects: Effects, ok: State, nok: State) => State;
  resolveAll: Resolver;
}
interface Context {
  previous: Code;
  events: ParseEvent[];
  parser: { constructs: { insideSpan: { null?: { resolveAll?: Resolver }[] } } };
}
interface Effects {
  enter: (type: string) => Token;
  exit: (type: string) => Token;
  consume: (code: Code) => void;
}

const isWord = (code: Code) => code !== null && code > 0 && LETTER_OR_DIGIT.test(String.fromCharCode(code));
const isSpace = (code: Code) => code === null || code < 0 || /\s/.test(String.fromCharCode(code));

/** Let the other inline marks inside the underlined part be resolved too (each resolver once, as the parser does). */
function resolveInside(events: ParseEvent[], context: Context): ParseEvent[] {
  const called = new Set<Resolver>();
  let result = events;
  for (const { resolveAll } of context.parser.constructs.insideSpan.null ?? []) {
    if (!resolveAll || called.has(resolveAll)) continue;
    called.add(resolveAll);
    result = resolveAll(result, context);
  }
  return result;
}

function wrap(events: ParseEvent[], open: number, close: number, context: Context): ParseEvent[] {
  const [opener, closer] = [events[open][1], events[close][1]];
  opener.type = closer.type = "underlineSequence";
  const whole: Token = { type: "underline", start: { ...opener.start }, end: { ...closer.end } };
  const inner: Token = { type: "underlineText", start: { ...opener.end }, end: { ...closer.start } };
  return [
    ["enter", whole, context],
    ["enter", opener, context],
    ["exit", opener, context],
    ["enter", inner, context],
    ...resolveInside(events.slice(open + 1, close), context),
    ["exit", inner, context],
    ["enter", closer, context],
    ["exit", closer, context],
    ["exit", whole, context],
  ];
}

const resolveUnderline: Resolver = (events, context) => {
  for (let close = 0; close < events.length; close += 1) {
    const [when, token] = events[close];
    if (when !== "enter" || token.type !== TEMPORARY || !token._close) continue;
    for (let open = close - 1; open >= 0; open -= 1) {
      const [before, candidate] = events[open];
      if (before !== "exit" || candidate.type !== TEMPORARY || !candidate._open) continue;
      const wrapped = wrap(events, open, close, context);
      const rest = events.splice(open - 1);
      events.push(...wrapped, ...rest.slice(close - open + 3));
      close = open - 1 + wrapped.length - 1;
      break;
    }
  }
  for (const [, token] of events) if (token.type === TEMPORARY) token.type = "data";
  return events;
};

const underline: Construct = {
  name: "underline",
  resolveAll: resolveUnderline,
  tokenize(effects, ok, nok) {
    const { previous, events } = this;
    let size = 0;
    const more: State = (code) => {
      if (code === PLUS) {
        if (size === 2) return nok(code);
        effects.consume(code);
        size += 1;
        return more;
      }
      if (size < 2) return nok(code);
      const token = effects.exit(TEMPORARY);
      token._open = !isSpace(code) && !isWord(previous);
      token._close = !isSpace(previous) && !isWord(code);
      return ok(code);
    };
    return (code) => {
      if (previous === PLUS && events[events.length - 1]?.[1].type !== "characterEscape") return nok(code);
      effects.enter(TEMPORARY);
      return more(code);
    };
  },
};

export const underlineSyntax = { text: { [PLUS]: underline }, insideSpan: { null: [underline] } };

interface TreeBuilder {
  enter: (node: { type: string; children: []; data: { hName: string } }, token: Token) => void;
  exit: (token: Token) => void;
}

/** Turns the tokens above into an `underline` node, shown as <u>. */
export const underlineTree = {
  canContainEols: ["underline"],
  enter: {
    underline(this: TreeBuilder, token: Token) {
      this.enter({ type: "underline", children: [], data: { hName: "u" } }, token);
    },
  },
  exit: {
    underline(this: TreeBuilder, token: Token) {
      this.exit(token);
    },
  },
};
