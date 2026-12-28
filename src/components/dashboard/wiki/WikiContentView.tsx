"use client";

import { useMemo } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { POLICY_COPY } from "@/constants/policies";
import { wikiMarkdownComponents, wikiUrlTransform } from "@/utils/wikiMarkdown";

/** The page's own title is the only first-level heading, so "#" in a document becomes a second-level one. */
const components = { ...wikiMarkdownComponents, h1: wikiMarkdownComponents.h2 };

/** Renders wiki/policy `content` as markdown. Raw HTML in the source is not
 *  executed (skipHtml; no rehype-raw). Links/images are http(s)/mailto only. */
export function WikiContentView({ content }: { content: string }) {
  const source = content ?? "";
  const empty = !source.trim();

  const body = useMemo(
    () => (
      <Markdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        urlTransform={wikiUrlTransform}
        components={components}
      >
        {source}
      </Markdown>
    ),
    [source]
  );

  if (empty) {
    return <p className="text-sm text-wt-text-muted">{POLICY_COPY.emptyPage}</p>;
  }

  return <div className="space-y-3 break-words leading-relaxed">{body}</div>;
}
