import { memo, type ReactNode } from "react";
import Markdown, { type Components } from "react-markdown";

import { CHAT_HEADING_LEVEL, CHAT_PROSE_CLASS } from "@/constants/chatComposer";
import { cn } from "@/lib/utils";
import { safeChatLink } from "@/utils/chatMarkdown/links";
import { CHAT_REMARK_PLUGINS, readableChatMarkdown } from "@/utils/chatMarkdown/remarkChat";

/** Everything a message may contain. Anything else is reduced to its text; HTML is never read as HTML. */
const ALLOWED = ["p", "strong", "em", "del", "u", "a", "h1", "h2", "h3", "ul", "ol", "li", "blockquote", "code", "pre", "hr", "span"];

function heading(level: 1 | 2 | 3) {
  return function ChatHeading({ children }: { children?: ReactNode }) {
    return (
      <p role="heading" aria-level={CHAT_HEADING_LEVEL} data-level={level}>
        {children}
      </p>
    );
  };
}

const COMPONENTS: Components = {
  h1: heading(1),
  h2: heading(2),
  h3: heading(3),
  a: ({ href, children }) => {
    const address = safeChatLink(href);
    // The title shows where it really leads, whatever its text says.
    return address ? (
      <a href={address} title={address} target="_blank" rel="noopener noreferrer nofollow">
        {children}
      </a>
    ) : (
      <span>{children}</span>
    );
  },
};

/** A message as it reads: its Markdown turned into formatting, with links and mentions. */
export const ChatMarkdown = memo(function ChatMarkdown({ body, className }: { body: string; className?: string }) {
  return (
    <div className={cn(CHAT_PROSE_CLASS, "[&>*+*]:mt-2 [&_li>*+*]:mt-0.5", className)}>
      <Markdown remarkPlugins={CHAT_REMARK_PLUGINS} allowedElements={ALLOWED} unwrapDisallowed urlTransform={(url) => safeChatLink(url) ?? ""} components={COMPONENTS}>
        {readableChatMarkdown(body)}
      </Markdown>
    </div>
  );
});
