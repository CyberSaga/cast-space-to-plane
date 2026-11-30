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
 * D93: the number of label texts in the writer's SVG text: the `<text>` elements of its `<g id="labels" …>` group (the
 * writer escapes `<` in every text and id, and no other group's id is exactly `labels`), or null when the SVG has no
 * `labels` group (an `<img>` subset without that layer). An empty group (`<g id="labels" …/>`) counts 0. A string
 * scan, no DOM.
 */
export function svg_label_count(svg: string): number | null {
  const start = svg.indexOf('<g id="labels"');
  if (start < 0) return null;
  const head_end = svg.indexOf(">", start);
  if (head_end < 0 || svg[head_end - 1] === "/") return 0;
  const end = svg.indexOf("</g>", head_end);
  let n = 0;
  for (let i = svg.indexOf("<text", head_end); i >= 0 && (end < 0 || i < end); i = svg.indexOf("<text", i + 5)) n += 1;
  return n;
}
