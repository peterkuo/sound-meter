# webSoundMeter 素材與授權

| 內容與來源 | 權利人與授權 | 修改與散布條件 | 聲明位置及查核日期 |
| --- | --- | --- | --- |
| 本機 webapp-kit 範本、通用翻譯及工具 | TaiOne，MIT | 保留通用功能，替換示範內容。商用與散布保留著作權和授權全文 | LICENSE、offline.html，2026-12-18 |
| 本專案自製錶面 SVG、七段數字、PNG 圖示、介面、程式、文件與新增翻譯 | TaiOne，MIT | 同上。圖示由 tools/icons.mjs 產生 | LICENSE、offline.html，2026-12-18 |
| 系統字型與瀏覽器內建 API | 各平台提供 | 僅呼叫，不附帶字型或平台軟體 | 2026-12-18 |

測試使用本機 Python、Playwright 和 Edge，不隨 App 散布。測試音由程式產生，放在臨時目錄。沒有外部圖庫、聲音檔、服務或執行時套件。麥克風取樣只在記憶體運算，無錄音檔或音訊上傳，偏好限本機語言和偏移量。

## 首次發布前查核（2026-12-18）

- [智慧局商標檢索系統](https://cloud.tipo.gov.tw/S282/S282WV1/) 資料更新至 2026-12-17。WEBSOUNDMETER 文字近似檢索僅見 00064763（WE SOUND BETTER，註冊案無效）。另以完整名稱搜尋網路未找到同名結果。這是初查，不能排除全球同名或權利風險。
- 依申請號 114053136 和 114053138 查得 TaiOne 設計字 02553111（009、020 類）及 02520391（042 類）均為有效註冊。TaiOne 僅作個人筆名及純文字署名。產品、安裝名稱與圖示皆不使用該筆名或他人設計字，無關聯或背書宣稱。
- 已對照 [MIT 授權](https://opensource.org/license/mit)、[GitHub Pages 使用限制](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)與[資料收集說明](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection)。網站為免費靜態工具，無登入或交易。GitHub Pages 會為安全目的記錄訪客 IP。新增服務前另查條款與隱私告知。
- 回報用 QR Code 以本機 qrcode 產生、zxing-cpp 解碼驗證。兩套工具及測試影像均不加入儲存庫或離線版。

## 瀏覽統計（2026-12-20）

正式站以 [GoatCounter 計數端點](https://www.goatcounter.com/help/pixel) 統計連線瀏覽。未散布第三方統計程式。固定路徑和標題，排除網址參數、操作與輸入。服務會處理 IP 與瀏覽器資訊以辨識工作階段。見[隱私說明](https://www.goatcounter.com/help/privacy)和[使用條款](https://www.goatcounter.com/help/terms)。公開說明見 README，下載版不啟用。
