// Colour maths for the contrast checks, kept free of the DOM so it can be
// tested in Node. server.mjs serves it in front of client.js, which reads it
// from globalThis.__annotateColor.
// Colours are { r, g, b, a } with r, g, b in 0–255 and a in 0–1.
globalThis.__annotateColor = (() => {
  // Computed styles come back as rgb()/rgba(), in the comma or the space
  // syntax. Anything else (oklch(), color(), …) returns null and the caller
  // falls back to letting the browser convert it.
  const parse = (text) => {
    const hex = /^#([0-9a-f]{3,8})$/i.exec(text.trim());
    if (hex) {
      let h = hex[1];
      if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join("");
      if (h.length !== 6 && h.length !== 8) return null;
      const n = (i) => parseInt(h.slice(i, i + 2), 16);
      return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) / 255 : 1 };
    }
    const m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+)(%?))?\s*\)$/i.exec(text.trim());
    if (!m) return null;
    const a = m[4] === undefined ? 1 : Number(m[4]) / (m[5] ? 100 : 1);
    return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]), a };
  };

  // Paints `top` over `bottom` (source-over).
  const over = (top, bottom) => {
    const a = top.a + bottom.a * (1 - top.a);
    if (a === 0) return { r: 0, g: 0, b: 0, a: 0 };
    const mix = (k) => (top[k] * top.a + bottom[k] * bottom.a * (1 - top.a)) / a;
    return { r: mix("r"), g: mix("g"), b: mix("b"), a };
  };

  // WCAG 2 relative luminance and contrast ratio.
  const luminance = ({ r, g, b }) => {
    const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  };
  const ratio = (a, b) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };

  // WCAG "large text": 24px, or 18.66px (14pt) when bold.
  const isLarge = (px, weight) => px >= 24 || (px >= 18.66 && weight >= 700);
  // AA needs 4.5:1 for normal text and 3:1 for large; AAA 7:1 and 4.5:1.
  const required = (large) => ({ aa: large ? 3 : 4.5, aaa: large ? 4.5 : 7 });
  const level = (value, large) => {
    const need = required(large);
    return value >= need.aaa ? "AAA" : value >= need.aa ? "AA" : "fail";
  };

  const hex = ({ r, g, b }) => "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

  // The text colour closest to `fg` that reaches `target` on `bg`: mixes it
  // towards black or towards white, whichever needs the smaller step.
  // Returns null if neither end gets there.
  const fix = (fg, bg, target) => {
    const towards = (end) => {
      const at = (t) => ({ r: fg.r + (end - fg.r) * t, g: fg.g + (end - fg.g) * t, b: fg.b + (end - fg.b) * t, a: 1 });
      // Rounded to whole channels, as it will be written in the CSS.
      const ok = (t) => ratio(parse(hex(at(t))), bg) >= target;
      if (!ok(1)) return null;
      let lo = 0, hi = 1;
      for (let i = 0; i < 20; i++) {
        const mid = (lo + hi) / 2;
        if (ok(mid)) hi = mid; else lo = mid;
      }
      return { t: hi, color: hex(at(hi)) };
    };
    const options = [towards(0), towards(255)].filter(Boolean).sort((x, y) => x.t - y.t);
    return options[0]?.color ?? null;
  };

  // With the alpha as a fourth byte when the colour is not opaque.
  const hexa = (c) => hex(c) + (c.a < 1 ? Math.round(c.a * 255).toString(16).padStart(2, "0") : "");

  // OKLab: distances in it follow what the eye sees, unlike RGB.
  const oklab = ({ r, g, b }) => {
    const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    const [R, G, B] = [lin(r), lin(g), lin(b)];
    const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
    const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
    const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
    return {
      L: 0.2104542553 * l + 0.793617785 * m - 0.0040720876 * s,
      A: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      B: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    };
  };
  const distance = (x, y) => {
    const [p, q] = [oklab(x), oklab(y)];
    return Math.hypot(p.L - q.L, p.A - q.A, p.B - q.B);
  };

  // Colours so close they are probably meant to be one: groups of two or
  // more, linked when any two are nearer than `threshold` (about the
  // smallest difference people notice side by side). Only colours with the
  // same opacity are compared. `items` are { color, ... }; returns arrays of
  // the same items.
  const nearGroups = (items, threshold = 0.025) => {
    const parent = items.map((_, i) => i);
    const top = (i) => (parent[i] === i ? i : (parent[i] = top(parent[i])));
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const [x, y] = [items[i].color, items[j].color];
        if (Math.abs(x.a - y.a) < 0.01 && distance(x, y) < threshold) parent[top(j)] = top(i);
      }
    }
    const groups = new Map();
    items.forEach((item, i) => groups.set(top(i), [...(groups.get(top(i)) ?? []), item]));
    return [...groups.values()].filter((g) => g.length > 1);
  };

  return { parse, over, luminance, ratio, isLarge, required, level, hex, hexa, fix, oklab, distance, nearGroups };
})();
