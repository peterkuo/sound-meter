# sound-meter 專案知識庫

> 最後壓縮日期：2026-12-25（初次整理）
> 本檔只記錄 `sound-meter` 專案專屬的關鍵原則、決策與踩坑（壓縮後建議 ≤ 120 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

- R053 分享按鈕配置尚未加入：待確認是否歸類為「純個人即時工具」，將分享按鈕置於「？」說明頁頂端。
- R034 說明分段與粗體：`locales.js` 的 `usage`／`limits` 目前為單段純文字（`textContent`），需決定如何安全分段與加粗。
- R042 白名單（提案 #2717）：本機已於 `tools/verify.mjs` 與 `tools/history.mjs` 精準放行單一 `#moreApps` 連結，待 `webapp-kit` 定案。

## 🏛️ 第一層：憲法原則（不可動底線）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。

- **估值聲明與不誤導**：分貝為瀏覽器數位取樣估值（假設單位 RMS = 100 dB），無 A 加權、非校準聲壓級，不可宣稱適用於職安、聽力安全或合規判斷。
- **隱私與麥克風釋放**：僅由明確操作啟用麥克風；暫停、切背景、離頁或音軌中斷即釋放，遲到的授權亦須釋放；音訊僅在記憶體運算，絕不錄音或上傳。
- **極簡實體外觀**：維持單鍵開始／暫停／繼續與歸零（`↺`），無歷史清單或模式選單；直向上下、橫向左右排列，18 語系長訊息下按鍵不跳動。
- **既有儲存鍵與路徑相容**：v010 更名為 `sound-meter`（`/sound-meter/`），但保留 `webSoundMeter.language`、`webSoundMeter.offset` 及既有封存 `archive:webSoundMeter:vXXX:` 以相容舊資料與歷史測試。

## ⭐ 第二層：核心重點與現行決策（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-18`｜計算模型｜`meter.js` 採線性能量時間加權平均、250 ms 指數平滑（目前與最高值），連續數位靜音超過 1 秒顯示無訊號，開頭預熱靜音略過；問號內 `±30 dB` 偏移套用於全部顯示統計｜單點偏移無法補償頻率響應、AGC 與削波。
- `2026-12-18`｜語言按鈕採地球圖示｜`#language` 為覆蓋在 44px 地球圖示上的透明 `<select>`，保留實體分貝計頂列極簡外觀，不受文字下拉「自動偵測」截字問題影響｜不改為寬文字下拉框。
- `2026-12-20`｜雙快取隔離（v005）｜一般分頁 `browser` 快取於開啟/重載時自動查版，主畫面 `manual` 快取僅在使用者按「檢查更新並安裝」時更新；`sw.js` 另以 `completeHistoryMenu()` 補齊舊快取缺少的 `versions.js`（v008）。
- `2026-12-20`｜歷史版本與統計（v006–v007）｜`history/index.json` 按需載入，封存採嚴格 CSP 與獨立 `localStorage` 前綴；GoatCounter 僅在正式站 `/sound-meter/`（含 `index.html`）頂層連線可見時送一次固定路徑與標題，排除查詢參數與離線檔。
- `2026-12-21`｜專案更名（v010–v011）｜正式入口遷至 `https://peterkuo.github.io/sound-meter/`，目錄連結指向 `/webApps/`；保留 v001–v010 封存與原偏好儲存鍵。
- `2026-12-25`｜R042 署名與清單連結（v012）｜頂部採 `<span class="stamp" dir="ltr"><small id="version"></small> <span class="author-by">by TaiOne</span></span>`（`#version` 僅存版號，整組純文字不可點擊）；「？」頁尾最末新增在地化 `#moreApps` 連結（另開分頁、無障礙名註明另開分頁）。

### 踩坑與解法（防重踩）
- `2026-12-18`｜授權取消競爭｜使用者在 `getUserMedia` 核准前按取消或切背景，遲到 resolve 若不處理會洩漏麥克風；`app.js` 比對 `active !== session` 並立即呼叫 `release(stream)`。
- `2026-12-20`｜舊版 SW 缺 `versions.js`｜舊 worker 安裝新頁時可能漏快取新增腳本；`sw.js` 在 `activate` 與 `refresh` 補抓單一缺檔且不推進版號。
- `2026-12-25`｜R042 連結觸發離線/封存防外連檢查｜`offline.html` 納入 `#moreApps` 會被 `/(?:href|src)\s*=/` 誤擋；在 `tools/verify.mjs` 與 `tools/history.mjs` 僅精準剝離該單一 `#moreApps` 標籤再做全量阻擋。
- `2026-12-25`｜`history.test.mjs` 綁定舊前綴｜v001–v010 封存檔斷言 `localStorage` 前綴為 `archive:webSoundMeter:vXXX:`，不可任意改名否則歷史驗證失敗。
- `2026-12-25`｜`style.css` 320px 頁首擁擠｜加入 `by TaiOne` 後 320px 寬度須以 `minmax(0,1fr) auto minmax(0,1fr)` 並縮小 `.stamp` 字級與 `.grille` 寬度避免碰撞。

## 📥 第三層：近期討論收件區（待壓縮）

> 日常討論拍板、解坑、換題或點名記錄時自動追加於此；滿 10 則、超過 180 行、滿 30 天或里程碑完成時壓縮上移並清空。

- `2026-12-25`｜48h 規範收尾（v012 發布）：已送共通規範提案 `R059`（#2731，R042 320px 防碰撞與對比）與 `R060`（#2732，`#language` 圖示鈕豁免寬度下限）；待討論項目：R053（分享鍵建議收進「？」頂端）、R034（說明分段與粗體）、提案 `#2717` 定案同步、未來封存下載檔名 `webSoundMeter-` → `sound-meter-`、iPhone/iPad/Android 實機待測。
