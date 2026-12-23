import { describe, expect, it } from "vitest";
import { extractReadableTextFromHtml } from "./htmlText";

describe("extractReadableTextFromHtml", () => {
  it("keeps body text in order and decodes entities", () => {
    expect(
      extractReadableTextFromHtml(
        "<html><head><title>T</title></head><body>A<p>B<b>C</b></p>&Ntilde;&amp;D<!-- x --></body></html>"
      )
    ).toBe("ABCÑ&D");
  });

  it("drops script, style and noscript", () => {
    expect(
      extractReadableTextFromHtml(
        "<body>A<script>x()</script><style>b{}</style><noscript><p>n</p></noscript>B</body>"
      )
    ).toBe("AB");
  });

  it("accepts fragments, broken markup and empty input", () => {
    expect(extractReadableTextFromHtml("<td>AAA010101AAA<p>x")).toBe("AAA010101AAAx");
    expect(extractReadableTextFromHtml("")).toBe("");
  });

  it("does not overflow the stack on deep nesting", () => {
    expect(extractReadableTextFromHtml("<div>".repeat(20000) + "fin")).toBe("fin");
  });
});
