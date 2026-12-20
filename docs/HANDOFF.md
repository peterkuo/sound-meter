# webSoundMeter 接手紀錄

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
