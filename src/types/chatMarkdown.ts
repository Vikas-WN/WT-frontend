/** A node of the parsed Markdown tree (mdast), only the parts chat uses. */
export interface MdNode {
  type: string;
  children?: MdNode[];
  value?: string;
  url?: string;
  title?: string | null;
  depth?: number;
  ordered?: boolean | null;
  start?: number | null;
  spread?: boolean | null;
  position?: { start: { offset?: number }; end: { offset?: number } };
  data?: { hName?: string; hProperties?: Record<string, string> };
  /** Only on a mention. */
  userId?: string;
  name?: string;
}

/** The editor's document (the parts of TipTap's JSON chat uses). */
export interface ChatDocMark {
  type: string;
  attrs?: Record<string, unknown>;
}

export interface ChatDocNode {
  type?: string;
  attrs?: Record<string, unknown>;
  content?: ChatDocNode[];
  marks?: ChatDocMark[];
  text?: string;
}
