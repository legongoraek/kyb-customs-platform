"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractReadableTextFromHtml = void 0;
const parse5_1 = require("parse5");
const SKIPPED = new Set(["script", "style", "noscript"]);
// Iterative walk: the HTML is remote, and deep nesting would overflow a recursive one.
const extractReadableTextFromHtml = (html) => {
    const root = (0, parse5_1.parse)(html, { scriptingEnabled: false }).childNodes.find((node) => node.nodeName === "html");
    const body = root && "childNodes" in root
        ? root.childNodes.find((node) => node.nodeName === "body")
        : undefined;
    const pending = body ? [body] : [];
    const parts = [];
    while (pending.length) {
        const node = pending.pop();
        if (SKIPPED.has(node.nodeName))
            continue;
        if ("value" in node)
            parts.push(node.value);
        const children = "content" in node ? node.content.childNodes : "childNodes" in node ? node.childNodes : [];
        for (let i = children.length - 1; i >= 0; i--)
            pending.push(children[i]);
    }
    return parts.join("");
};
exports.extractReadableTextFromHtml = extractReadableTextFromHtml;
