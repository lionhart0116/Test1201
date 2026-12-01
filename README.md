# 房型查詢（room-finder）

旅客在訂房步驟中選擇入住人數（2 人或 4 人）並點擊「查詢可訂房型」，前端向同站 Cloudflare Worker 的 `/api/rooms.csv` 取得房型資料，使用 Papa Parse 解析後，只顯示**可住人數大於或等於所選人數**且**剩餘間數大於 0** 的房型。

---

## 第三方開源套件來源與授權

本專案使用以下兩個開源套件，程式檔與原始授權檔皆保留於 `public/vendor/`：

| 套件名稱 | 上游來源 URL | 版本 | 授權 | 專案內檔案與授權檔 | 用途 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Bootstrap** | https://github.com/twbs/bootstrap | `v5.3.8` | MIT License | `public/vendor/bootstrap.min.css`<br>`public/vendor/BOOTSTRAP-LICENSE.txt` | 提供頁面版面、人數下拉選單、查詢按鈕、房型列表卡片與訊息提示樣式 |
| **Papa Parse** | https://github.com/mholt/PapaParse | `5.7.0` | MIT License | `public/vendor/papaparse.min.js`<br>`public/vendor/PAPAPARSE-LICENSE.txt` | 於前端解析 `/api/rooms.csv`，將 CSV 轉成物件陣列並轉換數值欄位以供篩選 |

---

## 專案結構

```text
room-finder/
├── package.json                  # dev / check / deploy 指令與 wrangler 相依設定
├── wrangler.jsonc                # Cloudflare Workers 與 Static Assets 設定
├── README.md                     # 專案說明、第三方來源與測試方式
├── src/
│   └── index.js                  # Worker：提供 GET /api/rooms.csv，其餘由 ASSETS 回傳
└── public/
    ├── index.html                # 房型查詢首頁
    ├── app.js                    # fetch('/api/rooms.csv') + Papa.parse() + 篩選與顯示邏輯
    └── vendor/
        ├── bootstrap.min.css
        ├── BOOTSTRAP-LICENSE.txt
        ├── papaparse.min.js
        └── PAPAPARSE-LICENSE.txt
```

---

## 測試資料（`/api/rooms.csv`）

Worker 端於 `/api/rooms.csv` 提供 UTF-8 編碼的 CSV 資料（`Content-Type: text/csv; charset=utf-8`）：

| `name`（房型名稱） | `capacity`（可住人數） | `available`（剩餘間數） |
| :--- | :---: | :---: |
| 標準雙人房 | 2 | 2 |
| 景觀雙人房 | 2 | 1 |
| 家庭四人房 | 4 | 0 |

---

## 安裝與啟動方式

### 1. 安裝相依套件
```bash
cd room-finder
npm install
```

### 2. 執行靜態與部署前檢查
```bash
npm run check
```
此指令會依序檢查 `src/index.js` 與 `public/app.js` 語法，並執行 `wrangler deploy --dry-run` 驗證設定與靜態資源打包（不會實際部署）。

### 3. 本機啟動開發伺服器
```bash
npm run dev
```
啟動後開啟瀏覽器前往 Wrangler 顯示的本機網址（預設為 `http://127.0.0.1:8787` 或 `http://localhost:8787`）。

---

## 功能驗證（正常結果與空結果測試）

本機網址與部署後的 Cloudflare Workers 網址皆請依序驗證以下項目：

1. **API 與資源檢查**
   - 直接開啟 `/api/rooms.csv`：應回傳 HTTP `200`，中文房型名稱顯示正常（無亂碼），包含表頭與 3 筆房型資料。
   - 開啟瀏覽器開發者工具（Network）：確認 `/vendor/bootstrap.min.css` 與 `/vendor/papaparse.min.js` 皆回傳 HTTP `200`，且 Console 無錯誤。
2. **正常結果測試（2 人查詢）**
   - 在首頁將入住人數選為 **「2 人」**。
   - 點擊 **「查詢可訂房型」**。
   - 預期顯示：
     - **標準雙人房**（可住 2 人，**剩 2 間**）
     - **景觀雙人房**（可住 2 人，**剩 1 間**）
     - 不顯示剩餘 0 間的「家庭四人房」。
3. **空結果測試（4 人查詢）**
   - 在首頁將入住人數選為 **「4 人」**。
   - 點擊 **「查詢可訂房型」**。
   - 預期顯示警告訊息：**「目前沒有符合條件的可訂房型」**，且房型列表為空。

---

## Cloudflare Workers 部署方式（由開發者手動操作）

確認本機驗證無誤後，依以下步驟登入並部署：

```bash
# 1. 登入 Cloudflare 帳號（僅首次需要）
npx wrangler login

# 2. 執行部署前檢查
npm run check

# 3. 正式部署至 Cloudflare Workers
npm run deploy
```
部署完成後，開啟終端機輸出的 `*.workers.dev` 網址，再次執行上述「2 人查詢」與「4 人查詢」兩項驗收測試。
