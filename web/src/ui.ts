/**
 * The page's controls and panels (contract §5.4.10; M10 §5.7.9): element lookup by id, the layer checkboxes, the
 * examples menu, the plane-mode controls (focal / D / roll sliders, equation field, views, readouts), the error panel,
 * the warnings table, the status line and the file save. No application state lives here; `main.ts` owns the state
 * and passes it in.
 */

import { SceneError } from "castplane";
import type { CameraRecord, GeometryDocument, Scene } from "castplane";

import type { DocSummary } from "./doc_summary.js";
import type { DownloadFile } from "./download.js";
import { slider_from_focal } from "./orbit.js";
import type { OverlayMode } from "./overlay.js";
import type { RigState } from "./rig.js";

/** The element with id `id` (throws if missing). */
export const $ = <T extends HTMLElement>(id: string): T => {
  const el = document.getElementById(id);
  if (el === null) throw new Error(`missing #${id}`);
  return el as T;
};

/** The elements of `index.html` the UI reads or writes. */
export interface Controls {
  viewport: HTMLElement;
  stage: HTMLDivElement;
  /** D92: the drawing pane's loading indicator (`loading.ts`). */
  paneLoading: HTMLElement;
  canvas: HTMLCanvasElement;
  examplesSelect: HTMLSelectElement;
  fileInput: HTMLInputElement;
  /** The loaded scene file's name next to 開啟場景… (hidden unless the scene came from a picked or dropped file). */
  fileName: HTMLElement;
  focalInput: HTMLInputElement;
  focalOut: HTMLOutputElement;
  rollInput: HTMLInputElement;
  rollOut: HTMLOutputElement;
  /** M10 (contract §5.7.9): the D slider, the plane-mode checkboxes, the pivot selector, the views, the equation field,
   * undo, the readouts and the notices. */
  distInput: HTMLInputElement;
  distOut: HTMLOutputElement;
  snap: HTMLInputElement;
  construction: HTMLInputElement;
  lockLevel: HTMLInputElement;
  pivotMode: HTMLSelectElement;
  views: HTMLDivElement;
  equation: HTMLInputElement;
  equationApply: HTMLButtonElement;
  equationError: HTMLSpanElement;
  quickEquations: HTMLSpanElement;
  undo: HTMLButtonElement;
  reset: HTMLButtonElement;
  readouts: HTMLDivElement;
  notices: HTMLDivElement;
  layersBox: HTMLSpanElement;
  view3d: HTMLInputElement;
  hiddenLines: HTMLInputElement;
  hiddenStyle: HTMLSelectElement;
  statusLine: HTMLDivElement;
  errorPanel: HTMLDivElement;
  warningsBody: HTMLTableSectionElement;
  /** M9 (contract §5.6.3): the observer pane and its controls; the "預覽" button hides them (D80). */
  panes: HTMLDivElement;
  preview: HTMLButtonElement;
  observerControls: HTMLSpanElement;
  observerFrame: HTMLButtonElement;
  observerRays: HTMLInputElement;
  /** D83 (contract §5.6 note): the left pane's 「板子」 checkbox (hides the observer's board group and its labels). */
  observerBoard: HTMLInputElement;
  observerPane: HTMLElement;
  observerCanvas: HTMLCanvasElement;
  observerLabels: HTMLDivElement;
  /** M11 (contract §5.8.4; D83: modeless, no toggle): the panel's 物體 section. */
  objectSelect: HTMLSelectElement;
  objectFields: [HTMLInputElement, HTMLInputElement, HTMLInputElement];
  objectApply: HTMLButtonElement;
  objectRestore: HTMLButtonElement;
  objectGround: HTMLButtonElement;
  objectCentre: HTMLDivElement;
  /** D86: the joint-limit line (a part with a resolved limit; the refusal of a 套用 in red). */
  objectLimit: HTMLDivElement;
  objectNotice: HTMLDivElement;
  /** D84: the line naming the selection (whole group or part). */
  objectSelected: HTMLDivElement;
}

export function controls(): Controls {
  return {
    viewport: $<HTMLElement>("viewport"),
    stage: $<HTMLDivElement>("stage"),
    paneLoading: $<HTMLElement>("pane-loading"),
    canvas: $<HTMLCanvasElement>("gl"),
    examplesSelect: $<HTMLSelectElement>("examples"),
    fileInput: $<HTMLInputElement>("file"),
    fileName: $<HTMLElement>("file-name"),
    focalInput: $<HTMLInputElement>("focal"),
    focalOut: $<HTMLOutputElement>("focal-out"),
    rollInput: $<HTMLInputElement>("roll"),
    rollOut: $<HTMLOutputElement>("roll-out"),
    distInput: $<HTMLInputElement>("dist"),
    distOut: $<HTMLOutputElement>("dist-out"),
    snap: $<HTMLInputElement>("snap"),
    construction: $<HTMLInputElement>("construction-lines"),
    lockLevel: $<HTMLInputElement>("lock-level"),
    pivotMode: $<HTMLSelectElement>("pivot-mode"),
    views: $<HTMLDivElement>("views"),
    equation: $<HTMLInputElement>("equation"),
    equationApply: $<HTMLButtonElement>("equation-apply"),
    equationError: $<HTMLSpanElement>("equation-error"),
    quickEquations: $<HTMLSpanElement>("quick-equations"),
    undo: $<HTMLButtonElement>("undo"),
    reset: $<HTMLButtonElement>("reset"),
    readouts: $<HTMLDivElement>("readouts"),
    notices: $<HTMLDivElement>("notices"),
    layersBox: $<HTMLSpanElement>("layers"),
    view3d: $<HTMLInputElement>("view3d"),
    hiddenLines: $<HTMLInputElement>("hidden-lines"),
    hiddenStyle: $<HTMLSelectElement>("hidden-style"),
    statusLine: $<HTMLDivElement>("status"),
    errorPanel: $<HTMLDivElement>("error"),
    warningsBody: $<HTMLTableElement>("warnings").tBodies[0]!,
    panes: $<HTMLDivElement>("panes"),
    preview: $<HTMLButtonElement>("preview"),
    observerControls: $<HTMLSpanElement>("observer-controls"),
    observerFrame: $<HTMLButtonElement>("observer-frame"),
    observerRays: $<HTMLInputElement>("observer-rays"),
    observerBoard: $<HTMLInputElement>("observer-board"),
    observerPane: $<HTMLElement>("observer"),
    observerCanvas: $<HTMLCanvasElement>("obs-gl"),
    observerLabels: $<HTMLDivElement>("obs-labels"),
    objectSelect: $<HTMLSelectElement>("obj-select"),
    objectFields: [$<HTMLInputElement>("obj-rx"), $<HTMLInputElement>("obj-ry"), $<HTMLInputElement>("obj-rz")],
    objectApply: $<HTMLButtonElement>("obj-apply"),
    objectRestore: $<HTMLButtonElement>("obj-restore"),
    objectGround: $<HTMLButtonElement>("obj-ground"),
    objectCentre: $<HTMLDivElement>("obj-centre"),
    objectLimit: $<HTMLDivElement>("obj-limit"),
    objectNotice: $<HTMLDivElement>("obj-notice"),
    objectSelected: $<HTMLDivElement>("obj-selected"),
  };
}

/** M11: the object dropdown — "—" (none) and one `<option>` per object id (replacing the previous scene's). D84: first
 * one `<option>` per group of `groups` (value and label given, e.g. `group.<name>` and 「<name>（整組，n 個部件）」), then
 * the objects. Labels are set with `textContent` only (group names come from the scene file). */
export function fill_object_select(select: HTMLSelectElement, ids: readonly string[],
  groups: readonly { value: string; label: string }[] = []): void {
  const option = (value: string, label: string): HTMLOptionElement => {
    const opt = document.createElement("option");
    opt.value = value;
    opt.textContent = label;
    return opt;
  };
  select.replaceChildren(option("", "—"), ...groups.map((g) => option(g.value, g.label)), ...ids.map((id) => option(id, id)));
}

/** M11: the pivot readout of the panel (`c_w`, 3 decimals). D85: `joint` (the pivot is a part's world joint) gives
 * 「關節 j_w = (x, y, z) m」 instead of 「中心 c_w = …」. */
export function object_centre_text(c: readonly number[] | null, joint = false): string {
  if (c === null) return "";
  const f3 = (x: number) => {
    const t = x.toFixed(3);
    return t === "-0.000" ? "0.000" : t;
  };
  return `${joint ? "關節 j_w" : "中心 c_w"} = (${c.map(f3).join(", ")}) m`;
}

const layerLabels: Readonly<Record<string, string>> = {
  horizon: "地平線",
  objects: "物體輪廓",
  form_shadow: "形體陰影",
  cast_shadow: "投射陰影",
  construction: "作圖線",
  labels: "標籤",
};

/** One checkbox per layer id in `box` (`data-layer` = id), checked iff the id is in `checked` (the page's initial
 * toggles, `toggles.ts`); `on_change(id, checked)` on each toggle. */
export function build_layer_boxes(
  box: HTMLElement, ids: readonly string[], checked: ReadonlySet<string>, on_change: (id: string, checked: boolean) => void,
): Map<string, HTMLInputElement> {
  const boxes = new Map<string, HTMLInputElement>();
  for (const id of ids) {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = checked.has(id);
    input.dataset["layer"] = id;
    input.addEventListener("change", () => on_change(id, input.checked));
    label.append(input, document.createTextNode(layerLabels[id] ?? id));
    box.append(label);
    boxes.set(id, input);
  }
  return boxes;
}

/** Append one `<option>` per name to the examples menu. */
export function fill_examples(select: HTMLSelectElement, names: readonly string[]): void {
  for (const name of names) {
    const opt = document.createElement("option");
    opt.value = name;
    opt.textContent = name;
    select.append(opt);
  }
}

// ---------------------------------------------------------------------------- errors
export function set_error_panel(panel: HTMLElement, message: string | null): void {
  panel.hidden = message === null;
  panel.textContent = message ?? "";
}

export function describe_error(e: unknown): string {
  if (e instanceof SceneError) return `SceneError\nfield: ${e.field === "" ? "(document)" : e.field}\n${e.detail}`;
  return e instanceof Error ? `${e.name}: ${e.message}` : String(e);
}

// ---------------------------------------------------------------------------- sliders and readouts
export function focal_text(focal_mm: number): string {
  return `${focal_mm.toFixed(1)} mm`;
}

export function dist_text(D: number): string {
  return `${D.toFixed(2)} m`;
}

export function roll_text(roll_deg: number): string {
  return `${roll_deg.toFixed(1)}°`;
}

/** Set the focal, D and roll sliders and their outputs, and the lock checkbox, from the rig (§5.7.8 item 13: undo and
 * reset re-sync them). A slider being dragged keeps its thumb (the clamped value shows in its output) unless `force`
 * (a slider's `change` at the end of its drag: the thumb goes to the clamped value). */
export function set_rig_controls(c: Controls, rig: RigState, force = false): void {
  const active = force ? null : document.activeElement;
  if (active !== c.focalInput) c.focalInput.value = String(slider_from_focal(rig.focal));
  c.focalOut.value = focal_text(rig.focal);
  if (active !== c.distInput) c.distInput.value = String(rig.D);
  c.distOut.value = dist_text(rig.D);
  if (active !== c.rollInput) c.rollInput.value = String(rig.roll_deg);
  c.rollOut.value = roll_text(rig.roll_deg);
  c.lockLevel.checked = rig.up === null;
}

/** Replace the children of `box` by one `<div>` per line (only when the text changed). */
export function set_lines(box: HTMLElement, lines: readonly string[]): void {
  const text = lines.join("\n");
  if (box.dataset["text"] === text) return;
  box.dataset["text"] = text;
  box.replaceChildren(...lines.map((l) => {
    const d = document.createElement("div");
    d.textContent = l;
    return d;
  }));
}

/** One button per quick equation (`data-eq` = its text). */
export function fill_quick_equations(box: HTMLElement, texts: readonly string[]): void {
  for (const t of texts) {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset["eq"] = t;
    b.textContent = t.replace("-", "−");
    box.append(b);
  }
}

// ---------------------------------------------------------------------------- downloads
/** Save `file` through a temporary `<a download>` (the blob URL is revoked a second later). */
export function save(file: DownloadFile): void {
  const url = URL.createObjectURL(new Blob([file.text], { type: file.type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = file.filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---------------------------------------------------------------------------- status and warnings
export { ray_count, umbra_count } from "./doc_summary.js";

/** The suffix of the status line's second line while a resting frame's hidden lines / umbra are still being computed
 * (the core worker's two-phase render: the quick document is shown, the final one is pending). */
export const PENDING_SUFFIX = "（隱藏線計算中）";

/** The status line of a rendered frame; `obs_ms` (the observer's per-frame cost, §5.6.3) only while the observer pane is shown (not 預覽).
 * The camera line reads the record of the rendered block (`C`, `forward`) and its form. `summary`: the document's counts
 * (`doc_summary.ts::doc_summary_of`); `pending`: the resting frame's final document is still being computed. */
export function status_text(
  sceneName: string, timings: { stage_a_ms: number; core_ms: number; dom_ms: number }, mode: OverlayMode,
  summary: DocSummary, scene: Scene, rec: CameraRecord, focal_mm: number, form: string, obs_ms: number | null = null,
  pending = false,
): string {
  return `${sceneName}: stage A ${timings.stage_a_ms.toFixed(1)} ms (cached)\n` +
    `core ms ${timings.core_ms.toFixed(1)} · dom ms ${timings.dom_ms.toFixed(1)}` +
    (obs_ms === null ? "" : ` · obs ms ${obs_ms.toFixed(1)}`) + ` · overlay ${mode}` + (pending ? PENDING_SUFFIX : "") + "\n" +
    `points ${summary.points} · edges ${summary.edges} · rays ${summary.rays}` +
    (summary.umbra_pieces !== null ? ` · umbra pieces ${summary.umbra_pieces}` : "") + "\n" +
    `lights ${scene.lights.map((l) => l.id).join(", ")} · receivers ${scene.receivers.map((r) => r.id).join(", ")}\n` +
    `camera (${form}) at (${rec.C.map((x) => x.toFixed(2)).join(", ")}) looking (${rec.forward.map((x) => x.toFixed(3)).join(", ")}), ` +
    `f ${focal_mm.toFixed(1)} mm`;
}

/** The warnings table (`code`, `ids`, `message`); rebuilt only when the warnings change. */
export class WarningsTable {
  private last = "";

  constructor(private readonly body: HTMLTableSectionElement) {}

  update(doc: GeometryDocument): void {
    this.update_list(doc.warnings);
  }

  /** The table of `warnings` (a document's `warnings`, e.g. from the core worker's reply). */
  update_list(warnings: readonly GeometryDocument["warnings"][number][]): void {
    const key = JSON.stringify(warnings);
    if (key === this.last) return;
    this.last = key;
    this.body.replaceChildren(
      ...warnings.map((w) => {
        const tr = document.createElement("tr");
        for (const text of [w.code, w.ids.join(", "), w.message]) {
          const td = document.createElement("td");
          td.textContent = text;
          tr.append(td);
        }
        return tr;
      }),
    );
    if (warnings.length === 0) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 3;
      td.textContent = "無警告";
      tr.append(td);
      this.body.append(tr);
    }
  }
}
