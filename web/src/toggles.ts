/**
 * The page's view toggles — pure, DOM-free and unit-tested (`web/test/plane.test.ts`): the six layer checkboxes
 * (with "作圖線" mirroring `construction`), "Hidden lines" and "3D view". They are page-level UI state: they start at
 * {@link initial_toggles} when the page opens and keep whatever the user sets across scene and example loads; a loaded
 * scene's `output.layers` and `output.hidden_lines` do not drive them (`main.ts` sets the checkboxes once, from
 * {@link initial_toggles}, and never in its scene load). "Download SVG" writes the checked layers; "Download JSON" and
 * "Download scene" follow the "Hidden lines" checkbox. The page also opens in the edit view: "預覽" released, the
 * observer pane shown (D80), whatever an earlier visit chose.
 *
 * D93: the `labels` layer alone starts "auto": until the user toggles its checkbox, each scene load checks it iff the
 * loaded document's label count is at most {@link LABELS_AUTO_MAX} ({@link auto_labels}; the count is read from the
 * writer's SVG text, {@link svg_label_count}). The first user toggle ends auto for the page session; from then on the
 * user's choice is kept across loads like every other layer's.
 *
 * D94: the observer pane's 視線 checkbox (not a layer; observer-only) has the same kind of auto state: until the user
 * toggles it, each scene load checks it iff the focus object has at most {@link RAYS_AUTO_MAX} vertices
 * ({@link auto_rays}), decided from the first ray points of the new scene.
 */

/** The layer that starts unchecked (and its "作圖線" mirror). */
export const LAYERS_OFF_AT_START: readonly string[] = ["construction"];

/** The toggle state of the page. */
export interface Toggles {
  /** The checked layer ids. */
  layers: Set<string>;
  /** "Hidden lines" (`compose`'s `hidden_lines`; the "Hidden style" select is enabled iff it is checked). */
  hidden_lines: boolean;
  /** "3D view": with it off the three.js canvas is hidden and not rendered. */
  view3d: boolean;
  /** "預覽" (D80): pressed hides the observer pane and the drawing pane takes the full width. */
  preview: boolean;
}

/** The toggles at page start: every layer but `construction` checked, hidden lines on, the 3D view off, not previewing
 * (the observer pane shown). */
export function initial_toggles(layer_ids: readonly string[]): Toggles {
  return { layers: new Set(layer_ids.filter((id) => !LAYERS_OFF_AT_START.includes(id))), hidden_lines: true, view3d: false, preview: false };
}

/**
 * D93: the largest label count of a document whose `labels` layer an auto load leaves checked. Measured with the TS
 * port at the scene camera: the bundled examples have 16–32 labels (`basic` 16, `wall_and_ground` 17, the expanded
 * `mesh_demo` 18, `two_lights` 32), the conformance cases at most 121 (`arc_base_level_spiral_floor`), and the 19-mesh
 * character scene 4 618, whose figure they hide.
 */
export const LABELS_AUTO_MAX = 200;

/** D93: whether an auto load checks the `labels` layer for a document of `count` labels. */
export function auto_labels(count: number): boolean {
  return count <= LABELS_AUTO_MAX;
}

/** D93: the drawing pane's one-line notice when an auto load leaves the labels off. */
export function labels_auto_notice(count: number): string {
  return `標籤很多（${count} 個），預設隱藏；可在「作圖圖層與顯示」打開。`;
}

/**
 * The bounds of the writer's `<g id="ID" …>…</g>` group in `svg` (the writer escapes `<` in every text and id, a layer
 * group holds no nested `<g>`, and no other group's id is exactly a layer id): `start` at its `<g`, `head_end` at the
 * `>` ending its start tag, `end` just past its `</g>` (just past the `/>` of an empty group; the text's length when
 * unterminated), `empty` for a self-closed group. Null when the SVG has no such group. A string scan, no DOM.
 */
function group_bounds(svg: string, id: string): { start: number; head_end: number; end: number; empty: boolean } | null {
  const start = svg.indexOf(`<g id="${id}"`);
  if (start < 0) return null;
  const head_end = svg.indexOf(">", start);
  if (head_end < 0) return { start, head_end: svg.length, end: svg.length, empty: true };
  if (svg[head_end - 1] === "/") return { start, head_end, end: head_end + 1, empty: true };
  const close = svg.indexOf("</g>", head_end);
  return { start, head_end, end: close < 0 ? svg.length : close + 4, empty: false };
}

/**
 * D93: the number of label texts in the writer's SVG text: the `<text>` elements of its `<g id="labels" …>` group, or
 * null when the SVG has no `labels` group (an `<img>` subset without that layer). An empty group
 * (`<g id="labels" …/>`) counts 0. A string scan, no DOM.
 */
export function svg_label_count(svg: string): number | null {
  const g = group_bounds(svg, "labels");
  if (g === null) return null;
  if (g.empty) return 0;
  let n = 0;
  for (let i = svg.indexOf("<text", g.head_end); i >= 0 && i < g.end; i = svg.indexOf("<text", i + 5)) n += 1;
  return n;
}

/**
 * D93: `svg` without the writer's `<g id="ID" …>…</g>` group (and the newline after it), or `svg` itself when it has
 * none. `main.ts` uses it on an `<img>` reply written while the `labels` layer was still checked but shown after it is
 * unchecked (the `<img>` takes no CSS, so it is the text that drops the layer); no render of its own.
 */
export function svg_without_group(svg: string, id: string): string {
  const g = group_bounds(svg, id);
  if (g === null) return svg;
  const end = svg[g.end] === "\n" ? g.end + 1 : g.end;
  return svg.slice(0, g.start) + svg.slice(end);
}

/**
 * D94: the largest focus-object vertex count (`observer.ts::vertex_ray_points(...).P.length`, the vertices
 * `<obj>.v<k>` of `scene.objects[0]`) whose 視線 rays an auto load leaves checked. Measured with the TS port: the
 * bundled examples have 0–10 (`basic` 8, the expanded `mesh_demo` 10, `curved_demo` 0), the 19-mesh character scene 120
 * (its focus object, the headband), a synthetic subdivided mesh hundreds. Conformance cases (test geometry) go either
 * way: at most 32 stay on, `multilight_mesh_fallback_shared_edges` (81) and the three `arc_base_level_spiral_*` (112)
 * go off, whose rays clutter the view as well.
 */
export const RAYS_AUTO_MAX = 64;

/** D94: whether an auto load checks the observer's 視線 rays for a focus object of `vertex_count` vertices. */
export function auto_rays(vertex_count: number): boolean {
  return vertex_count <= RAYS_AUTO_MAX;
}

/** D94: the observer pane's hint when an auto load leaves the 視線 rays off. */
export function rays_auto_notice(vertex_count: number): string {
  return `頂點很多（${vertex_count} 個），視線預設隱藏；可勾選「視線」打開。`;
}
