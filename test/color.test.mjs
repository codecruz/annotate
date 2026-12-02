import assert from "node:assert/strict";
import { test } from "node:test";

await import("../skills/annotate/color.js");
const C = globalThis.__annotateColor;

test("reads the colours computed styles return", () => {
  assert.deepEqual(C.parse("rgb(17, 34, 51)"), { r: 17, g: 34, b: 51, a: 1 });
  assert.deepEqual(C.parse("rgba(0, 0, 0, 0.5)"), { r: 0, g: 0, b: 0, a: 0.5 });
  assert.deepEqual(C.parse("rgb(0 128 255 / 25%)"), { r: 0, g: 128, b: 255, a: 0.25 });
  assert.deepEqual(C.parse("#fff"), { r: 255, g: 255, b: 255, a: 1 });
  assert.deepEqual(C.parse("#00000080"), { r: 0, g: 0, b: 0, a: 128 / 255 });
  assert.equal(C.parse("oklch(0.5 0.1 200)"), null);
});

test("contrast ratios match WCAG", () => {
  const white = C.parse("#fff"), black = C.parse("#000");
  assert.equal(C.ratio(white, black), 21);
  assert.equal(C.ratio(white, white), 1);
  // Known values: #767676 is the lightest grey that passes AA on white.
  assert.ok(C.ratio(C.parse("#767676"), white) >= 4.5);
  assert.ok(C.ratio(C.parse("#777777"), white) < 4.5);
});

test("large text and the AA / AAA levels", () => {
  assert.equal(C.isLarge(24, 400), true);
  assert.equal(C.isLarge(19, 700), true);
  assert.equal(C.isLarge(19, 400), false);
  assert.equal(C.level(4.5, false), "AA");
  assert.equal(C.level(4.49, false), "fail");
  assert.equal(C.level(3.1, true), "AA");
  assert.equal(C.level(7, false), "AAA");
});

test("blends translucent colours over what is behind them", () => {
  const half = C.over(C.parse("rgba(0, 0, 0, 0.5)"), C.parse("#fff"));
  assert.equal(C.hex(half), "#808080");
  assert.equal(C.over(C.parse("rgba(0,0,0,0)"), C.parse("#123456")).a, 1);
});

test("writes the alpha only when there is one", () => {
  assert.equal(C.hexa(C.parse("#123456")), "#123456");
  assert.equal(C.hexa(C.parse("rgba(0, 0, 0, 0.5)")), "#00000080");
});

test("groups colours too close to tell apart", () => {
  const item = (text) => ({ text, color: C.parse(text) });
  const groups = C.nearGroups([item("#333333"), item("#343434"), item("#2563eb"), item("#ffffff"), item("#2564eb"), item("rgba(51,51,51,.5)")]);
  const names = groups.map((g) => g.map((i) => i.text).sort());
  assert.deepEqual(names.sort(), [["#2563eb", "#2564eb"], ["#333333", "#343434"]]);
  // Clearly different greys stay apart.
  assert.deepEqual(C.nearGroups([item("#333333"), item("#666666")]), []);
  assert.ok(C.distance(C.parse("#000"), C.parse("#fff")) > 0.99);
});

test("suggests the nearest text colour that passes", () => {
  const white = C.parse("#fff");
  const fix = C.fix(C.parse("#999999"), white, 4.5);
  assert.ok(C.ratio(C.parse(fix), white) >= 4.5);
  assert.ok(C.ratio(C.parse(fix), white) < 4.7, `${fix} should be just past the line`);
  // On a dark background it goes lighter.
  const dark = C.parse("#222");
  assert.ok(C.luminance(C.parse(C.fix(C.parse("#555"), dark, 4.5))) > C.luminance(C.parse("#555")));
  // Mid grey cannot reach 7:1 with any text colour.
  assert.equal(C.fix(C.parse("#777"), C.parse("#777"), 21), null);
});
