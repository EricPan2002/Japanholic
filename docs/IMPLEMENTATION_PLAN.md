# JapanHolic 實作計畫

> 版本：v1 ・ 撰寫日期：2026-09-07
> 目標：把目前的 MVP（行程 CRUD + 靜態景點清單）擴充成一個完整的日本旅遊規劃平台。

---

## 目錄

1. [功能介紹](#1-功能介紹)
2. [系統架構](#2-系統架構)
3. [資料庫設計](#3-資料庫設計)
4. [待辦事項](#4-待辦事項依緊急程度排序)
5. [未來可新增的功能](#5-未來可新增的功能)

---

## 0. 產品定位

**一句話：給自由行旅客的日本旅遊規劃工具，強項是「幫你算錢」。**

行程規劃這個賽道已經很擁擠（Wanderlog、Funliday、TripIt、Google My Maps），單純做「更好用的行程表」很難勝出。這份計畫把資源集中在一個競品都沒做好的點：

> ### 核心差異化：精打細算（交通費精算 + 一日券推薦）
>
> 日本的大眾運輸票價結構極度複雜——東京地鐵分東京 Metro 與都營兩家、關西有 JR/私鐵/地下鐵混雜、各城市有數十種一日券與周遊券，而**買不買一日券划算，取決於你當天實際排了哪幾段路**。
>
> 現有工具全都停在「幫你記錄花費」，沒有一個會告訴你：
> *「你 Day 3 排的行程共搭 5 段車，單程合計 ¥1,240；買『東京メトロ 24 時間券』¥600 可省 ¥640，建議購買。」*
>
> 這件事需要：行程的地理座標、段與段之間的實際路線、票價資料、以及各種票券的適用範圍——**全部都是我們自己資料庫裡的東西，不是任何人都能一天複製的功能**。

支撐這個核心的三個能力，剛好就是使用者構想中的其他頁面：

| 能力 | 對應頁面 | 為什麼是必要的 |
|---|---|---|
| 有座標的景點資料 | 探索 | 沒有座標就無法算路線 |
| 有序的每日行程 | 行程規劃（含地圖） | 沒有順序就無法產生「段」 |
| 費用歸戶 | 個人頁面 | 沒有使用者就無法保存與比較 |

---

## 1. 功能介紹

### 1.1 首頁（Home）

**定位：品牌門面 + 探索入口。**

| 區塊 | 內容 |
|---|---|
| Hero | 標題文案 + 副標，說明「這個網站幫你做什麼」 |
| 城市搜尋框 | 輸入城市／景點名稱 → 直接導向探索頁並帶入查詢字串（`/explore?q=京都`） |
| 熱門城市快捷 | 東京、京都、大阪、北海道、沖繩、名古屋等 chip，點擊即搜尋 |
| 功能導覽卡 | 四張卡片導向：行程規劃 / 精打細算 / 探索 / 個人頁面 |
| 特色說明 | 用 2–3 段圖文說明「精打細算」在做什麼（這是轉換的關鍵，不要藏起來） |

> 現況：[HomePage.jsx](../src/pages/HomePage.jsx) 已有 hero + 四張快捷卡，但缺搜尋框，且底部的「後端狀態：已連線」是開發用的除錯資訊，正式版要移除。

---

### 1.2 行程規劃（Trip Planner）

**定位：主要工作區。左邊時間軸，右邊地圖，兩邊連動。**

#### 1.2.1 行程列表頁 `/trips`

- 卡片牆顯示所有行程（封面圖、標題、日期區間、天數、項目數、預估總花費）
- 建立 / 複製 / 刪除行程
- 建立時可上傳封面圖

#### 1.2.2 行程詳細頁 `/trips/:id`

**版面（桌機）：左側 55% 行程時間軸，右側 45% 地圖（sticky）。**

**左側 — 行程時間軸**

- 以 Day 分頁（Day 1 / Day 2 / …），或垂直捲動連續顯示
- 每個行程項目卡片顯示：時間、類別標籤、名稱、費用、預約狀態、備註
- **拖曳排序**（同日內調整順序、跨日搬移）
- 每兩個相鄰項目之間插入一張**交通卡**：顯示移動方式（步行/電車/巴士）、耗時、票價、路線名稱
- 每日小計、行程總計

**右側 — 地圖**

- 顯示當日所有行程項目的 **pin 圖釘**，pin 上標數字對應行程順序（① ② ③…）
- 不同類別用不同顏色／圖示（景點藍、餐廳橘、飯店紫、寺廟紅）
- 點 pin → 左側對應卡片高亮並捲動到該位置；點卡片 → 地圖平移到該 pin（雙向連動）
- pin 之間畫出**路線折線**（polyline），顏色依交通方式區分
- 支援切換「只看今天 / 看整趟行程」

**新增行程項目的兩種路徑**

1. **從探索頁加入**（主要路徑）：探索頁的結果卡片有「加入行程」按鈕 → 選擇行程與日期 → 自動帶入座標、營業時間、預估停留時間
2. **手動新增**（保留彈性）：自由輸入名稱，可不綁定景點資料庫

#### 1.2.3 餐廳訂位整合

- 餐廳類項目顯示**訂位規則卡**：是否需預約、可預約時間（例：「用餐日 30 天前 10:00 開放」）、是否接受外國人訂位、有無中文/英文菜單、是否收信用卡
- 提供外部訂位深層連結：食べログ、ぐるなび、一休.com、TableCheck、店家官網
- 記錄預約狀態（不需預約 / 待確認 / 已確認）與確認碼

> 註：日本訂位平台多數沒有開放公開 API，**第一階段做「深層連結 + 規則提示」而非真的下單**。這已經解決 80% 的痛點（旅客最常踩的雷是「不知道要訂位」和「不知道什麼時候開放訂」），且零法務風險。

#### 1.2.4 飯店訂房整合

- 飯店類項目顯示：check-in/out 時間、最近車站與步行時間、是否有溫泉、是否含早餐
- 提供比價深層連結：Booking.com、Agoda、樂天旅遊、じゃらん、飯店官網（帶入日期與人數參數）
- 記錄實際訂房金額與確認碼，計入預算

---

### 1.3 精打細算（Budget Optimizer）★ 核心差異化

**定位：匯入一趟行程，輸出一份「這樣玩要花多少、怎麼買票最省」的報告。**

#### 輸入

從既有行程匯入（選擇一個 Trip），或選擇特定日期範圍。

#### 計算內容

| 費用類別 | 資料來源 |
|---|---|
| 門票 | 景點資料庫的票價 × 人數；使用者可覆寫 |
| 住宿 | 飯店類行程項目的金額 × 晚數 |
| 餐飲 | 餐廳項目的預估／實際金額，或依價位帶估算 |
| **交通** | **系統自動計算**（見下） |
| 其他 | 使用者自行新增 |

#### 交通費自動計算流程

```
1. 取出某一天的行程項目，依順序排成 [A → B → C → D]
2. 對每一段（A→B、B→C、C→D）呼叫路線規劃：
   - 取得建議交通方式（步行 / 電車 / 巴士 / 計程車）
   - 取得耗時、距離、營運業者、路線名稱、單程票價
3. 累加當日單程票價總和 = 基準成本
4. 掃描所有適用於該地區的一日券／周遊券：
   - 檢查每一段的營運業者是否在該票券的適用範圍內
   - 計算「被票券涵蓋的段落票價總和」
5. 若「被涵蓋票價總和 > 票券售價」→ 推薦購買，並顯示可省金額
6. 輸出比較表
```

#### 輸出畫面

- **總覽卡**：總花費、每人平均、每日平均、各類別佔比（圓餅圖／堆疊長條圖）
- **每日明細**：逐日展開，顯示每段交通的方式、耗時、票價
- **票券推薦區**（主打）：

  > **Day 3・東京**
  > 單程票價合計 **¥1,240**（5 段）
  >
  > | 票券 | 售價 | 涵蓋 | 實付 | 差額 |
  > |---|---|---|---|---|
  > | 東京メトロ 24 時間券 | ¥600 | 4/5 段 (¥1,050) | ¥790 | **省 ¥450** ✅ |
  > | 都営まるごときっぷ | ¥700 | 2/5 段 (¥380) | ¥1,560 | 多花 ¥320 ❌ |
  >
  > 💡 建議購買「東京メトロ 24 時間券」，本日可省 **¥450**

- **匯出**：CSV / PDF，方便旅伴分帳

#### 分階段實作

| 階段 | 交通資料來源 | 精度 |
|---|---|---|
| v1 | 直線距離 + 城市平均票價估算表（手工維護） | 粗估，先把 UI 與計算邏輯跑通 |
| v2 | Google Directions API（transit mode）取得實際路線與業者 | 路線準確，票價部分需自建對照表 |
| v3 | 串接 駅すぱあと / NAVITIME / ODPT 公共交通開放資料 | 票價精確到日圓 |

**票券資料一律自建資料表、人工維護。** 日本各家一日券的適用範圍沒有統一 API，但總數有限（主要城市加起來約 50–80 種），一次建好長期受用——**這正是護城河所在**。

---

### 1.4 探索（Explore）

**定位：找地方，然後一鍵丟進行程。**

#### 搜尋

- 輸入景點名稱或城市名稱（支援中文、日文、英文）
- 熱門城市 chip 快捷
- 從首頁搜尋框帶入 query

#### 篩選

- **分類頁籤**：全部 / 景點 / 餐廳 / 住宿 / **寺廟神社**
- 進階篩選：是否需門票、價位帶、營業中、距離車站步行時間、評分

#### 結果呈現

- **列表 + 地圖雙欄**（與行程頁一致的互動模式：hover 卡片 → 地圖 pin 跳動）
- 卡片內容：名稱（依語言顯示）、分類、地區、營業時間、票價、評分、縮圖
- 卡片動作：**加入行程** ／ **收藏** ／ 查看詳情

#### 詳細頁 `/places/:id`

- 基本資訊、地圖、照片
- **完整營業時間表**（分週間、含公休日、季節性調整）
- 分類專屬資訊：
  - 寺廟神社 → 主祭神、**御朱印受付時間與初穗料**（與參拜時間分開顯示）
  - 餐廳 → 價位帶、訂位規則、外部訂位連結
  - 飯店 → check-in/out、設施、比價連結
- 附近景點推薦（用座標算距離）

---

### 1.5 個人頁面（Profile）

**第一階段（無會員系統）**

- 基本資料表單：暱稱、頭像、常用語言、常用幣別、母國（用於匯率換算）
- 資料存 localStorage，之後可無痛遷移到後端

**第二階段（會員系統上線後）**

- 註冊 / 登入（Email + 密碼，或 Google OAuth）
- 我的行程列表
- 我的收藏
- **旅程足跡**（見 [5.1](#51-旅程足跡--依年份回顧去過的城市)）
- 偏好設定：語言、幣別、預設人數
- 帳號管理：修改密碼、刪除帳號

---

### 1.6 系統性需求

#### RWD（響應式設計）

| 斷點 | 寬度 | 主要調整 |
|---|---|---|
| Mobile | < 768px | 單欄；地圖與列表用頁籤切換或底部抽屜（bottom sheet）；側邊選單為抽屜 |
| Tablet | 768–1024px | 單欄為主，地圖可摺疊 |
| Desktop | > 1024px | 雙欄（列表 + sticky 地圖） |

- 採 **mobile-first**：先寫手機版樣式，再用 `min-width` media query 往上加
- 斷點與間距、字級統一用 CSS custom properties 管理（`--bp-md`、`--space-4`…）
- 地圖在手機上不佔滿版面，改為可展開的浮層，避免捲動被地圖攔截

> 使用者已指定「可以等做完再微調」——但**版面骨架要一開始就用 flex/grid + 相對單位寫**，不要寫死 px 寬度，否則後期改 RWD 等於重寫。

#### 多語系（i18n）

- 支援 **繁體中文（zh-TW）／英文（en）／日文（ja）**，架構上要能再加語言
- **介面文字**：`react-i18next` + 每語言一份 JSON（`locales/zh-TW/common.json`…）
- **資料庫內容**（景點名稱、描述、地址）：走**翻譯表**，不是在主表加 `nameZh`、`nameEn`、`nameJa` 三個欄位——加語言時不用改 schema（詳見 [3.5](#35-地區與多語系)）
- **日文原名必填**：`nameJa` 是查 Google Maps、訂位網站、車站名的唯一可靠鍵值，不論介面語言為何都要保存
- API 透過 `Accept-Language` header 或 `?locale=` 參數決定回傳語言，缺該語言翻譯時 fallback 到日文
- 語言偏好存在 URL（`/en/trips`）或 localStorage；URL 方案對 SEO 較好

---

## 2. 系統架構

### 2.1 整體架構圖

```
┌─────────────────────────────────────────────────────────┐
│  瀏覽器 (React SPA)                                      │
│  Pages → Features → Components                          │
│  TanStack Query (server state) ・ i18next ・ Google Maps │
└───────────────────────┬─────────────────────────────────┘
                        │ REST / JSON
┌───────────────────────▼─────────────────────────────────┐
│  Express API                                            │
│  Routes → Controllers → Services → Repositories         │
│  zod 驗證 ・ 統一錯誤處理 ・ JWT 驗證 ・ Rate limit       │
│                                                         │
│  Integrations 層（外部服務轉接）                          │
│  ├─ MapsAdapter    (Google Directions / Places)         │
│  ├─ TransitAdapter (票價與路線)                          │
│  └─ OtaLinkBuilder (訂位/訂房深層連結產生器)              │
└───────┬───────────────────────────────┬─────────────────┘
        │                               │
┌───────▼────────┐            ┌─────────▼──────────┐
│  PostgreSQL    │            │  Redis (cache)     │
│  via Prisma 7  │            │  外部 API 回應快取  │
└────────────────┘            └────────────────────┘
```

---

### 2.2 前端架構

#### 技術選型

| 項目 | 選擇 | 說明 |
|---|---|---|
| 框架 | React 19 + Vite 8 | 現況，維持 |
| 路由 | React Router 7 | 現況，維持 |
| **伺服器狀態** | **TanStack Query** | **新增**，取代手寫 loading/error/data |
| 本地狀態 | useState / useReducer + Context | 不需要 Redux，狀態複雜度不高 |
| **多語系** | **react-i18next** | **新增** |
| **地圖** | **Google Maps Platform** | **新增**（見下方選型說明） |
| 樣式 | 原生 CSS + CSS Custom Properties | 現況延續，補上設計 token 層 |
| 圖示 | Phosphor Icons | 現況，維持 |
| 字型 | Noto Sans/Serif TC | 現況；**需補 Noto Sans JP** 供日文介面使用 |
| 型別 | 建議逐步導入 TypeScript | 後端已產生 TS 型別，前端用 JS 等於浪費 |

##### 地圖選型：Google Maps vs OpenStreetMap

| | Google Maps Platform | Leaflet + OSM |
|---|---|---|
| 日本地圖資料品質 | 極佳（店家、車站出口都有） | 普通，商家資料稀疏 |
| Places 搜尋／自動完成 | 有，品質高 | 需另找服務 |
| Transit 路線規劃 | 有（日本覆蓋良好） | 需自架 OTP + GTFS |
| 費用 | 每月 $200 免費額度，超出計費 | 免費 |

**建議選 Google Maps Platform。** 理由：行程規劃、探索、精打細算三個功能全都依賴日本在地的地點與路線資料，OSM 在日本的商家覆蓋率不足以支撐產品。$200/月免費額度對個人專案綽綽有餘。

⚠️ **重要合規限制**：Google 服務條款規定，**取自 Google API 的資料只能顯示在 Google 地圖上**，不可以「用 Google Places 搜尋、卻畫在 Leaflet 上」。要嘛全用 Google，要嘛全用 OSM，不能混用。

React 整合套件用官方的 `@vis.gl/react-google-maps`。

#### 目錄結構（依功能切分，取代目前的 pages/components 二分法）

```
src/
├── main.jsx
├── App.jsx
├── routes/
│   └── AppRouter.jsx
├── features/                    ← 依功能垂直切分
│   ├── trip/
│   │   ├── pages/               TripListPage, TripDetailPage
│   │   ├── components/          DayTimeline, ItemCard, TransportCard, TripMap
│   │   ├── hooks/               useTrip, useTripMutations
│   │   └── utils/               buildDayList, groupItemsByDay
│   ├── explore/
│   │   ├── pages/               ExplorePage, PlaceDetailPage
│   │   ├── components/          SearchBar, FilterBar, PlaceCard, ExploreMap
│   │   └── hooks/               usePlaceSearch
│   ├── budget/
│   │   ├── pages/               BudgetPage
│   │   ├── components/          CostBreakdown, PassRecommendation, DailyCostTable
│   │   └── hooks/               useBudgetReport
│   ├── profile/
│   └── auth/
├── components/                  ← 跨功能共用的 UI 原子元件
│   ├── Modal.jsx  Button.jsx  Chip.jsx  EmptyState.jsx
│   ├── SiteHeader.jsx  SideDrawer.jsx  Logo.jsx
│   └── map/                     MapContainer, MapMarker, MapPolyline
├── lib/
│   ├── api/                     依領域拆檔的 API client
│   │   ├── client.js            fetch wrapper（base URL、錯誤處理、Accept-Language）
│   │   ├── trips.js  places.js  budget.js  auth.js
│   ├── i18n/
│   │   ├── index.js
│   │   └── locales/{zh-TW,en,ja}/*.json
│   ├── image.js                 （現有）
│   └── format.js                金額、日期、時間格式化（依 locale）
└── styles/
    ├── tokens.css               色彩、間距、字級、斷點變數
    ├── base.css                 reset + 全域
    └── ...
```

#### 前端關鍵改進點（相對現況）

| 問題 | 現況 | 改法 |
|---|---|---|
| **重複載入** | 改一個下拉選單就 `loadTrip()` 重撈整趟行程，畫面閃爍 | TanStack Query + 樂觀更新 |
| **元件肥大** | [TripDetailPage.jsx](../src/pages/TripDetailPage.jsx) 366 行，資料獲取／分組／排序／表單全擠一起 | 抽 `useTrip` hook + 拆子元件，目標單檔 < 150 行 |
| **常數重複** | `CATEGORY_LABEL` 在 TripDetailPage、PlacePage 各一份，後端 enum 又一份 | 移到 i18n JSON，由 `t('category.SHRINE')` 取得 |
| **API client 單體** | [api.js](../src/api.js) 所有領域混在一個物件 | 依領域拆檔，共用 `client.js` |
| **死欄位** | `order` 有存但 `sortByTime` 完全忽略它 | 做拖曳排序時改用 `order` 為主排序鍵 |
| **時區風險** | `toISOString().slice(0,10)` 取的是 UTC 日期 | 日期改用 `@db.Date`，前端不做時區轉換 |

---

### 2.3 後端架構

#### 技術選型

| 項目 | 選擇 |
|---|---|
| 執行環境 | Node.js 20+ |
| 框架 | Express 5（現況） |
| ORM | Prisma 7 + `@prisma/adapter-pg`（現況） |
| 資料庫 | PostgreSQL 16 |
| **驗證** | **zod**（新增） |
| **認證** | **JWT + bcrypt**，或 Google OAuth（新增） |
| **快取** | **Redis**（新增，用於外部 API 回應快取） |
| 安全 | helmet、express-rate-limit、CORS 白名單 |
| 測試 | Vitest + Supertest |
| 語言 | 建議轉 TypeScript（Prisma 7 已產生 TS client） |

#### 分層架構

```
server/src/
├── app.js                       只負責組裝：middleware + router 掛載
├── config/
│   ├── env.js                   用 zod 驗證環境變數，缺少就啟動失敗
│   └── constants.js
├── middleware/
│   ├── errorHandler.js          統一錯誤處理（Prisma error code → HTTP status）
│   ├── validate.js              zod schema 驗證 middleware
│   ├── auth.js                  JWT 驗證、附加 req.user
│   ├── locale.js                解析 Accept-Language → req.locale
│   └── asyncHandler.js          包住 async route，免除每支手寫 try/catch
├── routes/                      只做 HTTP：路徑、驗證、呼叫 service、回傳
│   ├── index.js
│   ├── auth.routes.js
│   ├── trips.routes.js
│   ├── places.routes.js
│   ├── budget.routes.js
│   └── users.routes.js
├── services/                    商業邏輯（可單元測試，不碰 req/res）
│   ├── trip.service.js
│   ├── place.service.js
│   ├── budget.service.js        ★ 費用加總
│   ├── transit.service.js       ★ 路線與票價查詢
│   └── pass.service.js          ★ 一日券推薦演算法
├── integrations/                外部服務轉接層（可替換、可 mock）
│   ├── maps/googleMaps.js
│   ├── transit/ekispert.js
│   └── ota/linkBuilder.js
├── schemas/                     zod request/response schema（與前端共用）
│   ├── trip.schema.js
│   └── place.schema.js
├── lib/
│   ├── prisma.js                （現有）
│   └── cache.js                 Redis wrapper
└── generated/prisma/            （Prisma 產生，勿手改）
```

#### 後端關鍵改進點（相對現況）

| 問題 | 現況 | 改法 |
|---|---|---|
| **路由組織不一致** | `/api/places` 寫死在 [app.js](../server/src/app.js)，`/api/trips` 卻在獨立 router | 全部拆進 `routes/`，app.js 只做組裝 |
| **錯誤處理重複** | [trips.js](../server/src/routes/trips.js) 每支路由都 `try/catch + console.error + 500` | `asyncHandler` + 統一 error middleware |
| **假 500** | `Number(id)` 拿到 NaN、刪除不存在的 id、非法 enum → 全部回 500 | zod 驗證回 400；Prisma `P2025` → 404 |
| **缺少驗證** | `startDate > endDate`、負數金額、非法時間格式都能存進去 | zod schema 全面驗證 |
| **無擁有權** | `GET /api/trips` 回全世界的行程；任何人可刪任何人的 | 加 `ownerId` + auth middleware |
| **CORS 全開** | `app.use(cors())` | 白名單設定 |
| **無 rate limit** | 無 | express-rate-limit，特別是外部 API 代理路由 |
| **無快取** | 無 | Google Directions 昂貴且結果穩定，必須快取（見下） |
| **無測試** | 無 | services 層優先做單元測試 |

#### 外部 API 快取策略（成本關鍵）

Google Directions API 約 $5/1000 次；精打細算一趟 5 天行程可能要呼叫 30+ 次路線查詢，重算一次就 $0.15。**沒有快取這個功能會燒錢。**

| 快取對象 | Key | TTL |
|---|---|---|
| 路線查詢結果 | `route:{fromLat,fromLng}:{toLat,toLng}:{mode}`（座標取小數 4 位） | 30 天 |
| Places 詳情 | `place:{googlePlaceId}` | 7 天 |
| 票券資料 | `pass:{regionId}` | 24 小時（自家資料，改動少） |

再加一層：把常用路段的結果**持久化回自己的資料庫**（`TransitFareCache` 表），長期下來自建票價資料庫，逐步降低對 Google 的依賴。

#### API 端點規劃

```
# 認證
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/refresh
GET    /api/auth/me

# 使用者
GET    /api/users/me
PATCH  /api/users/me
GET    /api/users/me/favorites
POST   /api/users/me/favorites/:placeId
DELETE /api/users/me/favorites/:placeId
GET    /api/users/me/footprint          旅程足跡（依年份彙總）

# 探索
GET    /api/places                 ?q= &category= &regionId= &page= &limit=
GET    /api/places/:id
GET    /api/places/:id/nearby
GET    /api/regions                地區樹（供篩選器）

# 行程
GET    /api/trips
POST   /api/trips
GET    /api/trips/:id              含 items 與 legs
PATCH  /api/trips/:id
DELETE /api/trips/:id
POST   /api/trips/:id/duplicate

# 行程項目
POST   /api/trips/:id/items
PATCH  /api/items/:id
DELETE /api/items/:id
PATCH  /api/trips/:id/items/reorder    批次更新順序（拖曳後呼叫）

# 交通段
POST   /api/trips/:id/legs/recalculate  重算所有段的路線與票價
PATCH  /api/legs/:id                    使用者手動覆寫交通方式或票價

# 精打細算 ★
GET    /api/trips/:id/budget            完整費用報告
GET    /api/trips/:id/budget/passes     票券推薦（可指定 ?date=）
GET    /api/passes                      ?regionId= 該地區所有票券
```

---

### 2.4 資料庫架構

- **PostgreSQL 16**，透過 Prisma 7 存取（現況架構正確，維持）
- 主要設計原則：
  1. **共通主表 + 分類擴充表**，避免寬而稀疏的表
  2. **多語系走翻譯表**，不在主表堆語言欄位
  3. **地區正規化**，取代 `city` 字串模糊比對
  4. **日期用 `DATE`、時間用 `"HH:mm"` 字串**，杜絕時區偏移
  5. **金額用整數最小單位 + 幣別欄位**
  6. **對外實體用 cuid 主鍵**，避免自增 ID 被列舉
- 詳細 schema 見下一節

---

## 3. 資料庫設計

### 3.1 實體關聯總覽

```
User ─┬─< Trip ─┬─< ItineraryItem >─── Place ─┬── ShrineDetail
      │         │         │                   ├── RestaurantDetail
      │         │         └──< Booking         ├── HotelDetail
      │         └──< TransportLeg              ├──< OpeningHour
      │                    │                   ├──< ExternalLink
      ├──< Favorite >──────┼───────────────────┤
      │                    │                   └──< PlaceTranslation
      └──(preferences)     │
                           └── TransitPass ──< PassCoverage
                                    │
                                Region ──< RegionTranslation
```

---

### 3.2 核心：使用者與行程

```prisma
model User {
  id           String   @id @default(cuid())
  email        String   @unique
  passwordHash String?              // OAuth 註冊者為 null
  googleId     String?  @unique
  displayName  String
  avatarUrl    String?

  // 個人頁面的偏好設定
  locale       String   @default("zh-TW")   // zh-TW / en / ja
  homeCurrency String   @default("TWD")     // 用於把日圓換算成母國幣別
  defaultPartySize Int  @default(1)         // 預設人數，用於門票費用試算

  trips        Trip[]
  favorites    Favorite[]
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}

model Trip {
  id         String   @id @default(cuid())   // 改用 cuid：自增 ID 會洩漏總量、可被列舉
  owner      User     @relation(fields: [ownerId], references: [id], onDelete: Cascade)
  ownerId    String

  title      String
  startDate  DateTime @db.Date               // 純日期，杜絕時區偏移
  endDate    DateTime @db.Date
  coverUrl   String?                         // 物件儲存 URL，不再存 base64
  partySize  Int      @default(1)            // 這趟旅程的人數，用於費用試算
  currency   String   @default("JPY")
  note       String?

  status     TripStatus     @default(PLANNING)   // 旅程足跡要靠這個區分「已完成」
  visibility TripVisibility @default(PRIVATE)
  shareToken String?  @unique                // 唯讀分享連結

  items      ItineraryItem[]
  legs       TransportLeg[]

  deletedAt  DateTime?                       // 軟刪除：誤刪整趟行程要能救回
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  @@index([ownerId, startDate])
  @@index([ownerId, status, startDate])      // 旅程足跡查詢
}

enum TripStatus {
  PLANNING     // 規劃中
  UPCOMING     // 即將出發
  COMPLETED    // 已完成 → 計入旅程足跡
  CANCELLED
}

enum TripVisibility {
  PRIVATE
  UNLISTED    // 有連結的人可看
  PUBLIC
}

model Favorite {
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  userId    String
  place     Place    @relation(fields: [placeId], references: [id], onDelete: Cascade)
  placeId   String
  createdAt DateTime @default(now())

  @@id([userId, placeId])
  @@index([userId, createdAt])
}
```

---

### 3.3 核心：行程項目與交通段

> **這是目前 schema 最大的缺口。** 現在 `ItineraryItem.title` 是純字串，跟 `Place` 完全沒有關聯——使用者在探索頁找到「伏見稻荷大社」，切到行程頁只能重打一次名字。結果是景點資料庫對行程規劃**零貢獻**，而地圖 pin、營業時間提醒、精打細算、旅程足跡全部都做不出來，因為系統根本不知道使用者排的「清水寺」就是資料庫裡那個清水寺。

```prisma
model ItineraryItem {
  id       String   @id @default(cuid())
  trip     Trip     @relation(fields: [tripId], references: [id], onDelete: Cascade)
  tripId   String

  // ★ 關鍵改動：連上景點目錄。nullable 以保留「自由輸入」的彈性
  place    Place?   @relation(fields: [placeId], references: [id], onDelete: SetNull)
  placeId  String?

  title    String                    // place 為 null 時的自由輸入；有 place 時可覆寫顯示名稱
  category ItemCategory

  date      DateTime @db.Date        // 純日期，用於分組成 Day 1 / Day 2
  order     Int                      // 同日內順序，拖曳排序的排序鍵（必須真的使用）
  startTime String?                  // "HH:mm" 牆上時鐘時間，不帶時區 — 這個決定是對的
  endTime   String?

  costMinor Int      @default(0)     // 最小貨幣單位（日圓的「圓」），避免浮點誤差
  currency  String   @default("JPY") // 需記幣別：機票、國內段可能是 TWD
  costNote  String?                  // 例如「門票 ¥400 × 2 人」

  note      String?
  booking   Booking?

  legsFrom  TransportLeg[] @relation("LegFrom")
  legsTo    TransportLeg[] @relation("LegTo")

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([tripId, date, order])
  @@index([placeId])
}

enum ItemCategory {
  ATTRACTION
  RESTAURANT
  HOTEL
  SHOPPING
  TRANSPORT     // 長途移動：新幹線、國內線班機
  OTHER
}
```

#### 交通段（精打細算的資料骨幹）

```prisma
// 兩個相鄰行程項目之間的移動。這是「精打細算」計算交通費的最小單位。
model TransportLeg {
  id         String        @id @default(cuid())
  trip       Trip          @relation(fields: [tripId], references: [id], onDelete: Cascade)
  tripId     String
  date       DateTime      @db.Date       // 冗餘存一份，方便按日彙總（票券多為單日有效）

  fromItem   ItineraryItem @relation("LegFrom", fields: [fromItemId], references: [id], onDelete: Cascade)
  fromItemId String
  toItem     ItineraryItem @relation("LegTo",  fields: [toItemId],   references: [id], onDelete: Cascade)
  toItemId   String

  mode        TransportMode
  durationMin Int?
  distanceM   Int?

  // 票券推薦的關鍵：必須知道是哪家業者、哪條線，才能判斷票券是否涵蓋
  operator    String?       // "東京メトロ" / "都営地下鉄" / "JR東日本"
  lineName    String?       // "銀座線"
  fromStation String?
  toStation   String?

  fareMinor   Int?          // 單程票價
  currency    String        @default("JPY")

  polyline    String?       @db.Text   // 地圖畫線用的編碼折線
  source      LegSource     @default(ESTIMATED)  // 這筆資料怎麼來的
  isManual    Boolean       @default(false)      // 使用者手動覆寫過就不要被自動重算蓋掉

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@unique([fromItemId, toItemId])
  @@index([tripId, date])
}

enum TransportMode {
  WALK
  TRAIN
  SUBWAY
  BUS
  TRAM
  TAXI
  CAR
  FERRY
  PLANE
  BICYCLE
}

enum LegSource {
  ESTIMATED     // 直線距離估算（v1）
  GOOGLE        // Google Directions API（v2）
  TRANSIT_API   // 駅すぱあと / ODPT（v3）
  MANUAL        // 使用者自填
}
```

#### 票券（一日券推薦引擎的資料來源）

```prisma
// 一日券／周遊券。資料人工維護 — 主要城市加總約 50–80 種，一次建好長期受用。
model TransitPass {
  id          String   @id @default(cuid())
  code        String   @unique              // "tokyo-metro-24h"
  region      Region   @relation(fields: [regionId], references: [id])
  regionId    Int

  priceMinor  Int                            // 成人票價
  priceChildMinor Int?
  currency    String   @default("JPY")

  validityType PassValidity                  // 曆日 / 起算 24 小時 / 多日
  validDays   Int      @default(1)

  purchaseUrl String?
  officialUrl String?
  notes       String?  @db.Text              // 使用限制、購買地點

  coverages    PassCoverage[]
  translations TransitPassTranslation[]

  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([regionId, isActive])
}

enum PassValidity {
  CALENDAR_DAY   // 當日有效（到當天末班車）
  HOURS_24       // 啟用後 24 小時
  MULTI_DAY      // 連續數日
}

// 票券涵蓋哪些業者／路線。比對 TransportLeg.operator / lineName 判斷是否適用。
model PassCoverage {
  id       Int         @id @default(autoincrement())
  pass     TransitPass @relation(fields: [passId], references: [id], onDelete: Cascade)
  passId   String
  operator String                  // 必填：業者名稱
  lineName String?                 // null = 該業者全線適用
  isFullyCovered Boolean @default(true)  // false 代表僅部分區間，需另存區間資訊

  @@index([passId, operator])
}

// 把外部查來的票價持久化，逐步自建票價資料庫，降低對付費 API 的依賴
model TransitFareCache {
  id          Int      @id @default(autoincrement())
  fromStation String
  toStation   String
  operator    String?
  fareMinor   Int
  currency    String   @default("JPY")
  source      LegSource
  fetchedAt   DateTime @default(now())

  @@unique([fromStation, toStation, operator])
}
```

> **費用報告本身不入庫。** 精打細算的結果是純衍生資料（由 items + legs + passes 計算而來），存進去只會造成不同步。改為即時計算 + Redis 快取，快取鍵帶 `trip.updatedAt` 即可自動失效。

---

### 3.4 核心：景點目錄

> **現況的問題是欄位稀疏。** [schema.prisma](../server/prisma/schema.prisma) 的 `Place` 已經有 `goshuinOpenTime` / `goshuinCloseTime`，但這兩個欄位只對神社寺廟有意義，餐廳的每一列都是 NULL。等餐廳（價位帶、訂位規則、有無中文菜單）和飯店（check-in、溫泉、房型）的欄位補上去，這張表會膨脹到 40 個欄位、每列 30 個 NULL。

```prisma
model Place {
  id          String   @id @default(cuid())

  nameJa      String                          // ★ 日文原名必填：查 Google Maps、訂位網站、車站名的唯一可靠鍵值
  category    PlaceCategory

  region      Region   @relation(fields: [regionId], references: [id])
  regionId    Int
  addressJa   String?
  postalCode  String?

  lat         Decimal? @db.Decimal(9, 6)      // ★ 地圖 pin、路線計算、附近推薦的前提
  lng         Decimal? @db.Decimal(9, 6)

  googlePlaceId String? @unique               // 對接外部資料的錨點
  officialUrl String?
  phone       String?
  imageUrl    String?

  ticketRequired  Boolean @default(false)
  ticketPriceMinor Int?                       // 成人票價，精打細算用
  ticketPriceChildMinor Int?
  ticketUrl   String?

  avgStayMinutes Int?                         // 建議停留時間，用於排程可行性檢查
  nearestStation String?
  walkMinutesFromStation Int?

  rating      Decimal? @db.Decimal(2, 1)
  ratingCount Int?

  // 一對一分類擴充表：加新分類不用動主表，也不會有一堆 NULL
  shrine      ShrineDetail?
  restaurant  RestaurantDetail?
  hotel       HotelDetail?

  openingHours   OpeningHour[]
  externalLinks  ExternalLink[]
  translations   PlaceTranslation[]
  itineraryItems ItineraryItem[]
  favorites      Favorite[]

  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([regionId, category])
  @@index([lat, lng])                         // 附近搜尋
  @@index([category, isActive])
}

enum PlaceCategory {
  SHRINE
  TEMPLE
  THEME_PARK
  MUSEUM
  SHOPPING
  SCENIC_SPOT
  RESTAURANT
  HOTEL
  STATION
  OTHER
}
```

> ⚠️ 現況有個容易搞混的地方：`PlaceCategory` 有 `RESTAURANT`/`HOTEL`，`ItemCategory` 也有 `RESTAURANT`/`HOTEL`，兩套 enum 語意重疊但不相等。建議在前端維護一份明確的映射表，或讓 `ItemCategory` 直接由 `PlaceCategory` 推導（有 `placeId` 時）。

#### 分類擴充表

```prisma
model ShrineDetail {
  placeId          String  @id
  place            Place   @relation(fields: [placeId], references: [id], onDelete: Cascade)

  deity            String?          // 主祭神
  foundedYear      Int?
  hasGoshuin       Boolean @default(true)
  goshuinFeeMinor  Int?             // 初穗料
  goshuinWrittenOnSite Boolean?     // 直書き(true) / 書置き(false)
  goshuinNote      String?
  // 御朱印受付時間不寫在這裡，改存進 OpeningHour（kind = GOSHUIN），
  // 因為受付時間同樣有週間差異與季節性調整
}

model RestaurantDetail {
  placeId        String  @id
  place          Place   @relation(fields: [placeId], references: [id], onDelete: Cascade)

  cuisineType    String?              // "寿司" / "ラーメン" / "焼肉"
  priceBandLunchMinor  Int?           // 午餐人均
  priceBandDinnerMinor Int?           // 晚餐人均

  // ★ 訂位規則 — 外國旅客最常踩的雷
  reservationRequired    Boolean @default(false)
  reservationOpensDaysBefore Int?     // 例：30 表示用餐日 30 天前開放
  reservationOpensAtTime String?      // "10:00"
  acceptsForeignReservation Boolean?  // 是否接受外國人／海外電話訂位
  walkInFriendly Boolean @default(true)

  englishMenu    Boolean @default(false)
  chineseMenu    Boolean @default(false)
  vegetarianFriendly Boolean @default(false)
  cardAccepted   Boolean @default(true)
  smokingPolicy  String?
}

model HotelDetail {
  placeId        String  @id
  place          Place   @relation(fields: [placeId], references: [id], onDelete: Cascade)

  checkInFrom    String?              // "15:00"
  checkOutBy     String?              // "11:00"
  minPriceMinor  Int?                 // 每晚起價，供預算估算
  hasOnsen       Boolean @default(false)
  breakfastIncluded Boolean @default(false)
  freeWifi       Boolean @default(true)
  luggageStorage Boolean @default(true)
  starRating     Int?
}
```

#### 營業時間（正規化）

> 現況 `openTime` / `closeTime` 各一個字串，表達不了「週三公休」「冬季提前一小時關門」「12/29–1/3 休」——**而這正是日本旅遊最常踩雷的地方**。

```prisma
model OpeningHour {
  id         Int      @id @default(autoincrement())
  place      Place    @relation(fields: [placeId], references: [id], onDelete: Cascade)
  placeId    String

  kind       HoursKind             // 同一個景點可有多組時間
  weekday    Int?                  // 0=週日 … 6=週六；null = 每天適用
  opensAt    String?               // "09:00" 牆上時鐘時間
  closesAt   String?               // "17:00"
  isClosed   Boolean  @default(false)   // 公休日

  seasonFrom String?               // "12-01" 季節性營業時間起
  seasonTo   String?               // "02-28"
  note       String?

  @@index([placeId, kind, weekday])
}

enum HoursKind {
  GENERAL       // 一般開放／參拜時間
  GOSHUIN       // 御朱印受付（常比參拜時間早結束，是實際的踩雷點）
  LAST_ENTRY    // 最終入場
  LUNCH         // 餐廳午市
  DINNER        // 餐廳晚市
}
```

#### 外部連結（訂位／訂房整合）

```prisma
model ExternalLink {
  id       Int              @id @default(autoincrement())
  place    Place            @relation(fields: [placeId], references: [id], onDelete: Cascade)
  placeId  String
  provider ExternalProvider
  kind     LinkKind
  url      String
  priority Int              @default(0)   // 顯示排序

  @@index([placeId, kind])
}

enum ExternalProvider {
  OFFICIAL
  // 餐廳訂位
  TABELOG  GURUNAVI  IKYU  TABLECHECK  HOTPEPPER
  // 訂房
  BOOKING_COM  AGODA  RAKUTEN_TRAVEL  JALAN  EXPEDIA
  // 票券
  KLOOK  KKDAY  ASOVIEW
  // 其他
  GOOGLE_MAPS  TRIPADVISOR
}

enum LinkKind {
  RESERVATION   // 訂位／訂房
  TICKET        // 購票
  INFO          // 資訊頁
}
```

#### 預約紀錄

> 原本的註解寫「先不開 Booking table，因為還沒串真的訂位系統」——**這個判斷在 MVP 階段是對的**。但一旦要做「訂位開放提醒」，`opensAt` / `remindAt` 就必須是可查詢的索引欄位（讓排程任務能高效撈出待提醒項目），塞在 enum 或備註字串裡做不到。

```prisma
model Booking {
  id          String        @id @default(cuid())
  item        ItineraryItem @relation(fields: [itemId], references: [id], onDelete: Cascade)
  itemId      String        @unique

  status      BookingStatus @default(NOT_NEEDED)
  provider    ExternalProvider?
  bookingUrl  String?
  confirmCode String?
  bookedAt    DateTime?

  opensAt     DateTime?     // 訂位開放時間 —「用餐日 30 天前 10:00」推算而來
  deadlineAt  DateTime?     // 最後預約期限
  remindAt    DateTime?     // 推播提醒時間
  remindSent  Boolean       @default(false)

  amountMinor Int?
  currency    String        @default("JPY")
  note        String?

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([remindAt, remindSent])   // 排程任務掃描用
}

enum BookingStatus {
  NOT_NEEDED
  TODO          // 需要訂但還沒訂
  PENDING       // 已送出待確認
  CONFIRMED
  CANCELLED
}
```

---

### 3.5 地區與多語系

#### 地區正規化

> 現況 `/api/places` 用 `city: { contains, mode: "insensitive" }`，在 Postgres 上是 `ILIKE '%…%'`，**無法走 B-tree 索引，一定全表掃描**。而且沒有分頁，前端一次收全部。資料上千筆就會明顯變慢。
>
> 另外，`Region` 是**旅程足跡**的彙總維度——「去過哪些城市」本質上就是「去過哪些 Region」，沒有這張表就只能對字串做 `DISTINCT`，無法做都道府県層級的踏破率。

```prisma
model Region {
  id       Int      @id @default(autoincrement())
  code     String   @unique          // "JP-13" / "tokyo-shibuya"
  type     RegionType
  parent   Region?  @relation("RegionTree", fields: [parentId], references: [id])
  parentId Int?
  children Region[] @relation("RegionTree")

  lat      Decimal? @db.Decimal(9, 6)   // 地圖預設中心點
  lng      Decimal? @db.Decimal(9, 6)
  zoom     Int?                          // 預設縮放層級

  places       Place[]
  passes       TransitPass[]
  translations RegionTranslation[]

  @@index([parentId, type])
}

enum RegionType {
  COUNTRY       // 日本
  PREFECTURE    // 東京都、京都府
  CITY          // 渋谷区、京都市
  AREA          // 新宿、祇園（觀光區塊）
}
```

#### 多語系設計

**原則：介面文字走 i18next JSON，資料庫內容走翻譯表。**

不要在主表加 `nameZh` / `nameEn` / `nameJa` 三個欄位——使用者已註明「未來可能再擴充」語言，用欄位表示語言的話每加一種語言都要改 schema、改 migration、改所有 SELECT。

```prisma
model PlaceTranslation {
  place       Place  @relation(fields: [placeId], references: [id], onDelete: Cascade)
  placeId     String
  locale      String                // "zh-TW" / "en" / "ja"

  name        String
  description String? @db.Text
  address     String?
  tips        String? @db.Text      // 在地小訣竅

  @@id([placeId, locale])
  @@index([locale, name])           // 依語言搜尋名稱
}

model RegionTranslation {
  region   Region @relation(fields: [regionId], references: [id], onDelete: Cascade)
  regionId Int
  locale   String
  name     String

  @@id([regionId, locale])
}

model TransitPassTranslation {
  pass     TransitPass @relation(fields: [passId], references: [id], onDelete: Cascade)
  passId   String
  locale   String
  name     String
  description String? @db.Text

  @@id([passId, locale])
}
```

**Fallback 規則**：請求語言 → 日文（`Place.nameJa` 一定存在）。Service 層統一處理，route 層不需要感知。

**全文搜尋**：探索頁要能用中／英／日任一語言搜到同一個地點。做法是在 `PlaceTranslation.name` 上建 `pg_trgm` GIN 索引（支援模糊比對與拼字容錯），搜尋時跨所有 locale 比對、回傳時只取請求語言：

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX idx_place_translation_name_trgm
  ON "PlaceTranslation" USING GIN (name gin_trgm_ops);
```

---

### 3.6 貫穿性設計決定

| 項目 | 決定 | 理由 |
|---|---|---|
| 主鍵 | 對外實體用 `cuid`；純內部表（OpeningHour、PassCoverage）用自增 | 自增 ID 會洩漏總量、可被列舉爬取 |
| 日期 | `DateTime @db.Date` | `toISOString().slice(0,10)` 取的是 UTC 日期，跨日會偏移一天，這種 bug 極難 debug |
| 時間 | 續用 `"HH:mm"` 字串 | 營業時間是「牆上時鐘時間」，不該帶時區——**現有註解裡的理由完全正確，保留** |
| 金額 | `Int` 最小單位 + `currency` 欄位 | 避免浮點誤差（現況已做對一半，缺幣別） |
| 圖片 | 存 URL，不存 base64 | 一張 960px JPEG base64 約 100–300KB，列表頁撈 20 筆就是 5MB JSON，且無法被 CDN／瀏覽器快取 |
| 刪除 | `Trip` 軟刪除（`deletedAt`），其餘硬刪除 | 誤刪整趟旅程要能救回 |
| 衍生資料 | 費用報告、票券推薦、旅程足跡不入庫，即時計算 + 快取 | 存了就會不同步 |
| 索引 | 所有外鍵、常用篩選組合、`remindAt` | 見各 model 的 `@@index` |

---

## 4. 待辦事項（依緊急程度排序）

> 排序原則：**越晚做、改動成本越高的排越前面**。P0 全是「地基」——這些欄位一旦有真實資料才改，就要寫資料遷移腳本。

---

### 🔴 P0 — 地基（動得越晚越貴，優先處理）

| # | 任務 | 說明 | 依賴 |
|---|---|---|---|
| 1 | **建立 `User` 模型 + 認證機制** | 註冊／登入／JWT；`Trip.ownerId` 外鍵；auth middleware。**現在 `GET /api/trips` 回傳全世界的行程，`DELETE /api/trips/:id` 任何人可刪任何人的**，且自增 ID 可被直接列舉爬取 | — |
| 2 | **`ItineraryItem` 加 `placeId` 關聯** | 打通景點目錄與行程規劃。**地圖 pin、營業時間提醒、精打細算、旅程足跡全部以此為前提**，不做這個後面四個功能都無法開工 | — |
| 3 | **`Place` 加 `lat` / `lng` 座標** | 地圖與路線計算的前提。同時補 `googlePlaceId` 作為外部資料錨點 | — |
| 4 | **`Region` 地區表 + 資料匯入** | 取代 `city` 字串模糊比對（現況 `ILIKE '%…%'` 必定全表掃描）。匯入日本 47 都道府県 + 主要市區 | — |
| 5 | **主鍵改 cuid、日期改 `@db.Date`** | 兩個都是破壞性 schema 變更，**必須趁資料量還小的時候做** | — |
| 6 | **後端分層重構** | `routes / services / integrations` 三層；`/api/places` 從 [app.js](../server/src/app.js) 拆進 `routes/`；`asyncHandler` 消除每支路由重複的 try/catch | — |
| 7 | **zod 驗證 + 統一錯誤處理** | 現況 `Number(id)` 拿到 NaN、刪不存在的 id、非法 enum **全部回 500**。加 zod schema（400）+ Prisma error code 映射（P2025 → 404） | 6 |
| 8 | **安全性基礎** | CORS 白名單（現況 `app.use(cors())` 全開）、helmet、express-rate-limit、環境變數用 zod 驗證 | 6 |

---

### 🟠 P1 — MVP 核心功能

| # | 任務 | 說明 | 依賴 |
|---|---|---|---|
| 9 | **導入 TanStack Query** | 取代手寫 loading/error/data 三個 state；解決「改一個下拉選單就重撈整趟行程」的畫面閃爍問題；加樂觀更新 | — |
| 10 | **拆解 `TripDetailPage`** | 366 行拆成 `useTrip` hook + `DayTimeline` / `ItemCard` / `TripMap` 子元件，目標單檔 < 150 行 | 9 |
| 11 | **i18n 骨架** | react-i18next 接上；抽出所有硬編碼中文字串；`PlaceTranslation` 表 + Service 層 fallback 邏輯；補 Noto Sans JP 字型。**先建骨架再繼續開發新頁面**，否則之後要回頭補上百處字串 | — |
| 12 | **地圖整合（行程頁）** | Google Maps Platform + `@vis.gl/react-google-maps`；顯示編號 pin、分類配色、卡片↔pin 雙向連動 | 2, 3 |
| 13 | **`Place` 拆分類擴充表 + `OpeningHour`** | `ShrineDetail` / `RestaurantDetail` / `HotelDetail` + 營業時間正規化。**必須在大量匯入餐廳／飯店資料之前完成**，否則之後要搬資料 | 5 |
| 14 | **探索頁重構** | 分類頁籤（景點／餐廳／住宿／寺廟神社）、列表+地圖雙欄、進階篩選、**分頁**（現況無分頁、無索引）、「加入行程」按鈕 | 12, 13 |
| 15 | **景點詳細頁** | `/places/:id`，含完整營業時間表、分類專屬資訊、附近推薦 | 13 |
| 16 | **首頁改版** | 加城市搜尋框接探索頁；移除「後端狀態：已連線」除錯資訊；加精打細算的特色說明 | 14 |
| 17 | **拖曳排序** | 真正使用 `order` 欄位（現況 `sortByTime` 完全忽略它，是個死欄位）；批次 reorder API | 10 |
| 18 | **`TransportLeg` 模型 + v1 估算** | 相鄰項目自動產生交通段；先用直線距離 + 城市平均票價估算表，把資料結構與 UI 跑通 | 2, 3 |
| 19 | **精打細算 v1** | 費用加總（門票／住宿／餐飲／交通／其他）、每日明細、圓餅圖、CSV 匯出 | 18 |

---

### 🟡 P2 — 差異化與體驗

| # | 任務 | 說明 | 依賴 |
|---|---|---|---|
| 20 | **Google Directions 整合 + 快取** | 交通段升級到真實路線與業者資料；**Redis 快取必須同時做**（一趟 5 天行程 30+ 次查詢，重算一次 $0.15，沒快取會燒錢）；結果持久化進 `TransitFareCache` | 18 |
| 21 | **票券資料建置** | `TransitPass` + `PassCoverage`；人工整理東京／大阪／京都三大城市的主要一日券（約 20–30 種） | — |
| 22 | **一日券推薦引擎 ★** | 逐日比對「被涵蓋段落票價總和 vs 票券售價」，輸出推薦與可省金額。**這是核心差異化功能** | 20, 21 |
| 23 | **餐廳訂位整合** | `RestaurantDetail` 訂位規則欄位 + `ExternalLink` 深層連結（食べログ／一休／TableCheck）+ 行程頁的訂位規則卡 | 13 |
| 24 | **飯店訂房整合** | `HotelDetail` + 比價深層連結（Booking.com／Agoda／樂天旅遊），帶入日期與人數參數 | 13 |
| 25 | **`Booking` 表 + 訂位開放提醒** | 從 enum 升級成表；`opensAt` / `remindAt` + 排程任務掃描；「距離開賣還有 3 天」倒數 | 23 |
| 26 | **排程可行性檢查** | 排 17:30 去清水寺 → 警告「御朱印受付 16:00 截止」。用已有的 `OpeningHour` + `avgStayMinutes` + `TransportLeg.durationMin` | 13, 18 |
| 27 | **個人頁面** | 基本資料、偏好設定（語言／幣別／人數）、我的行程、我的收藏 | 1 |
| 28 | **旅程足跡** | `Trip.status` + 依年份彙總的回顧頁；日本地圖踏破率上色（見 [5.1](#51-旅程足跡--依年份回顧去過的城市)） | 2, 4, 27 |
| 29 | **圖片改物件儲存** | Cloudflare R2 / S3；封面圖從 base64 改存 URL；寫既有資料遷移腳本 | 5 |
| 30 | **RWD 全面調整** | 手機版地圖改 bottom sheet；建立設計 token（斷點／間距／字級）；三種斷點實測 | 12, 14 |
| 31 | **行程分享** | `shareToken` 唯讀連結；分享頁不需登入即可瀏覽 | 1 |

---

### 🟢 P3 — 工程品質與優化

| # | 任務 | 說明 |
|---|---|---|
| 32 | **測試** | Vitest + Supertest；優先覆蓋 `budget.service` 與 `pass.service`（推薦演算法錯了使用者會實際損失金錢） |
| 33 | **CI/CD** | GitHub Actions：lint + test + build；自動部署（Vercel 前端 / Railway 後端 / Neon 資料庫） |
| 34 | **TypeScript 遷移** | 後端已產生 TS client 卻用 JS 寫等於浪費；建議後端先轉，前端次之 |
| 35 | **效能優化** | `pg_trgm` GIN 索引、查詢 `select` 排除大欄位、N+1 檢查、前端 code splitting |
| 36 | **共用型別套件** | npm workspaces 開 `shared/`，前後端共用 zod schema 與 enum 常數 |
| 37 | **監控與日誌** | pino 結構化日誌、Sentry 錯誤追蹤、外部 API 用量告警（避免帳單失控） |
| 38 | **SEO** | 景點詳細頁 meta tags、sitemap、`hreflang`（多語系必要）；考慮 SSR |
| 39 | **無障礙** | 鍵盤操作、焦點管理（Modal / Drawer）、ARIA 標籤、色彩對比檢查 |

---

## 5. 未來可新增的功能

### 5.1 旅程足跡 ★ 依年份回顧去過的城市

**定位：把「規劃工具」變成「旅遊履歷」——這是留住使用者最有效的機制。**

行程規劃工具有個結構性問題：**旅程結束後使用者就不會再回來了**。旅程足跡直接解決這件事——它讓過去的資料持續產生價值，使用者會為了看自己的紀錄而回訪，也更有動機把資料填完整。

#### 呈現方式

**① 年份時間軸（主視圖）**

```
2026 ──────────────────────────────────  3 趟 ・ 5 個城市 ・ 21 天
  ├─ 04月  東京・鎌倉          5 天   ¥ 128,400
  ├─ 08月  北海道（札幌・小樽）  6 天   ¥ 156,200
  └─ 12月  京都・大阪          10 天   ¥ 210,800

2025 ──────────────────────────────────  2 趟 ・ 3 個城市 ・ 12 天
  ├─ 05月  沖繩                4 天   ¥  98,000
  └─ 11月  名古屋・高山         8 天   ¥ 142,500
```

- 每年一個區塊，可摺疊
- 每趟旅程顯示：月份、城市、天數、總花費、封面圖縮圖
- 點擊進入該趟行程的唯讀回顧頁

**② 日本地圖踏破率**

- 47 都道府県用顏色深淺表示造訪次數（去過越多次顏色越深）
- 標題數字：**「已踏破 12 / 47 都道府県（25.5%）」**
- 可切換「累計」／「單一年份」兩種模式，看得出每年的擴張軌跡
- 未造訪的縣顯示為灰色 → 產生「想填滿它」的收集動機

**③ 統計卡**

| 指標 | 範例 |
|---|---|
| 累計造訪 | 12 個都道府県、28 座城市 |
| 累計天數 | 63 天 |
| 累計花費 | ¥ 1,240,000 |
| 造訪最多次的城市 | 東京（4 次） |
| 最長的一趟 | 2026/12 京都・大阪，10 天 |
| 造訪過的景點 | 186 個 |

#### 資料設計

**好消息：這個功能幾乎不需要新資料表。** 所有資訊都可以從既有結構推導出來：

```
User → Trip (status = COMPLETED)
     → ItineraryItem → Place → Region → 都道府県
```

只需要三個小改動（都已納入 [3.2](#32-核心使用者與行程) 的 schema）：

1. **`Trip.status`** — 區分「規劃中」與「已完成」，只有 `COMPLETED` 計入足跡
   - 可自動判斷：`endDate < 今天` 就自動轉為 `COMPLETED`，不必強迫使用者手動標記
2. **`@@index([ownerId, status, startDate])`** — 支撐依年份彙總的查詢
3. **`ItineraryItem.placeId`**（P0 #2）→ `Place.regionId`（P0 #4）— **這條關聯鏈是整個功能的前提**。沒有它，系統不知道使用者去過哪個城市，只能拿行程標題的字串猜

**足跡不入庫，即時計算 + 快取。** 一個使用者的行程數量是幾十筆等級，`GROUP BY` 一下就出來了；存成彙總表反而要處理同步問題（改一筆行程日期就要重算）。快取鍵用 `footprint:{userId}:{maxTripUpdatedAt}`，行程一改就自動失效。

若之後要記錄「旅程回憶」（照片、遊記、評分），再加一張表即可：

```prisma
model TripMemory {
  id        String   @id @default(cuid())
  tripId    String   @unique
  trip      Trip     @relation(fields: [tripId], references: [id], onDelete: Cascade)
  rating    Int?                 // 這趟旅程的整體評分 1–5
  summary   String?  @db.Text    // 遊記
  photoUrls String[]             // 精選照片
  createdAt DateTime @default(now())
}
```

#### 與其他功能的加乘

- **× 精打細算**：可以比較「歷年平均每日花費」，看出通膨或自己的消費習慣變化
- **× 御朱印收集**（[5.2](#52-御朱印收集系統--資料護城河)）：兩者都是收集完成度機制，可以做成統一的「我的收藏」中心
- **× 行程範本**：把過去的完整行程一鍵複製成新行程，或分享給朋友

---

### 5.2 御朱印收集系統 ★ 資料護城河

**這是繼「精打細算」與「旅程足跡」之後最值得投入的差異化功能**，理由與精打細算相同——**資料 Google 沒有**：受付時間與參拜時間不同、限定御朱印的期間、直書き還是書置き、初穗料多少，這些散落在各神社官網與部落格，沒有任何 App 結構化整理過。

而且它跟旅程足跡共享同一種心理機制：**收集完成度驅動回訪**。使用者會為了「補完西國三十三所」而反覆開 App，並主動上傳御朱印照片（內容成本為零的 UGC）。

> `ShrineDetail` 與 `OpeningHour(kind = GOSHUIN)` 已經在 [3.4](#34-核心景點目錄) 預留好資料結構，屆時只需新增使用者端的收集紀錄表。

```prisma
model GoshuinRecord {
  id          String   @id @default(cuid())
  userId      String
  placeId     String
  visitedOn   DateTime @db.Date
  imageUrl    String?              // 拍下來的御朱印
  feeMinor    Int?                 // 實付初穗料
  isLimited   Boolean  @default(false)
  limitedName String?              // "桜限定"
  note        String?

  @@unique([userId, placeId, visitedOn])
  @@index([userId, visitedOn])
}

// 札所巡禮：西國三十三所、四國八十八箇所、七福神…
model Pilgrimage      { id String @id; name String; regionId Int?; stops PilgrimageStop[] }
model PilgrimageStop  { pilgrimageId String; placeId String; number Int; @@id([pilgrimageId, placeId]) }
```

完成度（`GoshuinRecord ∩ PilgrimageStop / 總數`）一句 SQL 就算得出來，不需要另存進度表。

---

### 5.3 協作與社群

| 功能 | 說明 |
|---|---|
| **多人共編行程** | `TripMember` 表（OWNER / EDITOR / VIEWER）；同行者一起編行程幾乎是必備功能 |
| **費用分攤** | 記錄每筆花費由誰付、分攤給誰，行程結束後結算「誰欠誰多少」 |
| **行程範本市集** | 使用者公開行程供他人複製，「京都三日經典路線」 |
| **即時協作** | WebSocket 同步編輯狀態 |

---

### 5.4 智慧化

| 功能 | 說明 |
|---|---|
| **AI 行程生成** | 輸入「京都 3 天、喜歡寺廟、預算 5 萬日圓」→ 自動產生行程草稿 |
| **路線最佳化** | 依地理位置自動重排當日順序，最小化移動時間（旅行推銷員問題近似解） |
| **天氣連動** | 串接氣象 API；下雨天自動建議把室外行程換成室內備案 |
| **人潮預測** | 結合 Google Popular Times，提示「這個時段人最多，建議提早 1 小時」 |
| **匯率換算** | 依 `User.homeCurrency` 即時把日圓換算成母國幣別顯示 |
| **個人化推薦** | 依旅程足跡分析偏好（愛去寺廟／愛吃拉麵），推薦沒去過的同類景點 |

---

### 5.5 行動端體驗

| 功能 | 說明 |
|---|---|
| **PWA 離線模式** | 出國網路不穩，行程資料要能離線查看（旅遊 App 的剛需） |
| **推播通知** | 訂位開放提醒、出發前一天行程摘要、當日下一站提醒 |
| **匯出整合** | 匯出 PDF 行程單、匯入 Google Calendar / Apple Calendar、產生 QR code 分享 |
| **年度回顧卡片** | 每年底自動生成「2026 我的日本旅程」圖片卡（可分享到社群），資料來源就是旅程足跡 |

---

### 5.6 資料與商業化

| 功能 | 說明 |
|---|---|
| **票券聯盟行銷** | KKday / Klook / Voyagin 的 affiliate 連結——**精打細算推薦買一日券時，順勢提供購買連結**，這是最自然的變現路徑 |
| **訂房聯盟行銷** | Booking.com / Agoda affiliate |
| **資料眾包** | 開放使用者回報營業時間變更、票價異動，降低資料維護成本 |
| **官方資料串接** | 日本觀光廳 JNTO 開放資料、各都道府県觀光協會 API、ODPT 公共交通開放資料 |

---

## 附錄：建議的開發里程碑

| 里程碑 | 內容 | 對應待辦 |
|---|---|---|
| **M1 — 地基** | 使用者系統、資料關聯、後端分層、安全性 | P0 全部（#1–8） |
| **M2 — 可用的規劃工具** | 地圖、探索重構、i18n、拖曳排序 | #9–17 |
| **M3 — 精打細算 v1** | 交通段、費用加總、報告頁 | #18–19 |
| **M4 — 差異化** | 真實路線資料、票券推薦引擎、訂位訂房整合 | #20–26 |
| **M5 — 上線準備** | 個人頁面、旅程足跡、RWD、測試、CI/CD、監控 | #27–37 |

---

*本文件應隨開發進度持續更新。schema 定義以 [server/prisma/schema.prisma](../server/prisma/schema.prisma) 的實際內容為準。*
