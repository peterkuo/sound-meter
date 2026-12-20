# webSoundMeter 專案規則

本專案為獨立的 GitHub Pages 靜態 Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時讀 [完整規則快照](docs/WEBAPP-RULES.md)。以繁體中文溝通。

- 先查 README.md、docs/HANDOFF.md、docs/RIGHTS.md 和 Git 工作區。保留既有修改。新偏好依共用流程維護。
- 採用簡單的實體分貝計外觀。行動裝置依 iPhone → iPad → Android 手機 → Android 平板的順序設計與驗收，主畫面保持單鍵開始或暫停、歸零。確認直橫向和 18 語系的長訊息都能讀取，按鍵不跳動。
- 麥克風由明確操作啟用，暫停或隱藏頁面時釋放。只在本機運算，不儲存、不傳送音訊。維持估值與限制提示，不宣稱為校準過的聲壓級或 dBA。改動計算時也要驗證中斷、恢復和統計。
- 修改後執行 `node tools/offline.mjs`、`node --test tools/verify.mjs`。用 `node tools/preview.mjs` 預覽，可依 README 跑 Edge 合成音測試。按階段本機存檔，包含 offline.html。
- 收到明確「存檔並發布」才依共用流程發布。確認本專案的 GitHub 目的地、隱私、授權與 Pages 設定，乾淨的 main 使用 `node tools/publish.mjs`，不可跳過版本更新。另行等待 Pages 部署並核對線上版號及離線檔。
