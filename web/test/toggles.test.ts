/** Tests of D93 in `web/src/toggles.ts`: the labels layer's auto default (`auto_labels`, `LABELS_AUTO_MAX`), the label
 * count read from the writer's SVG text (`svg_label_count`), and how `main.ts` applies it. */

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { LAYER_IDS, compose, load_scene, project_scene, shadow_geometry, write_svg } from "castplane";

import { LABELS_AUTO_MAX, auto_labels, labels_auto_notice, svg_label_count, svg_without_group } from "../src/toggles.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const raw = (path: string): unknown => JSON.parse(readFileSync(resolve(ROOT, path), "utf-8"));

/** A synthetic scene of `n × n` small boxes in front of `basic`'s camera (no model file): ≈ 9 labels per box. */
export function box_grid(n: number): Record<string, unknown> {
  const base = raw("examples/basic.json") as Record<string, unknown>;
  const objects = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      objects.push({ id: `b${i}_${j}`, type: "box", size: [0.3, 0.3, 0.3],
        transform: { position: [-2.5 + i * 1.0, 4.0 + j * 1.0, 0.0], rotation_deg: [0, 0, 10 * (i + j)] } });
    }
  }
  return { ...base, objects };
}

function labels_of(data: unknown): { count: number | null; texts: number } {
  const scene = load_scene(data);
  const doc = compose(scene, project_scene(scene, shadow_geometry(scene)), true);
  const svg = write_svg(doc, LAYER_IDS);
  const only = write_svg(doc, ["labels"]);
  return { count: svg_label_count(svg), texts: (only.match(/<text /g) ?? []).length };
}

test("D93 auto_labels: on at and below LABELS_AUTO_MAX, off above; the notice names the count", () => {
  assert.equal(LABELS_AUTO_MAX, 200);
  assert.equal(auto_labels(0), true);
  assert.equal(auto_labels(LABELS_AUTO_MAX), true);
  assert.equal(auto_labels(LABELS_AUTO_MAX + 1), false);
  assert.equal(auto_labels(4618), false);
  assert.match(labels_auto_notice(4618), /4618/);
  assert.match(labels_auto_notice(4618), /作圖圖層與顯示/);
});

test("D93 svg_label_count: the labels group's <text> elements; null without the group; 0 for an empty group", () => {
  assert.equal(svg_label_count('<svg>\n<g id="objects"/>\n</svg>\n'), null);
  assert.equal(svg_label_count('<svg>\n<g id="labels" font-size="2.2"/>\n</svg>\n'), 0);
  assert.equal(svg_label_count('<svg>\n<g id="horizon">\n<text x="1" y="2">VPx</text>\n</g>\n'
    + '<g id="labels" fill="#444">\n<text x="1" y="2">v0</text>\n<text x="1" y="2" font-weight="bold">a</text>\n</g>\n</svg>\n'), 2);
});

test("D93 measured label counts: the bundled examples stay on, a 7 × 7 box grid goes off", () => {
  for (const [path, expected] of [["examples/basic.json", 16], ["examples/wall_and_ground.json", 17],
    ["ts/test/fixtures/mesh_demo.expanded.json", 18], ["examples/two_lights.json", 32]] as const) {
    const { count, texts } = labels_of(raw(path));
    assert.equal(count, expected, path);
    assert.equal(count, texts, `${path}: the same count as the labels-only SVG`);
    assert.equal(auto_labels(count), true, path);
  }
  const { count, texts } = labels_of(box_grid(7));
  assert.equal(count, texts);
  assert.ok(count !== null && count > LABELS_AUTO_MAX, `grid: ${count}`);
  assert.equal(auto_labels(count), false);
  // an <img> subset without the labels layer has no count (main.ts waits for a reply that has the group)
  const scene = load_scene(raw("examples/basic.json"));
  const doc = compose(scene, project_scene(scene, shadow_geometry(scene)));
  assert.equal(svg_label_count(write_svg(doc, ["objects", "cast_shadow"])), null);
});

test("D93 main.ts: a user toggle of 標籤 ends auto; load arms it; both reply paths decide before showing", () => {
  const src = readFileSync(resolve(ROOT, "web", "src", "main.ts"), "utf-8");
  assert.match(src, /if \(id === "labels"\) end_labels_auto\(\);/);
  assert.match(src, /labels_auto_pending = labels_auto;/);
  const reply = src.slice(src.indexOf("function apply_reply("));
  assert.ok(reply.indexOf("apply_labels_auto(r.svg)") >= 0 && reply.indexOf("apply_labels_auto(r.svg)") < reply.indexOf("show_or_wait("));
  const sync = src.slice(src.indexOf("function frame_sync("));
  assert.ok(sync.indexOf("apply_labels_auto(svg)") >= 0 && sync.indexOf("apply_labels_auto(svg)") < sync.indexOf("apply_overlay(svg"));
  // the decision is CSS only: no core render from apply_labels_auto
  const fn = src.slice(src.indexOf("function apply_labels_auto("), src.indexOf("\nui.construction.addEventListener"));
  assert.ok(!fn.includes("request_render"), "apply_labels_auto requests no render");
});

test("D93 svg_without_group: drops the writer's labels group (and its newline) only; unchanged without it", () => {
  const none = '<svg>\n<g id="objects"/>\n</svg>\n';
  assert.equal(svg_without_group(none, "labels"), none);
  assert.equal(svg_without_group('<svg>\n<g id="labels" font-size="2.2"/>\n</svg>\n', "labels"), "<svg>\n</svg>\n");
  assert.equal(svg_without_group('<svg>\n<g id="horizon">\n<text x="1" y="2">VPx</text>\n</g>\n'
    + '<g id="labels" fill="#444">\n<text x="1" y="2">v0</text>\n</g>\n</svg>\n', "labels"),
  '<svg>\n<g id="horizon">\n<text x="1" y="2">VPx</text>\n</g>\n</svg>\n');
  // on the writer's text: the same as writing the other layers only
  const raw_grid = box_grid(7);
  const scene = load_scene(raw_grid);
  const doc = compose(scene, project_scene(scene, shadow_geometry(scene)), true);
  const all = write_svg(doc, LAYER_IDS);
  const stripped = svg_without_group(all, "labels");
  assert.equal(svg_label_count(stripped), null);
  assert.equal(stripped, write_svg(doc, LAYER_IDS.filter((id) => id !== "labels")));
  const basic = load_scene(raw("examples/basic.json"));
  const bdoc = compose(basic, project_scene(basic, shadow_geometry(basic)), true);
  assert.equal(svg_without_group(write_svg(bdoc, LAYER_IDS), "labels"), write_svg(bdoc, LAYER_IDS.filter((id) => id !== "labels")));
});

test("D93 main.ts: an <img> shown while 標籤 is unchecked has its labels group dropped (apply_overlay)", () => {
  const src = readFileSync(resolve(ROOT, "web", "src", "main.ts"), "utf-8");
  const fn = src.slice(src.indexOf("function apply_overlay("), src.indexOf("function note_resting_dom("));
  assert.match(fn, /overlay\.set_img\(state\.layersChecked\.has\("labels"\) \? svg : svg_without_group\(svg, "labels"\)\)/);
});
