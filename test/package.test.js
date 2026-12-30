import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";

import { brandMark } from "../brand-mark.js";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const tokens = read("tokens.css");
const token = (name) => {
  const value = new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`).exec(tokens)?.[1];
  assert.ok(value, `tokens.css has no --${name}`);
  return value;
};
const fills = (css) =>
  Object.fromEntries(
    [...css.matchAll(/\.(tn-[a-z]+)\s*\{\s*fill:\s*(#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]),
  );
const logos = readdirSync(new URL("../brand", import.meta.url));

test("every exported file exists", () => {
  const { exports } = JSON.parse(read("package.json"));
  for (const target of Object.values(exports).flatMap((e) => (typeof e === "string" ? e : Object.values(e)))) {
    const path = target.replace(/\*$/, "");
    assert.ok(existsSync(new URL(`../${path}`, import.meta.url)), `${target} is missing`);
  }
});

test("the font file that fonts.css names exists", () => {
  const urls = [...read("fonts.css").matchAll(/url\("([^"]+)"\)/g)].map((m) => m[1]);
  assert.equal(urls.length, 1);
  assert.ok(existsSync(new URL(`../${urls[0]}`, import.meta.url)));
});

test("every var() in the stylesheets is a declared token", () => {
  const declared = new Set([...tokens.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
  for (const file of ["tokens.css", "global.css"]) {
    for (const [, name] of read(file).matchAll(/var\((--[\w-]+)/g)) {
      assert.ok(declared.has(name), `${file} uses ${name}, which tokens.css doesn't declare`);
    }
  }
});

test("both dark blocks in tokens.css match", () => {
  const block = (selector) => {
    const start = tokens.indexOf(`${selector} {`);
    assert.ok(start >= 0, `tokens.css has no ${selector} rule`);
    return tokens.slice(tokens.indexOf("{", start) + 1, tokens.indexOf("}", start)).trim();
  };
  assert.equal(block(':root:not([data-theme="light"])'), block(':root[data-theme="dark"]'));
});

for (const name of logos) {
  test(`${name} uses the token colors and can be inlined`, () => {
    const source = read(`brand/${name}`);
    const css = /<style>([\s\S]*?)<\/style>/.exec(source)[1];
    const [light, dark = ""] = css.split(/@media[^{]*prefers-color-scheme[^{]*\{/);
    const lockup = name !== "technoise-icon.svg";

    assert.deepEqual(fills(light), {
      "tn-ink": token("ink"),
      "tn-signal": token("signal"),
      "tn-pulse": token("pulse"),
      ...(lockup && { "tn-wordmark": token("ink"), "tn-tagline": token("signal") }),
    });
    assert.deepEqual(
      fills(dark),
      lockup ? { "tn-wordmark": token("cream-dim"), "tn-tagline": token("signal-300-dim") } : {},
    );
    assert.doesNotMatch(source, /<script|<foreignObject|\son[a-z]+\s*=/i);
    assert.ok(brandMark(name, source).body.includes("<path"));
  });
}

test("brandMark rejects an SVG it can't inline", () => {
  assert.throws(() => brandMark("bad.svg", "<svg></svg>"), /bad\.svg/);
});
