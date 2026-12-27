import assert from "node:assert/strict";
import test from "node:test";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Markdown from "react-markdown";

import { docToMarkdown } from "../../src/utils/chatMarkdown/fromEditor.ts";
import { completeChatLink, safeChatLink } from "../../src/utils/chatMarkdown/links.ts";
import { CHAT_REMARK_PLUGINS, readableChatMarkdown } from "../../src/utils/chatMarkdown/remarkChat.ts";
import { markdownToDoc, textToParagraphs } from "../../src/utils/chatMarkdown/toEditor.ts";

const t = (text, ...marks) => ({ type: "text", text, ...(marks.length ? { marks: marks.map((m) => (typeof m === "string" ? { type: m } : m)) } : {}) });
const p = (...content) => ({ type: "paragraph", ...(content.length ? { content } : {}) });
const li = (...content) => ({ type: "listItem", content });
const doc = (...content) => ({ type: "doc", content });
const link = (href) => ({ type: "link", attrs: { href } });
const html = (body) => renderToStaticMarkup(createElement(Markdown, { remarkPlugins: CHAT_REMARK_PLUGINS }, readableChatMarkdown(body)));
const roundTrip = (d) => markdownToDoc(docToMarkdown(d));

const WRITTEN = [
  ["marks", doc(p(t("a", "bold"), t(" "), t("b", "italic"), t(" "), t("c", "strike"), t(" "), t("d", "underline"), t(" "), t("e", "code"))), "**a** _b_ ~~c~~ ++d++ `e`"],
  ["marks inside marks", doc(p(t("a ", "underline"), t("b", "underline", "bold"), t(" c", "underline"))), "++a **b** c++"],
  ["a link and a mention", doc(p(t("plan", link("https://x.io/a")), t(" "), { type: "mention", attrs: { id: "7", label: "Asha Rao" } })), "[plan](https://x.io/a) @[Asha Rao](user:7)"],
  ["headings", doc({ type: "heading", attrs: { level: 2 }, content: [t("Plan")] }, p(t("x"))), "## Plan\n\nx"],
  ["lines and a blank line", doc(p(t("a")), p(t("b")), p(), p(t("c"))), "a\nb\n\nc"],
  [
    "lists",
    doc({ type: "bulletList", content: [li(p(t("a"))), li(p(t("b")), { type: "orderedList", attrs: { start: 1 }, content: [li(p(t("c")))] })] }),
    "- a\n- b\n  1. c",
  ],
  ["a quote", doc({ type: "blockquote", content: [p(t("a")), p(t("b"))] }), "> a\n> b"],
  ["a code block with a fence in it", doc({ type: "codeBlock", content: [t("a\n\n\n```\nb")] }), "````\na\n\n\n```\nb\n````"],
  ["a divider", doc(p(t("a")), { type: "horizontalRule" }, p(t("b"))), "a\n\n---\n\nb"],
];

for (const [name, written, markdown] of WRITTEN) {
  test(`${name}: written as Markdown and back`, () => {
    assert.equal(docToMarkdown(written), markdown);
    assert.deepEqual(markdownToDoc(markdown), written);
  });
}

test("text that looks like Markdown stays text", () => {
  const lines = ["# no", "- no", "1. no", "> no", "---", "* no", "+ no", "**no**", "_no_", "`no`", "~~no~~", "++no++", "[no](x)", "@[no](user:1)", "\\*", "C:\\dir\\", "2*3*4", "<a@b"];
  for (const line of lines) assert.deepEqual(roundTrip(doc(p(t(line)))), doc(p(t(line))), line);
  const heading = doc({ type: "heading", attrs: { level: 1 }, content: [t("a ##")] });
  assert.deepEqual(roundTrip(heading), heading);
});

test("a web address keeps every character", () => {
  assert.equal(docToMarkdown(doc(p(t("see https://x.io/a_*b*_c.")))), "see <https://x.io/a_*b*_c>.");
  assert.match(html("see <https://x.io/a_*b*_c>."), /href="https:\/\/x.io\/a_\*b\*_c"/);
});

/** What a paragraph says: each character with its marks (a space has none, and those at the ends do not count). */
const reading = (d) =>
  d.content.map((block) => {
    const chars = (block.content ?? []).flatMap((n) =>
      n.type === "mention" ? [`@${n.attrs.id}`] : [...n.text].map((c) => (/\s/.test(c) ? " " : `${c}${(n.marks ?? []).map((m) => m.type + (m.attrs?.href ?? "")).sort()}`))
    );
    while (chars[0] === " ") chars.shift();
    while (chars.at(-1) === " ") chars.pop();
    return chars.join("|");
  });

test("any mix of marks, punctuation and spaces survives (2000 random messages)", () => {
  let seed = 42;
  const pick = (list) => list[Math.floor((seed = (seed * 48271) % 2147483647) / 65536) % list.length];
  const words = ["a", "bc", " ", "x y", ".", "(q)", "*", "_", "**", "++", "~~", "+", " d ", "é", "#", "- ", "1. ", "[z]", "\\", "`", "<b", "!", "🎉", "]("];
  const marks = [[], [], ["bold"], ["italic"], ["strike"], ["underline"], ["bold", "italic"], ["bold", "underline"], ["code"], [link("https://x.io/(a)_b")], ["bold", link("https://x.io/c")], ["italic", "strike", "underline"]];
  for (let n = 0; n < 2000; n += 1) {
    const content = Array.from({ length: 1 + (n % 6) }, () => (n % 7 === 0 && pick([0, 1]) ? { type: "mention", attrs: { id: "5", label: "A_*b*" } } : t(pick(words) + pick(words), ...pick(marks))));
    // The editor keeps neighbours with the same marks as one piece of text.
    const merged = content.reduce((all, n) => {
      const last = all.at(-1);
      if (n.text && last?.text && JSON.stringify(n.marks) === JSON.stringify(last.marks)) return [...all.slice(0, -1), { ...last, text: last.text + n.text }];
      return [...all, n];
    }, []);
    const written = doc(p(...merged));
    const markdown = docToMarkdown(written);
    if (!markdown) continue;
    const back = markdownToDoc(markdown);
    // Parentheses in an address are stored as %28 and %29, the same address.
    const same = (d) => reading(d).map((line) => line.replaceAll("(a)", "%28a%29"));
    assert.deepEqual(same(back), same(written), `${JSON.stringify(merged)}\n${markdown}`);
  }
});

test("old plain messages look as they did", () => {
  assert.equal(html("line one\nline two"), "<p>line one\nline two</p>");
  assert.equal(html("a stray * and 5 * 3 * 2"), "<p>a stray * and 5 * 3 * 2</p>");
  assert.equal(html("my_file_name, C++, C++ and ~5~"), "<p>my_file_name, C++, C++ and ~5~</p>");
  assert.equal(html("sentence\n---"), "<p>sentence</p>\n<hr/>");
  assert.equal(html("¯\\_(ツ)_/¯"), "<p>¯\\_(ツ)_/¯</p>");
  assert.equal(html("a &amp; b"), "<p>a &amp;amp; b</p>");
  assert.equal(html("    indented"), "<p>indented</p>");
  assert.equal(html("a | b\n--- | ---"), "<p>a | b\n--- | ---</p>");
  assert.equal(html("[x]: https://x.io").includes("[x]:"), true);
  assert.equal(html("27/12/2026\u200b"), "<p>27/12/2026</p>");
});

test("HTML is never more than text, and pictures are not loaded", () => {
  const shown = html('<img src=x onerror=alert(1)> <script>alert(1)</script>\n\n<div onclick="x">y</div> ![pic](https://x.io/p.png)');
  assert.doesNotMatch(shown, /<(img|script|div)/);
  assert.match(shown, /&lt;script&gt;/);
});

test("only web and email links", () => {
  for (const bad of ["javascript:alert(1)", "JaVaScRiPt:alert(1)", "java\nscript:alert(1)", "data:text/html,x", "vbscript:x", "file:///etc/passwd", "//evil.io", "/dashboard", "user:7", "https://", "https://a.io/\u202egpj.exe", ""]) {
    assert.equal(safeChatLink(bad), null, bad);
    assert.equal(docToMarkdown(doc(p(t("x", link(bad))))), "x", bad);
  }
  for (const good of ["https://x.io/a?b=c#d", "http://localhost:3000", "mailto:a@b.co"]) assert.equal(safeChatLink(good), good);
  for (const body of ["[x](javascript:alert(1))", "[x](<java script:alert(1)>)", "[x](data:text/html,1)", "[x](//evil.io)", "[x](\\javascript:alert(1))"]) assert.doesNotMatch(html(body), /<a /, body);
});

test("a link someone types is completed", () => {
  assert.equal(completeChatLink(" example.com/a "), "https://example.com/a");
  assert.equal(completeChatLink("asha@example.com"), "mailto:asha@example.com");
  assert.equal(completeChatLink("localhost:3000"), "https://localhost:3000");
  assert.equal(completeChatLink("http://x.io"), "http://x.io");
  for (const bad of ["", "hello", "javascript:alert(1)", "two words.com"]) assert.equal(completeChatLink(bad), null, bad);
});

test("only a mention the server has checked is shown as one", () => {
  assert.match(html("@[Asha Rao](user:7)"), /<span data-mention="7">@Asha Rao<\/span>/);
  for (const forged of ["@[The CEO](<user:7>)", '@[The CEO](user:7 "x")', "@[**The CEO**](user:7", "@[a [b](user:7)", "[The CEO](user:7)"]) assert.doesNotMatch(html(forged), /data-mention/, forged);
  assert.doesNotMatch(html("`@[Asha](user:7)`"), /data-mention/);
});

test("pasted text is kept line by line", () => {
  assert.deepEqual(textToParagraphs("a\r\n\n# b"), [p(t("a")), p(), p(t("# b"))]);
});
