# sound-meter 接手紀錄

## v016 Wave 3 `R114` 儲存鍵遷移與基準 Lint 修繕（2026-12-27）

- **版號與內容**：`v015` → `v016`，重建 `offline.html`。`app.js` 由舊 `webSoundMeter.*` 遷至 `sound-meter.language`、`sound-meter.offset`、`sound-meter.meta`（保留資料夾／Repo／Pages 網址不搬站）；`tools/history.mjs` 未來封存前綴改為 `archive:sound-meter:<ver>:`（既有 `history/*.html` 唯讀不動，`tools/history.test.mjs` 相容舊／新前綴）；`style.css` 新增 `[hidden] { display: none !important; }`。

## v015 Wave3 產品評審 Top 3 修繕（2026-12-26）

- **版號與離線重建**：依 [REVIEW.md](REVIEW.md) 評審意見由 `v014` 編至 `v015`（`version.js`），執行 `node tools/offline.mjs` 重建 `offline.html`（維持離線單檔 100% 獨立可用）。
- **Top 1 `#reset` 3 秒 Undo 防線**：`index.html`、`style.css`、`app.js` 新增底部浮動 `#undoToast`（3 秒自動淡出，零擠動主版面）。點擊 `#reset` 清除統計時暫存上一份 `meter` 實例，3 秒內點擊「復原（Undo）」即可完整救回先前的 `Average`、`Max`、`Time`（測量中亦自動銜接 `meter.resume()`），杜絕單手誤觸清統計；同步補齊 18 語系 `cleared`、`undo` 鍵值，離線單檔同享。
- **Top 2 「？」說明視窗減負與收斂**：`index.html` 將 `#update`、`browserUpdates`、`#updateStatus`、`#offline`、`downloadHelp` 與 `iPhone / iPad`、`Android` 安裝步驟收進 `<details id="installGuide">`（18 語系 `installTitle`；已安裝主畫面模式自動展開以利更新）；`style.css` 改以 `@media (hover: hover) and (pointer: fine)` 僅在桌面顯示 `Ctrl+S · ⌘S` 鍵帽徽章；`site.js` 將頁面瀏覽小字移至 `dialog footer` 並移除突兀的 `· GoatCounter` 技術供應商字樣。
- **Top 3 儀表體感與快捷鍵升級**：`style.css` 將 `#needle` 過渡由 `.14s linear` 調整為 `.08s ease-out` 減少雙重阻尼感，並鎖定 `#status` 最小高度為 `3.2em` 防長語系折行微跳；`.dial` SVG 新增隨 `Max` 角度移動的紅色倒三角峰值駐留標記 `#peakMarker`（無測量或歸零時隱藏、Undo 復原即時歸位、`prefers-reduced-motion` 同步關閉過渡）；`app.js` 補上全域 `Space` 快捷鍵（非輸入框／非按鈕焦點／未開說明視窗時觸發 `#toggle`）。
- **驗證結果**：`node --check` 全 JS 通過；`node --test tools/verify.mjs` **24/24 通過**（新增 `v015 REVIEW Top 3` 檢核）；`node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs sound-meter` 0 error / 0 warn；`node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs sound-meter` **5/5 gates 通過**。

## v014 R2 規範升級、UI 打磨、OG 預覽卡與 CI（2026-12-25）

- **版號與封存**：依 `webapp-kit` 最新規範（`d6540e5`）由 `v013` 編至 `v014`（`version.js`），重建 `offline.html`（`node tools/offline.mjs`），並以 `node tools/history.mjs 1892dd6f69c31efe7e765002e2a119ea108db7b0` 將 `v013` 封存至 `history/v013.html`（更新 `history/index.json`）。成熟工具無 `Beta` 標記。
- **四層知識庫**：[KNOWLEDGE.md](KNOWLEDGE.md) 升級為四層結構（願景／憲法／真人原話 → 給人看的技術真相與決策依據 → 核心決策與踩坑解法 → 近期收件區），併入 `v013`–`v014` 決策（全文 < 100 行）。
- **防禦性前端與穩健性**：
  - `app.js` 新增 `webSoundMeter.meta`（`schemaVersion: 1`）與安全 `JSON.parse` 降級；讀到損毀 JSON 或異常 `offset`（如非數字）安全回退預設值不白屏，且完整保留既有 `webSoundMeter.language`、`webSoundMeter.offset` 與 `localStorage.getItem/setItem/removeItem(` 隔離相容性。
  - `index.html`、`app.js`、`style.css` 新增全域 `error` / `unhandledrejection` 友善逃生橫幅（`#recovery`），提供 18 語系「重新載入」與「重設設定」自救按鈕（正常載入完全隱藏）。
  - 維持零外部執行期 CDN 依賴（Zero CDN Drift）；`README.md` 同步註記 `schemaVersion` 偏好鍵。
- **系列一致性與 UI／互動打磨**：
  - `style.css` 導入共用 CSS Design Tokens（`--bg`、`--surface`、`--ink`、`--muted`、`--accent`、`--accent-2`、`--line`、`--radius`、`--tap-min: 44px`、`--focus-ring`）、`:focus-visible`、完整 `@media (prefers-reduced-motion: reduce)`（含 `#needle { transition: none !important }`）、`@media (hover: hover)` 桌面微回饋、`dialog` `overscroll-behavior: contain` 與黏頂標題分隔線、`Ctrl+S · ⌘S` 按鍵徽章、頁尾連結 `44px` 觸控高度。
  - **WCAG AA 對比度修正**：`.author-by` `#73726a`（4.28:1）加深為 `#595850`（6.33:1）；`#toggle` 主按鍵白字底色由 `#df683b`→`#ca4f21`（頂部 3.40:1）調整為 `#c54b1d`→`#aa3a11`（4.77–6.32:1），保留暖橘實體硬體質感。
  - **既有樣式 Bug 修正**：`.trim button` 原參照僅定義於 `.actions` 的 `var(--height)` 導致尺寸未定，已改為明確 `52×52px` 圓形微調鈕；錶面 SVG 補上極淡玻璃反光弧（`#sheen`）。
  - **微互動與 R053 分享鍵**：`#share`（維持「？」說明頁頂端、離線單檔省略）加入分享圖示 SVG，回饋 `#shareStatus` 升級為 `<dialog>` 頂層 `position: fixed` 藥丸浮動 Toast（零擠動版面、1.8 秒自動淡出），分享網址將 `/index.html` 正規化為 `/`；補齊 `?` 快捷鍵開說明、`Esc` 關說明、`Ctrl/⌘+S` 下載離線單檔。
  - **Open Graph**：補齊 `og:type`、`og:title`、`og:description`，並於 `<!-- web:head -->` 內補齊 `og:url` 與 `og:image`（離線單檔仍零正式站網址）。
- **GitHub Actions CI**：重構 `tools/preview.mjs` 匯出 `isAllowedPreviewFile` 並保留直接執行相容性；新增 `tools/smoke.mjs`（Silent-on-Pass、支援桌面／手機／離線與 `--url`）與 `.github/workflows/verify.yml`（push `main` 後執行靜態驗證、Playwright 煙霧測試與線上 Pages 巡檢）。
- **驗證結果**：全 `.js`/`.mjs` `node --check` 通過；`node --test tools/verify.mjs` **23/23 通過**（含 `history.test.mjs`、`v013` 封存驗證、R2 靜態基準檢查）；無頭 Edge Playwright 驗證合成音（1 kHz RMS 0.01 → ~60 dB）測量／暫停／歸零、`?` 開說明、`#share` 浮動 Toast（零擠動＋1.8s 自動淡出）、`trim 52×52`、`Esc` 關閉、`localStorage` 重整還原、損毀 JSON 安全修復、`unhandledrejection` 觸發 `#recovery` 並重設清除、桌面 `1280x800`／手機 `390x844`／窄螢幕 `320x568`（`ar` RTL）／橫向 `844x390` 無溢位且頁首無重疊、`prefers-reduced-motion: reduce` 生效、`file://` `offline.html` 正常，除刻意注入的 `synthetic` 拒絕外 0 筆錯誤與失敗請求。
- **待辦與限制**：本輪依協調者規則未修改 `webApps` 公開清單（待協調者統一同步至 `v014`）；先前本機 DNS 對 `peterkuo.github.io` 逾時限制與實機 Safari／Chrome、macOS `⌘S`、18 語系母語校對仍待後續驗收；GitHub Actions `verify.yml` 首次雲端結果待 push 後確認。

## v013 R053 分享鍵、R034 說明分段粗體、R037 清單入口與穩定性修補（2026-12-25）

- **版號與發布**：依 `publishing.md` 由 `v012` 編至 `v013`（`version.js`），重建 `offline.html`（`node tools/offline.mjs`），以 `7fcf09f` 提交功能修補，並經 `node tools/publish.mjs` 封存 `v012` 至 `history/v012.html`（`history/index.json` 更新）、產生發布提交 `c3cc8500620e27aa93d18c67f451139ae2bd3789` 推送至 `origin/main`（`git ls-remote` 已核對相符）。
- **GitHub Pages**：`gh api` 已確認 `c3cc8500620e27aa93d18c67f451139ae2bd3789` 之部署 `8832561805` 為 `built` / `success`（正式網址：`https://peterkuo.github.io/sound-meter/`）。本機 DNS 將 `peterkuo.github.io` 解析至 `202.39.62.156` / `2001:b000:1a0:3505:202:39:62:15d` 並於 HTTPS 連線逾時，故本機尚未完成線上 HTTP 讀回、即時瀏覽器與統計請求實測。
- **清單同步狀態**：
  - **Local 測試清單（`webApps.html`）**：已執行 `node tools/catalog.mjs --refresh`，`sound-meter` 已更新為 `v013`（本機顯示 `live.status` 為「未能核對」，同因上述 DNS 連線逾時）。
  - **公開目錄（`webApps`）**：**待同步**（目前仍為 `v011`）。因本機無法直連 `peterkuo.github.io` 驗收 Pages，且 `webApps` 佇列前方已有 10 筆排隊工作，未繞過驗收強行寫入；待 `peterkuo.github.io` 可連線後執行 `cd C:\projects\webApp\webapp-kit; node tools/publish-app.mjs sound-meter --sync` 補齊。
- **發布前核對**：`sitemap.xml` 齊全（19 網址：入口＋18 語系）；`robots.txt` 比照同層工具由 `pagesHome` 統一維護；成熟工具不加 `Beta` 標記；`webApps` 既有 `app10` 條目與 18 語系 `summary10` 一致；`tools/directory-names.json` 最後修改早於 `webApps` 上次同步日期。
- **R053 分享按鈕**：歸類為「純個人即時工具」，將 `#share` 置於「？」說明頁頂端顯眼處（主頁維持極簡單鍵，離線單檔省略）；點擊優先呼叫 `navigator.share`，不支援時複製乾淨網址（`location.origin + location.pathname`，不帶查詢參數）並顯示 18 語系回饋。
- **R034 使用說明分段與粗體**：`locales.js` 全 18 語系 `usage`／`limits` 分為重點段落並標粗關鍵動作與安全警示；`app.js` 以安全 DOM 建構器（`renderRichText`，零 `innerHTML`）渲染 `<p>` 與 `<strong>`。
- **R037 清單入口優先於顯示模式**：`sw.js` 與 `site.js` 辨認 `from=webApps`，強制走 `browser` 快取與瀏覽器更新提示、不改寫 `manual` 安裝快取，處理後自動移除 `from=webApps` 與 `__launch` 並保留 `lang`。
- **底層穩定性與衛生修正**：
  - `app.js` `start()`：避免授權視窗尚未確認前，試探性 `ctx.resume()` 拒絕而誤觸 `stop('failed')`（改由取得串流後 `await ctx.resume()` 統一處理）。
  - `app.js` `measure()`：將單次取樣 `dt` 上限鉗制於 `0.25s`，防止分頁節流時單幀過度加權能量平均。
  - `app.js` `adjust()`：鉗制 `offset` 於 `±30 dB`。
  - `tools/history.mjs` 未來封存下載檔名改為 `sound-meter-vXXX.html`（保留 `archive:webSoundMeter:vXXX:` 儲存鍵相容既有封存）；`docs/RIGHTS.md` 與 `docs/HISTORY.md` 標題同步改為 `sound-meter`。
- **驗證結果**：`node --check` 全 JS 通過；`node --test tools/verify.mjs` **22/22 通過**；無頭 Edge Playwright 驗證 `from=webApps` 清理與快取分流、`#share` 複製與回饋、R034 段落與粗體、合成音 `60 dB` 測量／歸零、`1280x800`／`390x844`／`320x568`（`ar` RTL）無溢位、`file://` `offline.html` 正常，0 筆 `console.error`/`pageerror`/`requestfailed`。
- **待實測**：iPhone／iPad Safari、Android 手機／平板 Chrome 實機、macOS `⌘S` 與 18 語系母語校對；另本機無法直連 `peterkuo.github.io` 期間，`webApps` 公開目錄同步（`v011` → `v013`）與正式站 HTTP／統計讀回待網路恢復後補驗。

## v012 R042 署名與清單連結、知識庫建置（2026-12-25）

- **版號與發布**：依 `publishing.md` 由 `v011` 編至 `v012`（`version.js`），已重建 `offline.html`（`node tools/offline.mjs`），授權於 `main` 提交並推送發布至 `https://peterkuo.github.io/sound-meter/`（發布工具同步封存 `v011` 至 `history/v011.html`）。
- **補齊 R042**：頂部版號旁新增純文字不可點擊 `by TaiOne`（`<span class="stamp" dir="ltr"><small id="version"></small> <span class="author-by">by TaiOne</span></span>`，`#version` 僅存版號）；「？」說明頁尾最末新增在地化 `#moreApps` 連結（`https://peterkuo.github.io/webApps/`、`target="_blank"`、`rel="noopener noreferrer"`、18 語系 `moreApps` 與註明另開分頁的 `moreAppsLabel`）；320px 窄螢幕調整 `.stamp` 字級與 `.grille` 寬度避免碰撞。
- **離線／封存單一連結白名單（對齊提案 #2717）**：`tools/verify.mjs` 與 `tools/history.mjs` 僅精準放行單一 `#moreApps` 連結，其餘任何 `href`/`src` 仍嚴格阻擋；`tools/verify.mjs` 新增 R042 檢查。
- **新增專案知識庫**：依範本建立精簡三層 [KNOWLEDGE.md](KNOWLEDGE.md)（涵蓋憲法原則、關鍵決策、踩坑解法與待壓縮收件區）。
- **已送共通規範提案**：`R059`（#2731，R042 320px 窄螢幕頁首防碰撞與 WCAG ≥ 4.5:1 對比度檢核）、`R060`（#2732，`#language` 防截字寬度下限豁免透明覆蓋圖示鈕）；另附議既有提案 `#2717`。
- **測試與驗證**：`node --test tools/verify.mjs`（含 `history.test.mjs`）21/21 通過；R042 白名單正反向測試通過；Edge 無頭 Playwright 合成音（1 kHz RMS 0.01 → `60 dB`）驗證核心流程、權限拒絕、遲到授權釋放、背景釋放、`localStorage`（語系與偏移）重整還原、離線快取、`file://` 單檔開啟、RTL、下載逐位元組相符、`console.error`/`pageerror`/`requestfailed` 皆 0，桌面 `1280x800`／平板 `768x1024`／手機 `390x844`／窄螢幕 `320x568`（含 `ar` RTL）／橫向 `844x390` 均無水平溢位且主按鍵可見、R042 頁首無重疊（`#moreApps` 44px 高、`.trim` 44×44px）。本機開發與測試指令：`node tools/offline.mjs`、`node --test tools/verify.mjs`、`node tools/preview.mjs`。
- **已知限制與下一步（待討論／待實測）**：
  1. **R053 分享按鈕位置**：尚未實作；建議歸類「純個人即時工具」，置於「？」說明頁頂端（不加主頁按鈕）。
  2. **R034 使用說明分段與粗體**：目前 `locales.js` 的 `usage`／`limits` 為單段純文字（`textContent`），需討論安全分段加粗 18 語系重點的方式。
  3. **提案 `#2717`／`#2731`／`#2732`**：待 `webapp-kit` 共通規範定案後同步。
  4. **其餘整理與實機**：`tools/history.mjs` 未來封存下載檔名仍為 `webSoundMeter-`（既有封存儲存鍵 `archive:webSoundMeter:vXXX:` 須保留勿動）；`docs/RIGHTS.md` 與 `docs/HISTORY.md` 標題仍留舊名；iPhone／iPad Safari 與 Android 手機／平板 Chrome 實機及 macOS `⌘S` 仍待實測。

## v009 更新說明（R030）

- 「？」把更新與下載說明各自放在對應操作旁。另存目前版本不會更新主畫面版。區網 HTTP 無 Service Worker 時不顯示手動更新指示。保留既有更新機制，依本輪授權提交及發布，手機實測待確認。

## v006 正式站瀏覽統計

- 使用 taione 的 GoatCounter，限定正式站 /webSoundMeter/ 及其 index.html。線上頂層頁面可見時只計一次，僅傳固定路徑、固定標題及隨機防快取值。不載入第三方統計腳本。此設定取代先前統計相關紀錄，搜尋驗證維持原狀。
- 執行 node --test tools/verify.mjs 檢查私人參數隔離及離線、預覽、其他路徑不計數。發布時另核對正式請求，後台收件須獨立確認。

## v005 依開啟方式更新

- 一般分頁在開啟或重載時自動查版，主畫面與獨立安裝版保留舊有 manual 快取，只有從說明按「檢查更新並安裝」才更新。browser 快取獨立，整批取得成功才換版。離線沿用可用快取，下載的 HTML 維持原版。此規則取代下方舊版兩種方式都手動更新的紀錄。
- 保留 version.js 與原專案的操作保護。舊版 Service Worker 尚未交接時，可能需要再開啟一次。實機待測 iPhone、iPad、Android 手機與平板，特別是主畫面與瀏覽器交替開啟。
- 本機驗證通過 Node 測試 14 項。Edge 手機尺寸模擬以先前 Git 版建立快取，再切換新版，確認一般分頁自動升級、模擬主畫面保留原版、手動更新後兩種模式均可離線重開。

### 先前紀錄

- 本次發布目標 v003，分支 main。已驗證 18 份安裝檔及 Edge 本機繁中預填「音量計」。Node 測試 13 項通過。 上線後核對公開目錄、正式快取與本機清單。

## 主畫面預設名稱

- 安裝名稱跟隨當前介面，包含網址指定、手動選擇與切回自動。 名稱沿用公開目錄，啟動位置不隨語言改變。
- 修改 tools/directory-names.json 或圖示後執行 node tools/offline.mjs，同步更新 home-names.js、18 份安裝檔與單檔離線版。 sw.js 快取各語系安裝檔。
- 本機共用清單已刷新。Edge 手機尺寸模擬驗證 Apple 名稱、瀏覽器解析的安裝檔、語言切換和斷網重開。另測 file:// 離線開啟。 iPhone、iPad 及 Android 的實機新增、圖示文字與啟動仍待驗證。既有圖示不保證自動改名。本次主畫面名稱更新列入 v003，沿用 https://peterkuo.github.io/webSoundMeter/ 的 main 根目錄部署。

## 舊版手動更新與頂端檢查（歷史紀錄）

本次列入 [webApps](https://peterkuo.github.io/webApps/) 公開目錄，README 加入回程連結。當時首次成功快取後，僅在問號內按「檢查更新並安裝」才查版。新版下次啟動生效。

Edge 模擬手機、平板直橫向與安全區，測過重開、復線不換版、更新失敗保留原版，以及安裝後斷網重開。仍需在 iPhone、iPad 的 Safari 和主畫面實測頂端清晰度及工具列伸縮，Android 手機和平板 Chrome 亦待實機確認。

2026-12-18，獨立本機 Git，main，v001。先讀 [協作規則](../AGENTS.md)、[README](../README.md) 和 [來源與授權](RIGHTS.md)。使用相鄰 webapp-kit 的 tools/new.mjs 建立，共用快照見 WEBAPP-RULES.md。本次的分貝計設計是產品選擇，未更動共用規則、webTimer 或其他產品。

## 用途與取捨

- 使用者要把實體分貝計做成簡單安心的手機和平板工具。第一版用指針看變化，七段數字看現在的估計分貝，顯示平均、最高和累計測量時間。按大鍵開始、暫停或繼續，↺ 清除統計，測量中歸零會繼續收音。沒有歷史清單或模式選單。直向上下、橫向左右排列。
- index.html、style.css 負責介面，app.js 負責 SVG、語系、權限與測量生命週期。locales.js 包含 18 語系。只有按開始或繼續才請求麥克風，暫停、切到背景、離頁及裝置中斷時會釋放。取消後遲到的授權也會釋放。沒有錄音或音訊上傳。localStorage 僅保存 webSoundMeter.language 和 webSoundMeter.offset。
- meter.js 處理數位取樣的均方值，以單位 RMS 對應 100 dB 作暫定基準，非實測靈敏度。指針與最高值採 250 ms 平滑，平均用時間加權的線性能量計算。訊號開始後短暫的零值仍計入，連續數位靜音超過一秒顯示無訊號。取樣視窗可能重疊或漏掉瞬態。
- 瀏覽器可忽略關閉自動增益、降噪和回音消除的要求。問號內可依穩定聲源和參考儀表微調 ±30 dB，會一併套用於已顯示的統計。更換麥克風後建議歸零偏移。單點校正無法補償頻率響應、動態增益或削波。無 A 加權，不提供職安或合規判斷。顏色僅協助辨認位置。

## 預覽與版本

- 依 README 指令執行 `node tools/preview.mjs`，本機 http://127.0.0.1:42693/ 。僅監聽回送位址，不會提供手機跨裝置連線。開發時換埠避開舊快取。版本由 version.js 和 sw.js 共用，快取依作用域分隔。主畫面圖示用 `node tools/icons.mjs` 重新產生。
- 更新後執行 `node tools/offline.mjs`、`node --test tools/verify.mjs`。offline.html 隨來源提交，下載時命名為 webSoundMeter.html，包含原始碼、MIT 全文和內嵌 SVG。線上安裝與下載不放入單檔。預覽伺服器運作時可另跑 `python tools/browser.py`。
- 發布目標為公開的 [peterkuo/webSoundMeter](https://github.com/peterkuo/webSoundMeter)，Pages 來源為 main 根目錄，[正式入口](https://peterkuo.github.io/webSoundMeter/)。v001 為首發版本。已同步 webapp-kit 公開規則快照的 QR Code 回報要求。取得發布指示後在乾淨 main 使用 `node tools/publish.mjs`，核對 GitHub 雜湊、Pages 部署、線上版本與離線下載，確認上線後附上正式入口 QR Code。
- index.html、site.js 與 sitemap.xml 配置自動入口及 18 種語言連結。未提供本專案 GoatCounter 與 Search Console 設定，未啟用統計、提交網站地圖或確認收錄。發布查核見 RIGHTS.md。

## 驗證

- Node 24.20.0 的 10 項測試通過。涵蓋語系、單檔、授權、快捷鍵、快取、能量平均、平滑、暫停恢復、時間與讀值。
- Windows Edge 159 無頭模式搭配 Playwright，1 kHz 合成音 RMS 0.01 在本模型顯示 60 dB，加 1 後顯示 61。已驗證暫停、歸零、靜音與恢復、網站拒絕權限、取消後才授權、模擬隱藏頁面、釋放音軌。合成數值僅驗證換算，沒有測到真實聲壓誤差。
- Edge 以模擬觸控檢查 28 組視窗尺寸（包含 320×568、390×844、360×800、768×1024、800×1280 與橫向），另檢查 5 組桌面尺寸。18 語系和 8 種狀態在觸控尺寸下無捲動溢出、主鍵垂直位移或說明橫向溢出。另模擬手機及平板直橫向安全區間距。已測語言直達、重載、自動、RTL。
- Edge 自動化 Ctrl+S、Meta+S、問號下載檔和建置檔逐位元組相同。新瀏覽器環境斷網後單獨 file:// 開啟並測量、切換語言、重載和核對授權。網站完成快取後斷網重載可測量。
- 待實機測試 iPhone、iPad Safari 及 Android 手機、平板 Chrome 的瀏覽器與主畫面模式。確認實際麥克風增益、不同音量對照參考儀器、授權、觸控、轉向、安全區、鎖屏、背景中斷、離線冷啟動、跨版快取升級與本機檔案限制。另待 macOS ⌘S 及母語者校對。

## v010 · 直接更名

- webSoundMeter 移至 [sound-meter](https://peterkuo.github.io/sound-meter/)，保留 Git 歷史、舊版封存與原有偏好儲存鍵。舊圖示可能需要從新網址重新加入主畫面。後續使用新專案名稱，較早的紀錄沿用當時路徑。
