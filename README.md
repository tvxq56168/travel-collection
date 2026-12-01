# Travel Collection｜旅遊收藏與行程管理系統

手機優先、同時支援電腦的個人旅遊收藏網站。同行者透過網址即可唯讀查看；只有管理者登入後才能修改內容。

本專案使用全新的 GitHub Repository，與股票記帳專案完全分開。

## 已確認的 V1 需求

- 一套可長期沿用的旅遊收藏系統；每趟旅行是一個獨立旅行專案。
- 首爾 2026（2026-12-21 至 2026-12-25，五天四夜）作為第一個旅行專案。
- 同行者不需要登入，有網址即可瀏覽；同行者只能查看。
- 管理者登入後才能新增、修改、刪除及整理資料。
- 手機優先設計，並支援桌面電腦。
- 主要內容：旅行首頁、倒數計時、航班行程、每日行程、店家收藏、地圖／照片、交通指南、出發行李檢查、管理後台。
- 店家資訊需包含中文店名、韓文店名、韓文地址、一鍵複製韓文地址、NAVER 地圖導航、必點推薦、營業時間、公休日、午休時間、最後點餐時間、是否需要預約。
- 菜單價格只顯示有可靠來源且已核實的實際價格；不得自行填寫或推測價格。
- 店家不需要「已去／想去」等狀態，同行者可依當天喜好從收藏中選擇。
- 行李清單需提供預設項目，並允許管理者自行新增項目。
- 交通指南包含機場到住宿、地鐵路線、轉乘站、車站出口、預估步行時間及直接導航。
- 管理後台需支援店家資料匯出、照片及資料備份、複製旅行專案，供下一趟旅行沿用。
- 不包含換匯及旅費預算功能。

## V1 技術架構

- Frontend：React + TypeScript + Vite
- Routing：React Router（HashRouter，支援 GitHub Pages）
- Backend / Database / Authentication / Photo storage：Supabase
- Hosting：GitHub Pages
- Icons：Lucide
- Responsive：Mobile-first

## 開發階段

- **P1 基礎架構**：資料庫結構、權限設計、旅行專案資料模型、基本網站架構。
- **P2 管理後台**：管理者登入、旅行專案及內容 CRUD。
- **P3 同行者瀏覽網站**：公開唯讀頁面及分享網址。
- **P4 旅遊功能**：店家、地圖、照片、交通、航班、每日行程、行李清單。
- **P5 備份與驗收**：資料匯出、照片備份、複製旅行專案、手機與桌面測試。

## 權限與安全原則

- 同行者：免登入，只能讀取已發布的旅行專案。
- 管理者：必須登入，才能修改資料。
- Supabase：公開資料表啟用 Row Level Security（RLS）。
- 瀏覽器只使用 Supabase anon/publishable key；絕不使用 service_role key。
- 菜單價格必須有來源並經管理者確認，未查證價格不得標示為實際價格。
- 公開 repository 的原始碼任何人都能查看；網站分享網址也代表任何取得網址的人都能查看已發布內容。不要將密碼、私密金鑰或不希望公開的個人資料提交到 Git。

## 本機開發

需求：Node.js 22 或更新版本。

```bash
npm install
cp .env.example .env.local
npm run dev
```

將自己的 Supabase URL 與 anon/publishable key 填入 `.env.local`。不要提交 `.env.local`。

## Supabase

初始資料表與 RLS 草稿位於：

`supabase/migrations/0001_initial_schema.sql`

建立 Supabase 專案後，檢查並套用 migration，再設定管理者登入方式與照片 Storage。

## GitHub Pages

Repository Settings → Pages → Build and deployment → Source 選擇 **GitHub Actions**。

完成設定後，推送到 `main` 會觸發部署。網站網址預期為：

https://tvxq56168.github.io/travel-collection/

## 開發原則

1. 先完成基礎架構與權限驗證，再匯入正式旅行資料。
2. 不自行編造店家價格、營業時間或交通資訊。
3. 管理者可修改；同行者唯讀。
4. 以可重複使用的「旅行專案」為核心，不把網站寫死成單次首爾行程。
