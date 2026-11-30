# castplane 網頁 UI：設計系統定稿（v4）與頁面結構

對照用的示範頁：`castplane-design-demo-v4.html`（同資料夾）。本文件是交給實作者的規格；數值以本文件為準。與 v3 規格的差別：線變少變淡、圓角放大、色系收斂到一個暖褐、影子減輕。頁面結構（第 2 節）的版面不變，只有樣式數值跟著更新。

## 1. 設計系統

### 1.1 概念

一張貼在桌上的紙。紙是燕麥白，面板只有一圈很淡的邊和一道淺淺的紙影；只有能按的東西才有清楚的細線。顏色只用一個暖褐色系，圓角放大，讓眼睛可以休息。不用漸層、不用模糊影、不用高飽和色。

### 1.2 色彩

| 代號 | 色值 | 用途 |
| --- | --- | --- |
| `--bg` | `#F8F5EF` | 頁面底、內部卡片底 |
| `--desk` | `#F1ECE4` | 凹槽（兩個視窗的底） |
| `--card` | `#FFFDF9` | 面板、按鈕 |
| `--paper` | `#FFFFFF` | 作圖紙、文字輸入框 |
| `--ink` | `#4A4340` | 文字 |
| `--primary` | `#6B5D54` | 主要按鈕底、滑桿已填段（白字對比 6.33:1） |
| `--primary-hover` | `#7A6C62` | 主要按鈕懸停底（白字對比 5.06:1） |
| `--text-2` | `#6E635D` | 次要文字（在 `--desk` 上 4.95:1） |
| `--soft-c` | `#DDD3C8` | 面板、凹槽、內部卡片、作圖紙的 1px 邊 |
| `--line-c` | `#9A8B7E` | 控制項（按鈕、輸入框、選單、切換鈕）的 1px 邊 |
| `--on-line` | `#8C7B6B` | 切換鈕「開」的邊 |
| `--shade` | `#E9E1D7` | 面板的實心影 |
| `--shade-ctl` | `#DED4C8` | 按鈕、輸入框、滑桿圓鈕的實心影 |
| `--hover` | `#F5EFE6` | 懸停底色 |
| `--accent` | `#6F6699` | 只用於鍵盤對焦框與 `#readouts .delta` |
| `--accent-tint` | `#F1E7D8` | 切換鈕「開」的底（ink 字對比 7.92:1） |
| `--lamp` | `#E2BE84` | 只用在切換鈕「開」的小圓點 |
| `--warn` / `--warn-bg` | `#A8562F` / `#FBEFE6` | 警告字與線／底（4.61:1） |
| `--err` / `--err-bg` | `#B4474F` / `#FBECEC` | 錯誤字與線／底（4.63:1） |
| `--hair` | `rgb(125 104 92 / .3)` | 表格列線、滑桿未填段、切換鈕「關」的空心圈 |

注意：`--line-c` 在 `--card` 上是 3.25:1，剛過非文字元件的 3:1；在 `--desk` 上只有 2.80:1。所以按鈕、輸入框、選單、切換鈕必須放在 `--card`、`--paper` 或 `--bg` 之上，不要直接放在 `--desk` 凹槽裡（`#preview` 除外，見 2.4，它的底是 `--card`）。不得再把 `--line-c` 調淡。

three.js 畫面裡的操作色（橘環、藍箭頭、紅綠藍轉動環、`.obs-label-*` 的字色）這一輪不動。

### 1.3 字體

| 角色 | 字體 | 規格 |
| --- | --- | --- |
| 品牌 | Huninn（jf open 粉圓） | 20 / 1.2，400，字距 0.06em |
| 區塊標題 | Huninn | 15 / 1.4，400，字距 0.06em |
| 內文 | PingFang TC、Noto Sans TC、Microsoft JhengHei | 13 / 1.5，400 |
| 標籤 | 同內文 | 13 / 1.5，500 |
| 輔助文字 | 同內文 | 12 / 1.5，色 `--text-2` |
| 數值 | Nunito | 13，500，`tabular-nums` |
| 方程式、代碼 | `ui-monospace` 系列 | 12.5 |

Huninn 與 Nunito 從 Google Fonts 載入，`font-display: swap`。載不到時退回內文字體，版面不得因此改變高度。

### 1.4 形狀與間距

- 圓角：面板 14；內部卡片、按鈕、輸入框、選單 10；切換鈕與膠囊 999；作圖紙 2。
- 描邊：面板、凹槽、內部卡片、作圖紙用 `1px solid var(--soft-c)`；控制項用 `1px solid var(--line-c)`。
- 間距階：4、8、12、16、24、32。面板內距 16（手機 12），面板之間 16。

### 1.5 陰影（全部零模糊）

| 代號 | 值 | 用在 |
| --- | --- | --- |
| `--sh-panel` | `3px 4px 0 var(--shade)` | 面板、作圖紙 |
| `--sh-btn` | `1px 2px 0 var(--shade-ctl)` | 按鈕、輸入框、選單 |
| `--sh-thumb` | `1px 2px 0 var(--shade-ctl)` | 滑桿圓鈕 |
| 切換鈕 | 無影 | 切換鈕與膠囊（開、關都沒有） |
| `--sh-well` | `inset 3px 4px 0 rgb(125 104 92 / .07)` | 凹槽 |

### 1.6 元件狀態

| 元件 | 一般 | 懸停 | 按下 | 停用 |
| --- | --- | --- | --- | --- |
| 主要按鈕 | 底與邊 `--primary`、白字、`--sh-btn` | 底 `--primary-hover`，不位移 | 位移 (1px, 2px)、無影 | 不透明度 0.5、無影 |
| 次要按鈕 | 底 `--card`、邊 `--line-c`、`--sh-btn` | 底 `--hover` | 位移 (1px, 2px)、無影 | 不透明度 0.5、無影 |
| 切換鈕（關） | 底 `--card`、邊 `--line-c`、空心 `--hair` 圈、無影 | 底 `--hover` | 同「開」 | — |
| 切換鈕（開） | 底 `--accent-tint`、邊 `--on-line`、`--lamp` 圓點、無影 | 不變 | — | — |
| 輸入框、選單 | 底 `--paper`／`--card`、邊 `--line-c`、`--sh-btn` | 底 `--hover` | — | — |
| 輸入錯誤（`.bad`） | 邊與字 `--err`、底 `--err-bg` | — | — | — |

- 對焦一律 `outline: 2px solid var(--accent); outline-offset: 2px`，只用 `:focus-visible`。
- 過場 120ms，只動 `transform`、`box-shadow`、`background-color`、`border-color`。`prefers-reduced-motion` 時取消位移。
- 按鈕最小高度 34px，切換鈕 30px，膠囊 28px。手機上可點區域至少 40px 高。
- 滑桿：軌道 4px，已填段 `--primary`，未填段 `--hair`；圓鈕 18px，底 `--card`、邊 `--line-c`、`--sh-thumb`。

## 2. 頁面結構

實作範圍是 `web/src/style.css` 與 `web/index.html`。所有既有的 `id` 與 `main.ts` 用到的 class 都保留；只加包裝用的 class，不改 DOM 順序，除非下面寫明。

### 2.1 整體骨架

- `body` 維持滿版高度的直向 flex，底色 `--bg`，四周留 16px，區塊之間 16px。右側與下側各多留 3px、4px 給面板的影子，避免被裁掉。
- 第一列是工具列面板。
- 第二列 `#main`：左邊 `#work`（可伸縮），右邊 `#side` 固定 340px。
- `#work` 內：上方 `#panes`（兩個凹槽並排，各佔一半，間距 16px），下方 `#controls` 面板。
- 小於 880px：`#panes` 上下排（旁觀在上），`#main` 也改上下排，`#side` 變滿寬、排在最後，頁面改成可直向捲動，兩個視窗各給固定高度（約 `min(60vh, 420px)`）。

### 2.2 工具列 `#toolbar`

面板樣式（`--card`、`--soft-c` 邊、`--sh-panel`、圓角 14），內距 12px 16px，`flex-wrap`，群組間距 12px 24px。允許折行；下載群組掉到第二行可以接受。

由左到右分成這幾組：

| 群組 | 內容 | 樣式 |
| --- | --- | --- |
| 品牌 | `castplane` | 品牌字 |
| 平面 | 標籤、`#equation`、`#equation-apply`、`#quick-equations`、`#equation-error` | 輸入框用等寬字；「套用」是主要按鈕；快速式是膠囊；錯誤訊息用 `--err` 的 12px 字 |
| 編輯 | `#undo`、`#reset`、`#observer-frame` | 次要按鈕 |
| 場景 | `#examples`、`#file` | 選單；檔案輸入包成次要按鈕外觀（`label.file` 當按鈕，原生 `input` 視覺隱藏但保留鍵盤對焦） |
| 圖層 | `#layers`、`#hidden-lines`、`#hidden-style`、`#view3d` | 勾選框一律做成切換鈕外觀（見 2.6） |
| 匯出 | `#dl-svg`、`#dl-json`、`#dl-scene`、`#copy-camera` | 次要按鈕 |

文案改成繁體中文：Example → 範例；Open scene JSON → 開啟場景；Hidden lines → 隱藏線；Hidden style → 隱藏線樣式（dashed → 虛線，omit → 省略；`value` 不變）；3D view → 3D 檢視；Download SVG → 下載 SVG；Download JSON → 下載 JSON；Download scene (current camera) → 下載場景（目前相機）；Copy camera block → 複製相機設定。

### 2.3 旁觀視角 `#observer`

- 凹槽樣式：底 `--desk`、`--soft-c` 邊、圓角 14、`--sh-well`。拿掉原本的 `border-right`。
- 畫布仍然鋪滿整個凹槽。inset 影畫在畫布上方的偽元素上，`pointer-events: none`。
- `.obs-hint` 留在左下，12px、`--text-2`，底下加一層 `--desk` 的 85% 半透明底與 6px 圓角，避免壓在線上看不清。文字超過兩行時截斷。
- `.obs-label` 的字色與 `text-shadow` 不動；只把字體換成內文字體、字重 500。

### 2.4 作圖畫面 `#viewport`

- 同樣是凹槽樣式。
- `#stage` 是作圖紙：底 `--paper`、圓角 2，邊與影子都用 `box-shadow` 做（`0 0 0 1px var(--soft-c), 3px 4px 0 1px var(--shade)`），不用 `border`，因為 `#stage` 的尺寸由程式設定，加邊框會改變畫布大小。
- `#preview` 維持絕對定位在右上角（切換鈕樣式；按下時為「開」的樣式；底色用 `--card`）。實作前先讀 `main.ts` 裡計算 `#stage` 尺寸的程式：如果它用 `#viewport` 的可用高度，就在 `#viewport` 上方保留 44px 的內距，讓按鈕不壓在紙上；如果改內距會影響尺寸計算而需要改 TypeScript，就保持現狀並回報。
- `#viewport.dragover`：外框改 `3px dashed var(--accent)`，`outline-offset: -8px`。
- `#pane-loading`：`--card` 底、`--soft-c` 邊、圓角 10、`--sh-btn`、12px `--text-2` 字；轉圈用 `--hair` 與 `--primary`。延遲 150ms、`contain`、絕對定位這些行為全部保留。
- `#drop-hint` 文案改成「把場景 JSON 檔拖到這裡，或從上方選一個範例。」，12px、`--text-2`。

### 2.5 控制列 `#controls`

面板樣式，內距 16px，三欄 `flex-wrap`，欄距 24px。

| 欄 | 內容 | 樣式 |
| --- | --- | --- |
| 讀數 `#readouts` | 多行數值 | Nunito 12px、`white-space: pre`、最小寬 300px；放在 `--bg` 底的內部卡片裡（`--soft-c` 邊、圓角 10、內距 8px 12px）；`.delta` 用 `--accent` |
| 相機 `.ctl-col`（第一個） | 切換鈕列、滑桿列、六個視角鈕 `#views`、`#notices` | 切換鈕見 2.6；滑桿寬 140px，數值用 Nunito，`output` 最小寬 4.5em；視角鈕是次要按鈕，最小寬 36px；`#notices` 用 `--warn` 的 12px 字，保留 `min-height` |
| 物體 `#obj-panel` | 選單、rx／ry／rz、三個按鈕、四行狀態 | 整欄包成內部卡片（`--bg` 底、`--soft-c` 邊、圓角 10、內距 12px）；角度輸入寬 64px、Nunito；「套用」是主要按鈕；`#obj-selected`、`#obj-centre`、`#obj-limit`、`#obj-notice` 維持固定行高 `1.4em` 與單行截斷，不得改變高度；`.bad` 用 `--err` |

### 2.6 勾選框做成切換鈕

`label.group` 內含 `input[type=checkbox]` 的地方（吸附、作圖線、視線、板子、鎖水平、隱藏線、3D 檢視、`#layers` 的圖層）都用同一種做法：

- 不改 DOM、不改 `main.ts`。原生勾選框用 `appearance: none` 畫成 8px 的圓點（關：空心 `--hair` 圈；開：`--lamp` 實心加 1px `--line-c` 圈）。
- 外層 `label` 用 `:has(input:checked)` 套「開」的樣式，用 `:has(input:focus-visible)` 畫對焦框。
- `#layers` 的 `label` 由程式產生，選擇器寫成 `#layers label`。

### 2.7 側欄 `#side`

面板樣式，寬 340px，內距 16px，內容可直向捲動。

- 加一個標題「狀態」（`h2`，區塊標題字）放在 `#status` 之前；原本的 `Warnings` 改成「警告」。
- `#status`：Nunito 12px、`white-space: pre-wrap`；初始文字 `no scene` 改成「尚未載入場景」（先確認 `main.ts` 沒有比對這個字串）。
- `#error`：`--err-bg` 底、`1px` `--err` 邊、圓角 10、內距 8px 12px、`--err` 字。
- `#warnings`：表頭改成「代碼／物體／說明」，12px；表頭用 `--text-2` 與 1px `--line-c` 底線；列線用 `--hair`；第一欄等寬字。
- `.help`：輔助文字樣式，與表格之間留 16px。

### 2.8 驗收

- `npm run -w web build` 通過，`npm test` 通過。
- 用 Playwright 在 1440×900 與 390×844 各截一張圖，確認沒有橫向捲動、面板影子沒有被裁掉。
- 選取一個物體前後，`#controls` 的高度相同（量 `getBoundingClientRect().height`）。
- 載入範例後，`#stage` 的寬高與改樣式前相同（同一個視窗尺寸下比較），除非 2.4 的內距方案生效；那種情況要回報新舊數值。
- 鍵盤 Tab 能走過所有控制項，每一個都看得到對焦框。
- 對比檢查：主要按鈕白字 ≥ 4.5:1；`--text-2` 在 `--desk` 上 ≥ 4.5:1；控制項描邊在其底色上 ≥ 3:1。
