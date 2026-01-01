# Trip Planner - 開發計畫書

**項目名稱**：Trip Planner（旅遊規劃應用）  
**開發時間**：2025-12-30 開始  
**UI 風格**：日式極簡風  
**技術棧**：React + TypeScript + TailwindCSS（前端） | Node.js + Express + SQLite（後端）

---

## 📅 開發時程表（Phase-Based）

### Phase 1：前端環境和頁面框架
**目標**：完成前端環境搭建和所有頁面的 UI 框架（使用假資料），為快速迭代做準備

#### Task 1.1：前端初始化
- [x] 使用 Vite 建立 React + TypeScript 專案
- [x] 安裝核心依賴（React Router、Axios、Headless UI、@react-google-maps/api）
- [x] 配置 TypeScript `tsconfig.json`
- [x] 建立完整的目錄結構
- [x] 設定 Vite 開發伺服器（驗證 port 5173）
- [x] 配置日式極簡風主題（自訂 CSS）
- [x] 建立 `.env.example`

**驗收標準**：
```bash
npm run build  # 成功編譯
```

**預計時間**：3 小時 ✅

---

#### Task 1.2：建立基礎佈局和導航
- [x] 實作 `Layout` 元件（Header + Sidebar + Footer）
- [x] 實作 Header 元件
- [x] 實作 Sidebar 元件
- [x] 實作 Footer 元件
- [x] 配置 React Router 路由結構
- [x] 建立所有頁面的框架

**驗收標準**：
- ✅ 所有路由可導航
- ✅ Layout 在受保護頁面顯示
- ✅ 公開頁面無 Sidebar

**預計時間**：4 小時 ✅

---

#### Task 1.3：實作公開頁面（首頁、登入、註冊）
- [x] **首頁** (`/`)
  - ✅ Hero 區域
  - ✅ 功能介紹卡片
  - ✅ 日式極簡風設計
  
- [x] **登入頁** (`/login`)
  - ✅ 表單輸入框
  - ✅ 表單驗證提示
  - ✅ 假登入機制（localStorage）
  
- [x] **註冊頁** (`/register`)
  - ✅ 完整表單
  - ✅ 驗證提示
  - ✅ 導航連結

**UI 要求**：✅ 完成

**預計時間**：6 小時 ✅

---

#### Task 1.4：實作受保護頁面框架和假資料
- [x] 建立假資料（mocks）
  - ✅ mockUser
  - ✅ mockAttractions（6 個）
  - ✅ mockAccommodations（3 個）
  - ✅ mockItineraries（3 個）
  
- [x] **儀表板** (`/dashboard`)
  - ✅ 歡迎訊息
  - ✅ 統計卡片
  - ✅ 最近行程列表
  
- [x] **景點列表** (`/explore/attractions`)
  - ✅ 搜尋功能
  - ✅ 分類篩選
  - ✅ 卡片網格
  
- [x] **住宿列表** (`/explore/accommodations`)
  - ✅ 搜尋功能
  - ✅ 房型篩選
  - ✅ 卡片網格
  
- [x] **景點詳情** (`/attractions/:id`)
  - ✅ 完整資訊顯示
  - ✅ 操作按鈕
  - ✅ 地圖預留區域
  
- [x] **住宿詳情** (`/accommodations/:id`)
  - ✅ 完整資訊顯示
  - ✅ 價格顯示
  - ✅ 操作按鈕
  
- [x] **行程列表** (`/itineraries`)
  - ✅ 行程卡片列表
  - ✅ 日期和統計資訊
  
- [x] **行程詳情** (`/itineraries/:id`)
  - ✅ 標籤頁切換（Timeline、Map、List）
  - ✅ 按日期分組顯示
  - ✅ 統計資訊卡片
  
- [x] **個人資料** (`/profile`)
  - ✅ 帳戶資訊
  - ✅ 修改密碼表單
  - ✅ 偏好設定

**預計時間**：12 小時 ✅

---

#### Task 1.5：實作地圖探索頁面框架
- [x] **地圖探索** (`/explore/map`) - ⭐ 核心頁面
  - ✅ 左側搜尋面板
  - ✅ 搜尋功能
  - ✅ 分類篩選
  - ✅ 搜尋結果列表
  - ✅ 圖例說明
  - ✅ 中央地圖容器（預留）
  - ✅ 功能說明

**注意**：Google Maps 集成在 Phase 7

**預計時間**：6 小時 ✅

---

#### Task 1.6：整合時間和交通功能 ⭐ NEW
**目標**：在 Phase 1 基礎上新增時間軸、交通管理和預訂功能

**已完成項目清單**：

##### 📊 景點時間和預訂表單
- [x] 景點詳情頁新增「新增到行程」區塊
- [x] 開始時間輸入欄（HH:MM 格式）
- [x] 預期停留時間輸入欄（HH:MM 格式）
- [x] 預訂複選框（isReserved）
- [x] 預訂備註欄位（reservationNotes）
- [x] 「新增到行程」提交按鈕

##### ⏰ 行程時間軸系統完全重構
- [x] **Timeline 視圖**：所有項目按時間順序排列
  - [x] 景點：顯示開始時間、自動計算結束時間、停留時間、預訂狀態
  - [x] 交通：交通方式、預計耗時、費用、Google API 參考數據
  - [x] 住宿：住宿名稱、地址、房型、價格
- [x] 按日期分組
- [x] 同日內按時間順序排列（HH:MM 排序）
- [x] 彩色邊框區分項目類型
  - 藍色框：景點
  - 橙色框：交通
  - 黃色框：住宿

##### 🚌 交通管理功能
- [x] 行程詳情頁新增「+ Add Transport」按鈕
- [x] 交通新增彈出表單
  - [x] 交通方式自由文本輸入（MRT、公車、計程車、步行等）
  - [x] 出發位置座標（fromLatitude, fromLongitude）
  - [x] 目的地座標（toLatitude, toLongitude）
  - [x] 預計耗時輸入（HH:MM 格式）
  - [x] 預計費用輸入欄位
  - [x] 預訂複選框
  - [x] 預訂備註欄位
- [x] 顯示 Google Directions API 參考數據
  - [x] 路線距離（km）
  - [x] 官方估計時間
  - [x] 距離標籤和時間標籤

##### 🔧 TypeScript 類型定義
- [x] 新增 `ItineraryTransport` 介面
  ```typescript
  export interface ItineraryTransport {
    id: number;
    itineraryId: number;
    fromLatitude: number;
    fromLongitude: number;
    toLatitude: number;
    toLongitude: number;
    transportMode: string;
    estimatedDuration: string; // HH:MM
    estimatedCost?: number;
    isReserved: boolean;
    reservationNotes?: string;
    googleDistance?: string;
    googleDuration?: string;
  }
  ```
- [x] 擴展 `ItineraryAttraction` 介面
  - [x] startTime: string (HH:MM)
  - [x] estimatedStayDuration: string (HH:MM)
  - [x] isReserved: boolean
  - [x] reservationNotes?: string
- [x] 新增 `TimelineItem` 聯合類型
  ```typescript
  export type TimelineItem = 
    | ({ type: 'attraction' } & ItineraryAttraction)
    | ({ type: 'transport' } & ItineraryTransport)
    | ({ type: 'accommodation' } & ItineraryAccommodation);
  ```

##### 📝 假資料擴展
- [x] `mockTransports` - 2 個交通記錄示例
  - [x] MRT：台北101 → 鼎泰豐（20分鐘、距離 1.2km、官方估計 15 分鐘）
  - [x] 公車：鼎泰豐 → 故宮博物院（35分鐘、距離 2.5km、官方估計 30 分鐘）
- [x] 更新 `mockAttractions` 包含座標資訊
- [x] 更新 `mockItineraries` 的景點包含時間和預訂信息
  - [x] Day 1：台北101（09:00-11:00）、MRT、鼎泰豐（12:00-13:30）
  - [x] Day 2：故宮博物院（10:00-12:30）
  - [x] Day 3：陽明山溫泉（15:00-17:00）

##### 📄 頁面組件修改
- [x] `AttractionDetailPage.jsx` - 新增景點時間和預訂表單
  - [x] 「新增到行程」區塊設計
  - [x] 時間選擇器
  - [x] 預訂狀態管理
  
- [x] `ItineraryDetailPage.jsx` - 時間軸系統完全重構
  - [x] Timeline 標籤頁完全重新設計
  - [x] 日期分組邏輯
  - [x] 時間排序邏輯
  - [x] 交通新增表單
  - [x] 時間軸項目渲染（景點、交通、住宿）

##### 📚 文件修改清單
- [x] `frontend/src/types/index.ts` - 新增 ItineraryTransport 和 TimelineItem 類型
- [x] `frontend/src/mocks/data.ts` - 新增交通假資料，更新景點和行程數據
- [x] `spec.md` - 交通管理功能規格（第 4 節）
- [x] `plan.md` - Phase 規劃更新

##### 🧪 快速測試流程
```bash
# 1. 啟動前端開發伺服器
cd frontend
npm run dev
# 訪問 http://localhost:5173

# 2. 登入（任意內容）
點擊 "Get Started" 或導航到 /login
輸入任意內容，點擊登入

# 3. 查看時間軸
導航到 "Itineraries" → 點擊 "台北三日遊"
切換到 "Timeline" 標籤

# 4. 預期時間軸顯示
Day 1 (2026-01-15)
├─ 09:00-11:00 🎯 台北101 (2h 停留, ✓已預訂)
├─ 11:00-11:20 🚌 搭 MRT (20min, 參考:15min/1.2km)
└─ 12:00-13:30 🎯 鼎泰豐 (1.5h 停留, ✓已預訂)

Day 2 (2026-01-16)
└─ 10:00-12:30 🎯 故宮博物院 (2.5h 停留)

Day 3 (2026-01-17)
└─ 15:00-17:00 🎯 陽明山溫泉 (2h 停留)

# 5. 新增交通
在行程詳情頁點擊「+ Add Transport」
填寫交通方式、耗時、費用、預訂狀態

# 6. 查看景點詳情和新增表單
導航到 "Attractions" → 點擊任一景點卡片
看到「新增到行程」區塊
設定開始時間、停留時間、預訂信息
```

##### ✨ 視覺設計亮點
- [x] 日式極簡風時間軸設計
- [x] 彩色邊框區分項目類型
- [x] 時間戳顯示清晰
- [x] 預訂狀態視覺化（✓ 符號）
- [x] Google API 數據展示（灰色標籤）

**預計時間**：8 小時 ✅

---

### Phase 2：後端環境和資料庫搭建
**目標**：完成後端環境初始化和資料庫設定

#### Task 2.1：後端初始化
- [ ] 使用 npm init 建立 Node.js + TypeScript 專案
- [ ] 安裝核心依賴（Express、Prisma、bcrypt、express-session、sqlite3）
- [ ] 配置 TypeScript `tsconfig.json`
- [ ] 設定 Express 基本應用架構
- [ ] 配置 CORS（允許 `http://localhost:5173` 和 `http://127.0.0.1:5173`）
- [ ] 建立 `.env.example`
  ```
  PORT=3000
  CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
  DATABASE_URL=file:./dev.db
  GOOGLE_MAPS_SERVER_KEY=YOUR_SERVER_KEY
  NODE_ENV=development
  SESSION_SECRET=your-random-secret-key
  ```
- [ ] 驗證後端伺服器可正常啟動（port 3000）

**驗收標準**：
```bash
npm run dev  # 後端伺服器在 localhost:3000 啟動
curl http://localhost:3000/health  # 返回 { status: 'ok' }
```

**預計時間**：3 小時

---

#### Task 2.2：資料庫和 Prisma 初始化
- [ ] 建立 Prisma 的 `prisma/schema.prisma` 檔案
- [ ] 定義所有資料模型
  ```javascript
  - User
  - Itinerary
  - ItineraryAttraction（中間表）
  - ItineraryAccommodation（中間表）
  - Attraction
  - Accommodation
  ```
- [ ] 執行 `prisma migrate dev --name init` 初始化 SQLite
- [ ] 建立 Prisma 客户端封裝
- [ ] 驗證資料庫檔案生成（dev.db）
- [ ] 設定 `.gitignore`（dev.db、.env、node_modules）

**驗收標準**：
```bash
ls backend/prisma/migrations/  # 至少有一個遷移資料夾
ls backend/dev.db  # 資料庫檔案存在
```

**預計時間**：4 小時

---

### Phase 3：認證系統實作
**目標**：完成使用者註冊、登入、登出和會話管理

#### Task 3.1：後端認證 API
- [ ] 實作 `POST /auth/register` 端點
  - 驗證 email 格式和 username 唯一性
  - 驗證密碼長度（最少 6 字符）
  - 使用 bcrypt 雜湊密碼（saltRounds: 10）
  - 返回成功/失敗訊息
  
- [ ] 實作 `POST /auth/login` 端點
  - 支援 email 或 username 登入
  - 驗證密碼
  - 建立 Session（express-session）
  - 返回使用者資訊

- [ ] 實作 `POST /auth/logout` 端點
  - 清除 Session

- [ ] 實作 `GET /auth/me` 端點
  - 驗證 Session，返回當前使用者資訊

- [ ] 建立認證 Middleware：`verifyAuth()`
  - 檢查 Session 是否有效
  - 未認證返回 401

**API 測試（使用 curl 或 Postman）**：
```bash
# 註冊
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","username":"testuser","password":"password123"}'

# 登入
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{"email":"user@example.com","password":"password123"}'

# 驗證 Session
curl http://localhost:3000/auth/me -b cookies.txt

# 登出
curl -X POST http://localhost:3000/auth/logout -b cookies.txt
```

**預計時間**：8 小時

---

#### Task 3.2：前端認證頁面與邏輯整合
- [ ] 連接前端登入表單到後端 API
- [ ] 連接前端註冊表單到後端 API
- [ ] 實作登出功能
- [ ] 實作受保護路由（PrivateRoute）
  - 檢查 Session/認證狀態
  - 未登入重導向至登入頁
- [ ] 建立認證服務 (`authService.ts`)
  - `login(email, password)` 或 `login(username, password)`
  - `register(email, username, password)` 
  - `logout()`
  - `getCurrentUser()`
- [ ] 處理 API 錯誤訊息（帳號重複、密碼錯誤等）
- [ ] 測試完整的登入/登出流程

**預計時間**：6 小時

---

### Phase 4：景點管理（Attractions）
**目標**：實作景點的 CRUD 和搜尋功能

#### Task 4.1：後端景點 API
- [ ] 實作 `POST /api/attractions` 建立景點
- [ ] 實作 `GET /api/attractions` 獲取景點列表
- [ ] 實作 `GET /api/attractions/search` 搜尋景點（Google Places API）
- [ ] 實作 `GET /api/attractions/:id` 獲取景點詳情
- [ ] 實作 `PATCH /api/attractions/:id` 編輯景點
- [ ] 實作 `DELETE /api/attractions/:id` 刪除景點
- [ ] 建立 Geocoding 輔助端點：`POST /api/maps/geocode`

**預計時間**：10 小時

---

#### Task 4.2：前端景點頁面與 API 整合
- [ ] 建立景點服務 (`attractionService.ts`)
  - `fetchAttractions(page, filters)`
  - `fetchAttractionById(id)`
  - `createAttraction(data)`
  - `updateAttraction(id, data)`
  - `deleteAttraction(id)`
  - `searchAttractions(query)`

- [ ] 連接景點列表頁面到 API
  - 獲取真實資料
  - 實現搜尋、篩選、分頁功能

- [ ] 連接景點詳情頁面到 API
  - 顯示完整資訊
  - 實現編輯和刪除功能

- [ ] 連接景點搜尋功能到 Google Places API（通過後端）
  - 搜尋結果顯示
  - 結果可新增為景點

**預計時間**：8 小時

---

### Phase 5：住宿管理（Accommodations）
**目標**：實作住宿的 CRUD 和搜尋，邏輯與景點相同

#### Task 5.1：後端住宿 API
- [ ] 實作 `POST /api/accommodations` 建立住宿
- [ ] 實作 `GET /api/accommodations` 獲取列表
- [ ] 實作 `GET /api/accommodations/search` 搜尋住宿
- [ ] 實作 `GET /api/accommodations/:id` 詳情
- [ ] 實作 `PATCH /api/accommodations/:id` 編輯
- [ ] 實作 `DELETE /api/accommodations/:id` 刪除

**預計時間**：8 小時

---

#### Task 5.2：前端住宿頁面與 API 整合
- [ ] 建立住宿服務 (`accommodationService.ts`)
- [ ] 連接住宿列表頁面到 API
- [ ] 連接住宿詳情頁面到 API
- [ ] 連接住宿搜尋功能

**預計時間**：8 小時

---

### Phase 4.5：景點時間和預訂 ⭐ 新增
**目標**：為景點添加時間和預訂功能

#### Task 4.5.1：後端景點時間欄位
- [ ] 更新 `ItineraryAttraction` 表結構
  - 新增 `startTime`（HH:MM）
  - 新增 `expectedDuration`（HH:MM）
  - 新增 `isReserved` 和 `reservationNotes`
- [ ] 更新景點 API 端點以支援新欄位

**預計時間**：4 小時

---

#### Task 4.5.2：前端景點時間 UI
- [ ] 在景點詳情頁添加時間選擇器
- [ ] 新增預期停留時間輸入
- [ ] 新增預訂複選框和備註欄位

**預計時間**：6 小時

---

### Phase 5：住宿管理（Accommodations）
**目標**：實作住宿的 CRUD 和搜尋，邏輯與景點相同

#### Task 5.1：後端住宿 API
- [ ] 實作 `POST /api/accommodations` 建立住宿
- [ ] 實作 `GET /api/accommodations` 獲取列表
- [ ] 實作 `GET /api/accommodations/search` 搜尋住宿
- [ ] 實作 `GET /api/accommodations/:id` 詳情
- [ ] 實作 `PATCH /api/accommodations/:id` 編輯
- [ ] 實作 `DELETE /api/accommodations/:id` 刪除

**預計時間**：8 小時

---

#### Task 5.2：前端住宿頁面與 API 整合
- [ ] 建立住宿服務 (`accommodationService.ts`)
- [ ] 連接住宿列表頁面到 API
- [ ] 連接住宿詳情頁面到 API
- [ ] 連接住宿搜尋功能

**預計時間**：6 小時

---

### Phase 5.5：交通管理 ⭐ 新增
**目標**：實現景點間的交通管理

#### Task 5.5.1：後端交通 API
- [ ] 建立 `ItineraryTransport` 資料表
- [ ] 實作交通 CRUD API
  - `POST /api/itineraries/:id/transports` - 新增交通
  - `PATCH /api/itineraries/:id/transports/:transportId` - 編輯交通
  - `DELETE /api/itineraries/:id/transports/:transportId` - 刪除交通
- [ ] 集成 Google Directions API
  - 計算距離和時間（供參考）
  - 返回官方估計值

**欄位**：
- 起終點座標、交通方式（使用者填寫）
- 預計耗時、預計費用
- 預訂狀態、備註
- Google API 返回的距離和時間

**預計時間**：8 小時

---

#### Task 5.5.2：前端交通 UI
- [ ] 在行程詳情頁添加交通新增表單
- [ ] 交通方式輸入（自由文本或預設選項）
- [ ] 時間和費用輸入
- [ ] 預訂複選框和備註
- [ ] 在時間軸上顯示交通項目
  - 格式：「搭 [交通方式] → [預計耗時]」
  - 顯示 Google 官方估計時間（作為參考）
- [ ] 交通編輯和刪除功能

**預計時間**：8 小時

---

### Phase 6：行程管理 + 時間軸
**目標**：實現完整的時間軸視圖

#### Task 6.1：後端行程 API 和時間軸排序
- [ ] 實作 `POST /api/itineraries` 建立行程
- [ ] 實作 `GET /api/itineraries` 獲取當前使用者的行程
- [ ] 實作 `GET /api/itineraries/:id` 獲取行程詳情
- [ ] 實作 `PATCH /api/itineraries/:id` 編輯行程
- [ ] 實作 `DELETE /api/itineraries/:id` 刪除行程
- [ ] 按時間順序排列景點、交通、住宿
- [ ] 計算每項活動的時間跨度

**預計時間**：12 小時

---

#### Task 6.2：前端行程頁面和時間軸視圖
- [ ] 建立行程服務 (`itineraryService.ts`)
- [ ] 連接行程列表頁面到 API
- [ ] 連接行程詳情頁面到 API
- [ ] 時間軸視圖完整實現
  - 按時間顯示：Day 1 09:00 → 11:30 (景點)
  - Day 1 11:30 → 12:10 (交通)
  - 日期分組

**預計時間**：10 小時

---

### Phase 7：地圖整合（Google Maps API）
**目標**：實現地圖展示、互動和 API 整合

#### Task 7.1：Google Maps API 設定和後端服務
- [ ] 建立 Google Cloud 專案
- [ ] 啟用必要 API（Geocoding、Places、Directions）
- [ ] 建立 Browser Key（前端）和 Server Key（後端）
- [ ] 配置 API Key 限制和 CORS
- [ ] 在 `.env` 和 `.env.example` 中配置 API Key

- [ ] 建立後端 Maps Service
  - `geocodeAddress(address)` - 地址轉座標
  - `reverseGeocode(lat, lng)` - 座標轉地址
  - `searchPlaces(query, lat?, lng?, radius?)` - 搜尋地點
  - `getDirections(origin, destination)` - 計算路線

- [ ] 建立輔助端點：`POST /api/maps/geocode`
  - 支援地址→座標和座標→地址

- [ ] 處理 Google API 配額和錯誤
  - 重試邏輯
  - 錯誤訊息

**預計時間**：8 小時

---

#### Task 7.2：前端地圖元件與互動
- [ ] 安裝 `@react-google-maps/api`
- [ ] 建立 `GoogleMap` 主元件
  - 初始化地圖（中心：台北、縮放級別 12）
  - 處理地圖加載事件

- [ ] 建立 `Marker` 組件
  - 景點標記（藍色）
  - 住宿標記（紅色）
  - 點擊顯示資訊窗口

- [ ] 建立 `InfoWindow` 組件
  - 顯示景點/住宿名稱、地址、評分
  - 編輯/刪除按鈕（若為擁有者）

- [ ] 實作右鍵點擊地圖新增地點
  - 右鍵點擊地圖 → 顯示上下文菜單
  - 選擇「新增景點」或「新增住宿」
  - 自動 Reverse Geocoding 地址
  - 彈出表單

- [ ] 建立搜尋結果地圖標記
  - 搜尋後在地圖上高亮結果
  - 不同顏色標記

**預計時間**：10 小時

---

### Phase 8：地圖和行程可視化
**目標**：實現路線顯示和行程地圖視圖

#### Task 8.1：路線可視化
- [ ] 建立 Polyline 組件
  - 連接行程內的景點和住宿（按日期順序）

- [ ] 調用後端路線 API
  - 計算相鄰景點間的路線
  - 獲取距離和時間估計

- [ ] 在行程詳情頁顯示地圖視圖
  - 地圖上顯示該行程的所有標記
  - 高亮路線

- [ ] 日式極簡風地圖設計
  - 簡潔的色系
  - 清晰的標記和標籤

**預計時間**：6 小時

---

#### Task 8.2：前端地圖頁面和功能完善
- [ ] 建立獨立的「地圖探索」頁面
  - 顯示所有景點和住宿
  - 篩選顯示（按分類、按行程）

- [ ] 建立「行程地圖視圖」
  - 選擇行程 → 地圖上展示該行程
  - 路線和距離信息

- [ ] 地圖搜尋結果直接新增到行程
  - 搜尋後可快速新增到指定行程

- [ ] 優化地圖性能
  - 標記聚集（Marker Clustering）
  - 動態加載

**預計時間**：6 小時

---

### Phase 9：前後端整合和測試
**目標**：完整流程測試和錯誤修復

#### Task 9.1：全流程整合測試
- [ ] 登入 → 註冊 → 登出流程測試
- [ ] 景點 CRUD 完整測試
  - 建立景點
  - 編輯自己的景點
  - 嘗試編輯他人景點（應失敗）
  - 刪除景點

- [ ] 住宿 CRUD 完整測試
- [ ] 行程 CRUD 完整測試
- [ ] 景點/住宿新增到行程流程
- [ ] 地圖標記和互動測試
  - 點擊標記顯示詳情
  - 右鍵新增地點
  - 搜尋結果定位

- [ ] 路線可視化測試
- [ ] Session 持久化測試
  - 重啟後端後 Session 仍存在

**預計時間**：8 小時

---

#### Task 9.2：錯誤處理和邊界情況
- [ ] 驗證所有輸入
  - email 格式、密碼長度
  - 日期範圍有效性
  - 座標範圍檢查

- [ ] 錯誤訊息測試
  - 帳號重複、密碼錯誤
  - 資源不存在、無權限
  - Google API 失敗

- [ ] 邊界情況測試
  - 空結果集
  - 大量數據分頁
  - 並發請求

- [ ] 前端錯誤提示
  - Toast 通知或彈窗
  - 清晰的錯誤訊息

**預計時間**：6 小時

---

#### Task 9.3：性能優化和 UX 改善
- [ ] 前端優化
  - API 調用去重
  - 結果快取
  - 加載狀態指示器
  - 樂觀更新（Optimistic Updates）

- [ ] 後端優化
  - 資料庫查詢索引
  - API 響應分頁和過濾
  - 減少 Google API 調用

- [ ] UX 改善
  - 添加確認對話框（刪除操作）
  - 空狀態提示（無景點、無行程時）
  - 加載骨架屏

- [ ] 響應式設計（RWD）測試
  - 手機、平板、桌面

**預計時間**：8 小時

---

### Phase 11：文件和最終檢查
**目標**：完成所有文件和代碼清理

#### Task 10.1：文件撰寫
- [ ] 編寫 `README.md`
  - 項目介紹
  - 技術棧
  - 安裝步驟
  - 執行步驟
  - API 文件（或連結）
  - 已知限制和安全風險

- [ ] 編寫前端 `frontend/.env.example`
  ```
  VITE_GOOGLE_MAPS_JS_KEY=YOUR_BROWSER_KEY
  VITE_API_BASE_URL=http://localhost:3000
  ```

- [ ] 編寫後端 `backend/.env.example`
  ```
  PORT=3000
  CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
  DATABASE_URL=file:./dev.db
  GOOGLE_MAPS_SERVER_KEY=YOUR_SERVER_KEY
  NODE_ENV=development
  SESSION_SECRET=your-random-secret-key
  ```

- [ ] 編寫 API 文件
  - 所有端點的詳細說明
  - 請求/響應範例
  - 錯誤代碼

- [ ] 編寫部署和安全注意事項
  - Google API Key 安全警告
  - Session 和 Cookie 設定
  - CORS 配置

**預計時間**：6 小時

---

#### Task 10.2：代碼審查和清理
- [ ] 代碼風格檢查
  - 命名規範
  - 註釋質量（只註釋複雜邏輯）
  - 模組化檢查

- [ ] 移除未使用的依賴和代碼
- [ ] 環境變數檢查
  - 確保 `.env` 不在 git 中
  - `.env.example` 已提交

- [ ] git 提交和版本控制
  - `.gitignore` 包含 `.env`、`node_modules`、`dev.db`
  - 清晰的提交訊息

- [ ] 最終測試
  - 從零開始重現整個開發流程
  - 驗證所有功能正常

**預計時間**：6 小時

---

## 📊 工作量分配

| 模組 | 後端 | 前端 | 預計時間 |
|------|------|------|---------|
| Phase 1：前端環境和頁面框架 | 0h | 31h | 31h ✅ |
| Phase 2：後端環境和資料庫 | 7h | 0h | 7h |
| Phase 3：認證系統 | 8h | 6h | 14h |
| Phase 4：景點管理 | 10h | 8h | 18h |
| Phase 4.5：景點時間和預訂 ⭐ 新增 | 4h | 6h | 10h |
| Phase 5：住宿管理 | 8h | 6h | 14h |
| Phase 5.5：交通管理 ⭐ 新增 | 8h | 8h | 16h |
| Phase 6：行程管理 + 時間軸 | 12h | 10h | 22h |
| Phase 7：地圖整合 | 8h | 10h | 18h |
| Phase 8：地圖可視化 + 路線 | 6h | 12h | 18h |
| Phase 9：整合和測試 | 8h | 8h | 16h |
| Phase 10：文件和最終檢查 | 4h | 4h | 8h |
| **總計** | **83h** | **109h** | **192h** |

---

---

## 🎯 Phase 1 完成說明

**所有任務已完成 ✅**

### 前端開發伺服器
```bash
cd frontend
npm install  # 首次安裝
npm run dev  # 在 localhost:5173 啟動
```

### 已完成的功能
- ✅ 所有 12 個頁面已實作並可運行
- ✅ 搜尋和篩選功能（景點、住宿頁面）
- ✅ 行程時間軸視圖（3 個標籤頁：Timeline、Map、List）
- ✅ 地圖探索面板（搜尋結果、圖例、地圖預留區域）
- ✅ 日式極簡風設計全頁面應用
- ✅ 假資料完整整合（用戶、景點、住宿、行程）
- ✅ 假登入機制（localStorage）
- ✅ 受保護路由邏輯就位（ProtectedRoute）
- ✅ 生產構建成功（npm run build ✓）

### 快速測試
1. 在首頁點擊「Get Started」進行假登入
2. 或在登入頁輸入任意內容點擊「Login」
3. 進入儀表板後可瀏覽所有頁面
4. 景點頁面和住宿頁面支援搜尋和篩選
5. 點擊景點/住宿卡片可進入詳情頁
6. 行程詳情頁支援 Timeline/Map/List 三種視圖

### 測試帳號（假登入）
- Email: user@example.com
- Username: testuser
- 密碼：任意內容均可

### 下一步
準備開始 **Phase 2：後端環境和資料庫搭建**

---

## 🚀 開發檢查清單

### 環境和工具
- [ ] Node.js v18+ 安裝
- [ ] npm 或 yarn 可用
- [ ] Git 初始化
- [ ] Google Cloud 帳號和專案
- [ ] VS Code 或其他編輯器
- [ ] Postman 或 curl（API 測試）

### 前端開發
- [ ] Vite 專案建立
- [ ] 路由頁面結構完成
- [ ] API 服務層建立
- [ ] 日式極簡風 UI 組件庫建立
- [ ] 地圖元件整合
- [ ] Session 和認證狀態管理

### 後端開發
- [ ] Express 應用架構
- [ ] Prisma ORM 設定
- [ ] SQLite 資料庫初始化
- [ ] 認證 Middleware
- [ ] CORS 設定
- [ ] Google Maps API 服務

### 測試和質量
- [ ] API 端點手動測試（curl/Postman）
- [ ] 前端功能測試
- [ ] 錯誤處理驗證
- [ ] Session 持久化驗證
- [ ] 響應式設計測試
- [ ] 性能基準測試

### 文件和部署
- [ ] README 完成
- [ ] `.env.example` 兩側都有
- [ ] API 文件（或 swagger）
- [ ] `.gitignore` 正確配置
- [ ] Git 提交清晰

---

## ⚠️ 注意事項

### Google Maps API
- 🔑 **API Key 安全**：不要在代碼中暴露 Server Key，只在後端使用
- 💳 **配額管理**：監控 API 使用量，避免超出免費額度
- 🔒 **Browser Key 限制**：配置為只允許 `http://localhost:5173/*`

### 資料庫
- 📁 `dev.db` 不上傳到 git（已在 `.gitignore`）
- 🔄 使用 Prisma 遷移進行版本管理
- 💾 定期備份開發資料

### 前端
- ⚡ 使用 Vite 而非 Create React App（速度快）
- 📦 最小化依賴數量
- 🎨 日式極簡風設計在 TailwindCSS 中實現

### 後端
- ✅ 所有輸入必須驗證
- 🛡️ 使用 bcrypt 雜湊密碼
- 🚫 實施 CSRF 保護（如果使用 Cookie）
- 📝 記錄錯誤和重要事件

---

## 📞 遇到問題時

### 常見問題排查

**前端無法連線到後端**
- 檢查後端是否在 localhost:3000 執行
- 檢查 CORS 設定
- 檢查 `.env` 中的 `VITE_API_BASE_URL`

**Google Maps API 不顯示**
- 驗證 Browser Key 已配置
- 檢查 API Key 限制設定
- 查看瀏覽器控制台錯誤訊息

**Session 問題**
- 檢查 Cookie 是否被瀏覽器儲存
- 驗證 Session Secret 已設定
- 檢查 SQLite Session 儲存是否初始化

**資料庫遷移失敗**
- 刪除 `dev.db` 和 `prisma/migrations` 文件夾
- 重新執行 `prisma migrate dev --name init`

---

## 📅 時間管理建議

- **每天工作時間**：6-8 小時
- **每週休息**：1-2 天
- **週期檢查**：每個 Phase 結束時評估進度

**實際進度可能因以下因素而異**：
- 對技術棧的熟悉度
- Google Maps API 集成複雜度
- 除錯時間
- 意外延遲

---

**計劃更新日期**：2025-12-30  
**下次評估日期**：Phase 1 結束

---

## 🎯 Phase 1 完成說明（更新）

**Phase 1 基礎框架 + 時間和交通功能已完成 ✅**

### 前端開發伺服器
```bash
cd frontend
npm install  # 首次安裝
npm run dev  # 在 localhost:5173 啟動
```

### ⭐ 新增的功能（第二次迭代）

#### 1. 景點時間和預訂表單
- ✅ 景點詳情頁新增「新增到行程」區塊
- ✅ 開始時間輸入（HH:MM）
- ✅ 預期停留時間輸入（HH:MM）
- ✅ 預訂複選框
- ✅ 預訂備註欄位

#### 2. 行程時間軸視圖完全重構
- ✅ Timeline 視圖：按時間順序排列所有項目
  - 景點：顯示開始時間、結束時間（自動計算）、停留時間、預訂狀態
  - 交通：顯示交通方式、預計耗時、費用、Google 參考數據
  - 住宿：顯示住宿名稱、地址、房型、價格
- ✅ 按日期分組
- ✅ 在同一天內按時間順序排列
- ✅ 彩色邊框區分項目類型（藍色景點、橙色交通、黃色住宿）

#### 3. 交通新增表單
- ✅ 行程詳情頁添加「+ Add Transport」按鈕
- ✅ 交通方式自由文本輸入（MRT、公車、計程車、步行等）
- ✅ 預計耗時（HH:MM）輸入
- ✅ 預計費用輸入
- ✅ 預訂複選框
- ✅ 預訂備註欄位
- ✅ 顯示 Google Directions API 參考數據（距離、官方估計時間）

### 新增的 TypeScript 類型定義
```typescript
// 交通資料結構
export interface ItineraryTransport {
  id: number;
  itineraryId: number;
  fromLatitude: number;
  fromLongitude: number;
  toLatitude: number;
  toLongitude: number;
  transportMode: string;
  estimatedDuration: string; // HH:MM
  estimatedCost?: number;
  isReserved: boolean;
  reservationNotes?: string;
  googleDistance?: string;
  googleDuration?: string;
}

// 時間軸項目聯合類型
export type TimelineItem = 
  | ({ type: 'attraction' } & ItineraryAttraction)
  | ({ type: 'transport' } & ItineraryTransport)
  | ({ type: 'accommodation' } & ItineraryAccommodation);
```

### 新增的假資料
- `mockTransports`：2 個交通記錄示例
  - MRT：台北101 → 鼎泰豐（20分鐘）
  - 公車：鼎泰豐 → 故宮博物院（35分鐘）
- 更新 `mockItineraries` 的景點包含完整的時間和預訂信息

### 快速測試流程

1. **啟動應用**
   ```bash
   cd frontend && npm run dev
   ```
   訪問 http://localhost:5173

2. **登入**
   - 點擊首頁「Get Started」或導航到 /login
   - 輸入任意內容點擊登入

3. **查看行程時間軸**
   - 導航到「Itineraries」
   - 點擊「台北三日遊」

4. **時間軸 Timeline 視圖顯示**
   ```
   Day 1 (2026-01-15)
   ├─ 09:00-11:00 🎯 台北101 (2h 停留, ✓已預訂)
   ├─ 11:00-11:20 🚌 搭 MRT (20min, 參考:15min/1.2km)
   └─ 12:00-13:30 🎯 鼎泰豐 (1.5h 停留, ✓已預訂-已訂位,2人)
   
   Day 2 (2026-01-16)
   └─ 10:00-12:30 🎯 故宮博物院 (2.5h 停留)
   
   Day 3 (2026-01-17)
   └─ 15:00-17:00 🎯 陽明山溫泉 (2h 停留)
   ```

5. **新增交通**
   - 在行程詳情頁點擊「+ Add Transport」
   - 填寫：交通方式、耗時、費用、預訂狀態

6. **查看景點詳情**
   - 導航到「Attractions」
   - 點擊任一景點卡片
   - 看到「新增到行程」區塊
   - 設定開始時間、停留時間、預訂信息

### 文件修改清單
- ✅ `frontend/src/types/index.ts` - 新增交通和時間欄位類型
- ✅ `frontend/src/mocks/data.ts` - 新增交通假資料和時間數據
- ✅ `frontend/src/pages/ItineraryDetailPage.jsx` - 時間軸重構，新增交通表單
- ✅ `frontend/src/pages/AttractionDetailPage.jsx` - 新增景點時間和預訂表單
- ✅ `spec.md` - 交通管理功能規格
- ✅ `plan.md` - Phase 4.5 和 5.5 規劃

### 下一步
準備開始 **Phase 2：後端環境和資料庫搭建**
