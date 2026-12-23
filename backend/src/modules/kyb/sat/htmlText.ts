import { parse, type DefaultTreeAdapterTypes } from "parse5";

type Node = DefaultTreeAdapterTypes.Node;

const SKIPPED = new Set(["script", "style", "noscript"]);

// Iterative walk: the HTML is remote, and deep nesting would overflow a recursive one.
export const extractReadableTextFromHtml = (html: string) => {
  const root = parse(html, { scriptingEnabled: false }).childNodes.find(
    (node) => node.nodeName === "html"
  );
  const body =
    root && "childNodes" in root
      ? root.childNodes.find((node) => node.nodeName === "body")
      : undefined;
  const pending: Node[] = body ? [body] : [];
  const parts: string[] = [];

  while (pending.length) {
    const node = pending.pop()!;

    if (SKIPPED.has(node.nodeName)) continue;

    if ("value" in node) parts.push(node.value);

    const children =
      "content" in node ? node.content.childNodes : "childNodes" in node ? node.childNodes : [];

    for (let i = children.length - 1; i >= 0; i--) pending.push(children[i]);
  }

  return parts.join("");
};
