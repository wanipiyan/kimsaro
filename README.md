# 金三燒肉 V8 — Cloudflare 免費部署候選版
保留 V7.1 前台模板、預設菜單及圖片。D1 儲存文字，KV 儲存替換照片，初始照片為靜態資產。只使用 Workers Free、D1 Free、KV Free。若介面要求付款、信用卡、升級，請停止。免費額度不足時服務可能失敗。

## 首次部署（Windows）
1. 安裝 Node.js LTS（https://nodejs.org/），解壓縮本資料夾，在網址列輸入 cmd。
2. 執行 `npm install`，然後 `npx wrangler login`，由帳號持有人完成授權。
3. 確認 Cloudflare 控制台為免費方案，建立 workers.dev 子網域。若已建立同名 Worker，先確認可覆蓋，不要覆蓋其他網站。
4. 執行 `npx wrangler d1 create kimsaro-db` 和 `npx wrangler kv namespace create PHOTOS`。如果已建立，使用控制台既有資源 ID，勿重複建立。
5. 編輯 wrangler.toml，將 REPLACE_WITH_D1_ID 和 REPLACE_WITH_KV_ID 換成各自的 ID。執行 `npx wrangler d1 execute kimsaro-db --remote --file=schema.sql`。
6. 執行 `npx wrangler deploy`。此時前台已發布，後台尚未開放登入。
7. 執行 `npx wrangler secret put ADMIN_PASSWORD`，輸入至少 12 字元的獨立強密碼。執行 `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` 產生隨機密鑰，並用 `npx wrangler secret put SESSION_SECRET` 設定。不要貼到聊天或 GitHub，不要把秘密寫入 wrangler.toml。更換 SESSION_SECRET 會使既有登入失效。
8. 使用部署輸出的 HTTPS 網址開啟官網，在網址尾加 /admin 登入。驗收照片、手機版、菜單、訂位連結、價格更新、重新整理後保存及登出。
9. 可將此目錄的原始碼上傳至 GitHub 私人儲存庫（不含 node_modules、秘密、.wrangler）。GitHub 非部署必要條件。勿啟用自動付費資源。

## 測試與限制
`npm test` 需要 Node.js 22+。測試使用本機 SQLite 模擬 D1、Map 模擬 KV，不代表 Cloudflare 真實服務驗收。KV 跨地區傳播可能延遲；舊照片保留以避免傳播期破圖，長期需備份及清理。登出清除瀏覽器 cookie，已外洩的簽名 session 在有效期內仍可能使用，換 SESSION_SECRET 可全部撤銷。登入限制全站每十分鐘 30 次，可能遭惡意阻斷；正式營運可再加 Cloudflare Access 或其他免費防護。無多人權限、無自動備份、未做完整滲透測試。初始資料來自 V7.1 ZIP，而非使用者電腦中可能另有更新的 SQLite。上線前請核對價格、門市資料和照片。資料庫更新不應覆蓋部署預設資料；定期手動備份 D1 及 KV。部署後請再次確認帳號維持免費方案。

## 首頁輪播
首頁提供四張預設照片，預設每 6 秒切換。支援左右箭頭、鍵盤方向鍵、圓點、觸控左右滑動、暫停／播放；系統偏好減少動態時預設暫停，背景分頁不自動切換。
登入原有 `/admin` 後可在「首頁照片輪播」編輯最多 12 張照片：上傳／更換、排序數字、獨立標語與介紹、描述、水平／垂直焦點、滿版裁切／完整呈現、顯示／隱藏及刪除。切換秒數為 2–60。上傳每張最多 2MB、每次合計最多 6MB，支援 JPEG、PNG、WebP。刪除僅移除輪播參照，不清除既有 KV 檔案。

本次不修改 D1 schema、D1/KV 綁定、密碼或 session secret；既有資料未儲存輪播設定時才採用預設四張，儲存後以管理員設定為準。既有店內與門市照片的頁碼以獨立 clean PNG 移除，僅局部修補；原始 JPEG 保留，自訂上傳照片不覆蓋。新增牛肉、豬五花與職人海報使用使用者提供的素材。

驗證：`npm test` 涵蓋原有登入、CSRF、保存與輪播排序、隱藏、刪除、焦點、上傳及衝突；本機 Chromium 1440px/390px 驗證互動、圖片載入、無水平溢出。`wrangler deploy --dry-run` 可檢查部署封裝，不會部署或改動正式資料。

## 多則公告與活動
「最新消息」可同時顯示最多 12 則活動，支援手機原生左右滑動、桌面箭頭、圓點及鍵盤方向鍵；活動不自動切換，方便閱讀完整條件。只有一則時不顯示切換控制，全部隱藏時顯示暫無公告。

後台「最新消息｜公告與活動」中展開「新增活動」，填寫獨立標題、內容與海報，設定排序及顯示後儲存。可修改、隱藏、刪除活動或只移除海報。原有單則公告會自動帶入第一則，無需資料庫遷移；刪除不清除既有 KV 照片。最多 2MB／張、6MB／次上傳的限制沿用原設定。
