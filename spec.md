# Trip Planner - 旅遊規劃應用規格書

## 📌 項目概述

**應用名稱**：Trip Planner（旅遊規劃工具）

**核心目標**：讓使用者能夠規劃完整的旅遊行程，包含景點探索、住宿選擇、交通規劃，並在地圖上視化整個行程。

**技術架構**：前後端分離（React + Node.js/Express）

---

## 🎯 核心功能模組

### 1️⃣ 認證系統（Auth）

#### 功能需求
- ✅ **使用者註冊**
  - 輸入：email、username、password
  - 密碼需雜湊儲存（bcrypt）
  - email 和 username 必須唯一
  - 密碼長度最少 6 字符
  - email 格式驗證

- ✅ **使用者登入**
  - 支援 email 或 username 登入
  - Session + Cookie 機制（express-session）
  - 登入成功後重導向至首頁
  - 登入失敗顯示錯誤提示

- ✅ **使用者登出**
  - 清除 Session 和 Cookie
  - 重導向至登入頁

- ✅ **會話管理**
  - 未登入者無法存取受保護路由
  - 自動檢查 Cookie 中的 Session ID

#### API 端點
```
POST   /auth/register       - 註冊
POST   /auth/login          - 登入
POST   /auth/logout         - 登出
GET    /auth/me             - 取得當前使用者資訊
```

#### 資料表：Users
```javascript
{
  id: number (PK),
  email: string (UNIQUE),
  username: string (UNIQUE),
  passwordHash: string,
  createdAt: datetime,
  updatedAt: datetime
}
```

---

### 2️⃣ 行程管理（Itineraries）

#### 功能需求
- ✅ **建立行程**
  - 輸入：行程名稱、開始日期、結束日期、描述（可選）
  - 自動關聯至當前登入使用者
  - 支援多個行程

- ✅ **查看行程列表**
  - 只顯示當前登入使用者的行程
  - 支援按日期排序或編輯時間排序

- ✅ **查看行程詳情**
  - 顯示行程名稱、日期範圍、描述
  - 顯示該行程包含的所有景點和住宿
  - 顯示地圖上的完整路線（連接所有景點）

- ✅ **編輯行程**
  - 修改行程名稱、日期、描述
  - 只有擁有者可編輯

- ✅ **刪除行程**
  - 級聯刪除行程內的景點和住宿關聯
  - 只有擁有者可刪除

- ✅ **行程內日期排序**
  - 景點和住宿可按日期排列
  - 同日期內可調整順序

#### API 端點
```
POST   /api/itineraries                    - 建立行程
GET    /api/itineraries                    - 獲取當前使用者的所有行程
GET    /api/itineraries/:id                - 獲取特定行程詳情
PATCH  /api/itineraries/:id                - 編輯行程
DELETE /api/itineraries/:id                - 刪除行程
POST   /api/itineraries/:id/attractions    - 新增景點到行程
DELETE /api/itineraries/:id/attractions/:attractionId - 從行程移除景點
POST   /api/itineraries/:id/accommodations - 新增住宿到行程
DELETE /api/itineraries/:id/accommodations/:accommodationId - 從行程移除住宿
```

#### 資料表：Itineraries
```javascript
{
  id: number (PK),
  userId: number (FK to Users),
  title: string,
  description: string (nullable),
  startDate: date,
  endDate: date,
  createdAt: datetime,
  updatedAt: datetime
}
```

#### 資料表：ItineraryAttraction (中間表)
```javascript
{
  id: number (PK),
  itineraryId: number (FK),
  attractionId: number (FK),
  dayIndex: number (第幾天，1-based),
  orderIndex: number (同日期內的順序),
  startTime: string (HH:MM格式，該景點開始時間),
  expectedDuration: string (HH:MM格式，預期停留時間),
  isReserved: boolean (是否已預訂),
  reservationNotes: string (預訂備註，nullable),
  notes: string (nullable，該行程內的備註),
  createdAt: datetime
}
```

#### 資料表：ItineraryAccommodation (中間表)
```javascript
{
  id: number (PK),
  itineraryId: number (FK),
  accommodationId: number (FK),
  dayIndex: number (第幾天，1-based),
  notes: string (nullable),
  createdAt: datetime
}
```

---

### 3️⃣ 景點管理（Attractions）

#### 功能需求
- ✅ **搜尋景點**
  - 使用 Google Places API 搜尋景點
  - 按關鍵字搜尋（如「餐廳」、「博物館」）
  - 支援按分類篩選（如「餐廳」、「飯店」、「文化景點」）
  - 搜尋結果顯示在地圖上

- ✅ **建立景點**
  - 從搜尋結果中選擇，或手動輸入
  - 輸入：名稱、地址、座標（自動由 Geocoding 填入）、分類、描述、評分
  - 如果手動輸入地址，自動進行 Geocoding
  - 只有登入使用者可建立

- ✅ **查看景點**
  - 公開景點列表（所有使用者可見其他使用者的景點）
  - 個人景點列表（只看自己的景點）
  - 景點詳情頁：顯示位置、分類、評分、備註

- ✅ **編輯景點**
  - 修改名稱、描述、評分、備註等
  - 只有擁有者可編輯

- ✅ **刪除景點**
  - 級聯刪除與行程的關聯
  - 只有擁有者可刪除

- ✅ **地圖互動**
  - 點擊地圖新增景點（自動 Geocoding 該座標反向查詢地址）
  - 點擊地圖上的景點標記查看詳情

#### API 端點
```
GET    /api/attractions                    - 獲取所有景點（含分頁和篩選）
GET    /api/attractions/search             - 使用 Google Places API 搜尋
GET    /api/attractions/:id                - 獲取景點詳情
POST   /api/attractions                    - 建立景點
PATCH  /api/attractions/:id                - 編輯景點
DELETE /api/attractions/:id                - 刪除景點
POST   /api/attractions/geocode            - Geocoding 地址轉座標或反向查詢
```

#### 資料表：Attractions
```javascript
{
  id: number (PK),
  userId: number (FK to Users),
  title: string,
  description: string (nullable),
  address: string,
  latitude: float,
  longitude: float,
  category: string (enum: 'restaurant', 'museum', 'park', 'historic_site', 'shopping', 'other'),
  rating: float (0-5, nullable),
  notes: string (nullable),
  createdAt: datetime,
  updatedAt: datetime
}
```

---

### 4️⃣ 住宿管理（Accommodations）

#### 功能需求
- ✅ **搜尋住宿**
  - 使用 Google Places API 搜尋住宿
  - 按關鍵字搜尋（如「飯店」、「青年旅舍」）
  - 搜尋結果顯示在地圖上

- ✅ **建立住宿**
  - 從搜尋結果中選擇，或手動輸入
  - 輸入：名稱、地址、座標、房型、價格（可選）、描述、評分
  - 自動 Geocoding 地址

- ✅ **查看住宿**
  - 公開住宿列表
  - 個人住宿列表
  - 住宿詳情頁

- ✅ **編輯和刪除住宿**
  - 只有擁有者可操作

- ✅ **地圖互動**
  - 點擊地圖新增住宿
  - 點擊標記查看詳情

#### API 端點
```
GET    /api/accommodations                 - 獲取所有住宿
GET    /api/accommodations/search          - 搜尋住宿
GET    /api/accommodations/:id             - 獲取住宿詳情
POST   /api/accommodations                 - 建立住宿
PATCH  /api/accommodations/:id             - 編輯住宿
DELETE /api/accommodations/:id             - 刪除住宿
```

#### 資料表：Accommodations
```javascript
{
  id: number (PK),
  userId: number (FK to Users),
  title: string,
  description: string (nullable),
  address: string,
  latitude: float,
  longitude: float,
  roomType: string (enum: 'hotel', 'hostel', 'airbnb', 'resort', 'other'),
  pricePerNight: float (nullable),
  rating: float (0-5, nullable),
  notes: string (nullable),
  createdAt: datetime,
  updatedAt: datetime
}
```

---

### 5️⃣ 交通管理（Transport） ⭐ 新增

#### 功能需求
- ✅ **建立交通**
  - 在行程中的景點之間添加交通記錄
  - 輸入：起點座標、終點座標、交通方式（使用者填寫）、預計耗時（HH:MM）、預計費用、預訂狀態、備註
  - 後端調用 Google Directions API 計算實際距離和官方估計時間（供參考）

- ✅ **編輯交通**
  - 修改交通方式、耗時、費用、預訂狀態等
  - 只有行程擁有者可編輯

- ✅ **刪除交通**
  - 從行程中移除交通記錄
  - 只有行程擁有者可刪除

#### API 端點
```
POST   /api/itineraries/:id/transports              - 新增交通到行程
PATCH  /api/itineraries/:id/transports/:transportId - 編輯交通
DELETE /api/itineraries/:id/transports/:transportId - 刪除交通
GET    /api/maps/directions                         - 調用 Google Directions API
```

#### 資料表：ItineraryTransport (中間表)
```javascript
{
  id: number (PK),
  itineraryId: number (FK),
  fromLatitude: float,
  fromLongitude: float,
  toLatitude: float,
  toLongitude: float,
  transportMode: string (使用者填寫，如 'MRT', 'Bus', 'Taxi', 'Walk', 'Car'),
  estimatedDuration: string (HH:MM格式，使用者估計),
  estimatedCost: float (nullable，使用者估計費用),
  isReserved: boolean (是否已預訂),
  reservationNotes: string (預訂備註，nullable),
  dayIndex: number (第幾天),
  orderIndex: number (該天內的順序),
  googleDistance: string (Google API 返回的距離，供參考),
  googleDuration: string (Google API 返回的時間，供參考),
  createdAt: datetime,
  updatedAt: datetime
}
```

---

### 6️⃣ 地圖互動（Maps）

#### 功能需求
- ✅ **地圖載入**
  - 使用 Google Maps JavaScript API
  - 預設中心座標：台北（25.0330, 121.5654）或使用者上次瀏覽位置
  - 支援縮放、拖曳、全屏模式

- ✅ **標記顯示**
  - 景點標記（藍色圖示）
  - 住宿標記（紅色圖示）
  - 支援自定義圖示

- ✅ **點擊標記**
  - 顯示資訊窗口（Info Window）
  - 顯示名稱、地址、評分、分類
  - 提供「編輯」、「刪除」按鈕（若為擁有者）

- ✅ **點擊地圖新增景點/住宿**
  - 右鍵點擊地圖 → 顯示快捷菜單
  - 選擇「新增景點」或「新增住宿」
  - 自動 Reverse Geocoding 獲取地址
  - 彈出表單填寫詳情

- ✅ **搜尋結果視化**
  - 搜尋景點/住宿後，搜尋結果在地圖上標記
  - 點擊搜尋結果 → 地圖定位到該位置

- ✅ **路線顯示**
  - 行程詳情頁：使用 Google Directions API
  - 連接該行程內所有景點（按日期和順序）
  - 計算總距離和估計時間

- ✅ **多個行程支援**
  - 同時顯示多個行程的標記
  - 可切換顯示/隱藏特定行程

#### 前端元件
```
<GoogleMap>
  - center, zoom
  - onClick 事件
  - onRightClick 事件

<Marker>
  - position (lat, lng)
  - icon
  - onClick
  - InfoWindow

<SearchBox>
  - 輸入關鍵字
  - 結果列表

<RoutePolyline>
  - 路線可視化
```

#### Google Maps API 使用
- **Maps JavaScript API**：地圖、標記、資訊窗口
- **Geocoding API**：地址轉座標、反向查詢
- **Places API**：搜尋景點/住宿
- **Directions API**：計算路線和距離

---

## 🗺️ 網頁導覽地圖（Sitemap）

### 路由結構

```
/
├─ / (首頁 - Home)
│  ├─ 訪客版本：登入/註冊按鈕
│  └─ 登入後：快速導航卡片
│
├─ /auth
│  ├─ /login (登入頁)
│  └─ /register (註冊頁)
│
├─ /dashboard (儀表板 - 需登入)
│  ├─ 歡迎訊息
│  ├─ 最近行程列表
│  ├─ 快速統計（景點數、住宿數、行程數）
│  └─ 快速操作按鈕（新增行程、新增景點等）
│
├─ /explore (探索 - 需登入)
│  ├─ /map (地圖探索 ⭐ 核心頁面)
│  │  ├─ 全屏地圖
│  │  ├─ 左側面板：搜尋、篩選、景點/住宿列表
│  │  ├─ 右鍵新增景點/住宿
│  │  └─ 地圖標記互動
│  │
│  ├─ /attractions (景點列表)
│  │  ├─ 景點卡片網格
│  │  ├─ 搜尋和篩選功能
│  │  ├─ 分頁
│  │  └─ 「新增景點」按鈕
│  │
│  └─ /accommodations (住宿列表)
│     ├─ 住宿卡片網格
│     ├─ 搜尋和篩選功能
│     ├─ 分頁
│     └─ 「新增住宿」按鈕
│
├─ /itineraries (行程 - 需登入)
│  ├─ / (行程列表)
│  │  ├─ 行程卡片列表
│  │  ├─ 排序選項（日期、建立時間）
│  │  └─ 「新增行程」按鈕
│  │
│  └─ /:id (行程詳情)
│     ├─ 行程基本資訊
│     ├─ 日期時間軸
│     │  ├─ Day 1
│     │  │  ├─ 景點列表
│     │  │  └─ 住宿
│     │  ├─ Day 2
│     │  └─ ...
│     ├─ 地圖視圖（路線可視化）
│     ├─ 距離和時間統計
│     ├─ 編輯、刪除行程按鈕
│     ├─ 「新增景點」按鈕
│     └─ 「新增住宿」按鈕
│
├─ /attractions (景點詳情 - 需登入)
│  └─ /:id (景點詳情頁)
│     ├─ 景點照片/名稱
│     ├─ 地址、座標、分類
│     ├─ 評分、備註
│     ├─ 編輯、刪除按鈕（若為擁有者）
│     ├─ 「新增到行程」按鈕
│     └─ 地圖預覽
│
├─ /accommodations (住宿詳情 - 需登入)
│  └─ /:id (住宿詳情頁)
│     ├─ 住宿名稱、照片
│     ├─ 地址、座標、房型
│     ├─ 價格、評分、備註
│     ├─ 編輯、刪除按鈕（若為擁有者）
│     ├─ 「新增到行程」按鈕
│     └─ 地圖預覽
│
├─ /profile (個人資料 - 需登入)
│  ├─ 用戶信息（email、username）
│  ├─ 修改密碼
│  └─ 登出按鈕
│
└─ /404 (404 Not Found)
   └─ 回到首頁連結
```

### 頁面層級關係圖

```
公開頁面（無需登入）
├─ 首頁 /
├─ 登入 /login
└─ 註冊 /register

受保護頁面（需登入）
├─ 儀表板 /dashboard
│
├─ 探索區域 /explore
│  ├─ 地圖探索 /explore/map ⭐
│  ├─ 景點列表 /explore/attractions
│  └─ 住宿列表 /explore/accommodations
│
├─ 行程管理 /itineraries
│  ├─ 行程列表 /itineraries
│  └─ 行程詳情 /itineraries/:id
│
├─ 資源詳情 
│  ├─ 景點詳情 /attractions/:id
│  └─ 住宿詳情 /accommodations/:id
│
└─ 個人資料 /profile
```

### 頁面組件結構

#### 公開頁面（無認證）
```
首頁 (/)
├─ Header
│  ├─ Logo
│  ├─ 導航連結（登入、註冊）
│  └─ 語言選擇（可選）
├─ Hero Section
│  ├─ 應用標題和說明
│  └─ 登入/註冊按鈕
├─ 功能介紹卡片
└─ Footer

登入頁 (/login)
├─ Header（簡化）
├─ 登入表單
│  ├─ Email/Username 輸入框
│  ├─ 密碼輸入框
│  ├─ 登入按鈕
│  └─ 「沒有帳號？註冊」連結
└─ Footer

註冊頁 (/register)
├─ Header（簡化）
├─ 註冊表單
│  ├─ Email 輸入框
│  ├─ Username 輸入框
│  ├─ 密碼輸入框
│  ├─ 確認密碼輸入框
│  ├─ 註冊按鈕
│  └─ 「已有帳號？登入」連結
└─ Footer
```

#### 受保護頁面（需認證）- 含側邊欄
```
所有受保護頁面統一結構
├─ Header
│  ├─ Logo
│  ├─ 中央導航（搜尋、首選項）
│  └─ 右側（使用者下拉選單、登出）
├─ Sidebar
│  ├─ 導航菜單
│  │  ├─ 儀表板 /dashboard
│  │  ├─ 地圖探索 /explore/map
│  │  ├─ 景點列表 /explore/attractions
│  │  ├─ 住宿列表 /explore/accommodations
│  │  ├─ 行程列表 /itineraries
│  │  └─ 個人資料 /profile
│  └─ 快速操作按鈕
│     ├─ 新增行程
│     ├─ 新增景點
│     └─ 新增住宿
├─ Main Content Area
│  └─ 頁面內容（各不相同）
└─ Footer

儀表板 (/dashboard)
├─ 歡迎區域
│  └─ 「歡迎回來，[Username]」
├─ 快速統計卡片
│  ├─ 行程總數
│  ├─ 景點總數
│  ├─ 住宿總數
│  └─ 最近行程
├─ 最近活動列表
└─ 快速操作區域

地圖探索頁面 (/explore/map) ⭐ 核心頁面
├─ 左側面板
│  ├─ 搜尋框（地點、景點名稱）
│  ├─ 篩選選項
│  │  ├─ 分類篩選（景點類型）
│  │  ├─ 評分篩選
│  │  └─ 住宿房型篩選
│  ├─ 搜尋結果列表
│  │  └─ 景點/住宿卡片（可點擊定位到地圖）
│  └─ 圖例說明
├─ 中央地圖
│  ├─ Google Map 主體
│  ├─ 景點標記（藍色）
│  ├─ 住宿標記（紅色）
│  ├─ Info Window（點擊標記顯示）
│  └─ 搜尋結果高亮標記
└─ 右側操作欄（可選）
   ├─ 地圖控制（全屏、重置視圖）
   └─ 圖層開關

景點列表頁 (/explore/attractions)
├─ 搜尋和篩選區域
│  ├─ 關鍵字搜尋框
│  ├─ 分類篩選
│  ├─ 評分篩選
│  └─ 「新增景點」按鈕
├─ 景點卡片網格
│  ├─ 景點名稱
│  ├─ 地址
│  ├─ 分類標籤
│  ├─ 評分星級
│  └─ 「查看詳情」連結
└─ 分頁控制

景點詳情頁 (/attractions/:id)
├─ 回溯導航（Breadcrumb）
├─ 景點信息卡片
│  ├─ 名稱、地址、座標
│  ├─ 分類、評分、備註
│  └─ 建立者、建立日期
├─ 地圖預覽（小地圖）
├─ 操作按鈕
│  ├─ 編輯（若為擁有者）
│  ├─ 刪除（若為擁有者）
│  └─ 「新增到行程」
└─ 相關內容（其他使用者的景點推薦）

住宿列表頁 (/explore/accommodations)
├─ 搜尋和篩選區域
├─ 住宿卡片網格
└─ 分頁控制

住宿詳情頁 (/accommodations/:id)
├─ 住宿信息卡片
│  ├─ 名稱、地址、座標
│  ├─ 房型、價格、評分
│  └─ 備註
├─ 地圖預覽
├─ 操作按鈕
└─ 相關內容

行程列表頁 (/itineraries)
├─ 排序選項
├─ 行程卡片列表
│  ├─ 標題、日期範圍
│  ├─ 景點數、住宿數
│  ├─ 最後修改時間
│  └─ 「查看詳情」連結
└─ 「新增行程」按鈕

行程詳情頁 (/itineraries/:id) ⭐ 重要頁面
├─ 回溯導航
├─ 行程標題和日期區域
├─ 標籤頁（Tabs）
│  ├─ 時間軸視圖
│  │  ├─ Day 1
│  │  │  ├─ 景點列表
│  │  │  ├─ 住宿
│  │  │  └─ 編輯、移除按鈕
│  │  ├─ Day 2
│  │  └─ ...
│  │
│  ├─ 地圖視圖
│  │  ├─ 行程路線（Polyline）
│  │  ├─ 景點標記
│  │  ├─ 住宿標記
│  │  └─ 距離/時間統計
│  │
│  └─ 列表視圖
│     └─ 所有景點/住宿的完整列表
│
├─ 統計信息卡片
│  ├─ 總景點數
│  ├─ 總住宿數
│  ├─ 總距離
│  └─ 預計時間
├─ 操作按鈕
│  ├─ 編輯行程
│  ├─ 刪除行程
│  ├─ 「新增景點」
│  └─ 「新增住宿」
└─ 搜尋和新增區域
   ├─ 搜尋景點/住宿
   └─ 搜尋結果快速新增

個人資料頁 (/profile)
├─ 使用者信息卡片
│  ├─ Username、Email
│  ├─ 帳號建立日期
│  └─ 修改密碼按鈕
├─ 帳戶設置
│  ├─ 語言選擇（可選）
│  └─ 主題選擇（可選）
└─ 危險區域
   └─ 登出按鈕
```

### 導航流程示意

```
訪客流程
首頁 (/) 
  → 點擊「登入」
  → 登入頁 (/login)
     → 輸入認證資訊
     → 登入成功
     → 進入儀表板 (/dashboard)

使用者流程
儀表板 (/dashboard)
  → 點擊「地圖探索」
  → 地圖頁面 (/explore/map) ⭐
     → 搜尋景點
     → 點擊搜尋結果
     → 進入景點詳情 (/attractions/:id)
     → 點擊「新增到行程」
     → 選擇行程
     → 返回地圖頁面

行程建立流程
儀表板 (/dashboard)
  → 點擊「新增行程」
  → 行程表單對話框
  → 建立行程成功
  → 進入行程詳情 (/itineraries/:id)
     → 查看時間軸視圖
     → 點擊「新增景點」
     → 地圖搜尋景點
     → 新增到行程
     → 查看更新後的時間軸
     → 切換至地圖視圖
     → 查看路線可視化
```

---

## 🏗️ 技術架構

### 前端技術棧
```
React 18 + TypeScript
├─ Vite（建置工具）
├─ React Router（路由）
├─ Axios（HTTP 客户端）
├─ TailwindCSS + Headless UI（日式極簡風 UI）
├─ Google Maps React（@react-google-maps/api）
└─ Zustand 或 Context API（狀態管理）
```

**UI 風格設計**：
- **配色**：極簡色系（白色、淺灰色、深灰色、黑色為主，點綴柔和的自然色）
- **排版**：簡潔的行距和外邊距，使用日文字型（如 Noto Sans JP）
- **元件**：圓角最小化、邊框簡潔、使用留白
- **互動**：動畫最小化，過渡平滑但快速
- **佈局**：網格系統，垂直居中，水平對齐

### 後端技術棧
```
Node.js + Express + TypeScript
├─ Prisma（ORM）
├─ SQLite（資料庫）
├─ bcrypt（密碼雜湊）
├─ express-session（會話管理）
├─ connect-sqlite3（Session 儲存）
├─ Axios（Google Maps API 調用）
└─ dotenv（環境變數）
```

### 資料庫
- **SQLite**：本地檔案型資料庫
- **Prisma Schema**：定義資料模型和關聯

### 驗證機制
- **認證**：Session + Cookie（express-session）
- **密碼雜湊**：bcrypt（saltRounds: 10）
- **CORS**：允許 `http://localhost:5173` 和 `http://127.0.0.1:5173`

---

## 📊 資料模型關係圖

```
Users (1)
  ├─ Itineraries (N)
  │   ├─ ItineraryAttraction (N)
  │   │   └─ Attractions (N)
  │   └─ ItineraryAccommodation (N)
  │       └─ Accommodations (N)
  ├─ Attractions (N)
  └─ Accommodations (N)
```

---

## 🔐 安全性要求

### 認證和授權
- ✅ 密碼必須雜湊儲存（bcrypt + salt）
- ✅ Session 儲存在 SQLite（不使用記憶體）
- ✅ Cookie 標記為 `httpOnly`、`secure`（生產環境）
- ✅ 所有受保護端點需驗證 Session

### 輸入驗證
- ✅ Email 格式驗證
- ✅ 密碼長度檢查（最少 6 字符）
- ✅ 必填欄位檢查
- ✅ 座標和日期格式驗證
- ✅ SQL 注入防護（Prisma 自動）

### 錯誤處理
- ✅ 400：請求格式錯誤或驗證失敗
- ✅ 401：未認證（缺少或無效 Session）
- ✅ 403：無權限操作（非擁有者）
- ✅ 404：資源不存在
- ✅ 500：伺服器內部錯誤

### Google Maps API 安全
- ✅ Server Key：無 IP 限制（本地開發，需在 README 標註風險）
- ✅ Browser Key：限制為 `http://localhost:5173/*`
- ✅ API Key 存於 `.env`，不提交版本控制

---

## 📁 檔案結構

### 前端
```
frontend/
├─ public/
├─ src/
│  ├─ components/
│  │  ├─ Auth/
│  │  │  ├─ LoginForm.tsx
│  │  │  └─ RegisterForm.tsx
│  │  ├─ Map/
│  │  │  ├─ GoogleMap.tsx
│  │  │  ├─ SearchBox.tsx
│  │  │  └─ MarkerInfo.tsx
│  │  ├─ Itinerary/
│  │  │  ├─ ItineraryList.tsx
│  │  │  ├─ ItineraryForm.tsx
│  │  │  └─ ItineraryDetail.tsx
│  │  ├─ Attraction/
│  │  │  ├─ AttractionList.tsx
│  │  │  ├─ AttractionForm.tsx
│  │  │  └─ AttractionSearch.tsx
│  │  ├─ Accommodation/
│  │  │  ├─ AccommodationList.tsx
│  │  │  ├─ AccommodationForm.tsx
│  │  │  └─ AccommodationSearch.tsx
│  │  └─ Layout/
│  │     ├─ Header.tsx
│  │     ├─ Sidebar.tsx
│  │     └─ Footer.tsx
│  ├─ pages/
│  │  ├─ LoginPage.tsx
│  │  ├─ RegisterPage.tsx
│  │  ├─ HomePage.tsx
│  │  ├─ ItinerariesPage.tsx
│  │  ├─ ItineraryDetailPage.tsx
│  │  ├─ AttractivesPage.tsx
│  │  ├─ AccommodationsPage.tsx
│  │  └─ NotFoundPage.tsx
│  ├─ services/
│  │  ├─ api.ts（Axios 實例）
│  │  ├─ authService.ts
│  │  ├─ itineraryService.ts
│  │  ├─ attractionService.ts
│  │  ├─ accommodationService.ts
│  │  └─ mapsService.ts
│  ├─ types/
│  │  └─ index.ts
│  ├─ App.tsx
│  ├─ main.tsx
│  └─ index.css
├─ .env.example
├─ .env（git ignore）
├─ vite.config.ts
├─ tsconfig.json
└─ package.json
```

### 後端
```
backend/
├─ src/
│  ├─ routes/
│  │  ├─ auth.ts
│  │  ├─ itineraries.ts
│  │  ├─ attractions.ts
│  │  ├─ accommodations.ts
│  │  └─ maps.ts
│  ├─ controllers/
│  │  ├─ authController.ts
│  │  ├─ itineraryController.ts
│  │  ├─ attractionController.ts
│  │  ├─ accommodationController.ts
│  │  └─ mapsController.ts
│  ├─ services/
│  │  ├─ authService.ts
│  │  ├─ itineraryService.ts
│  │  ├─ attractionService.ts
│  │  ├─ accommodationService.ts
│  │  └─ mapsService.ts（Google Maps API 整合）
│  ├─ middleware/
│  │  ├─ auth.ts
│  │  ├─ errorHandler.ts
│  │  └─ validation.ts
│  ├─ database/
│  │  └─ prisma.ts
│  ├─ types/
│  │  └─ index.ts
│  ├─ config/
│  │  ├─ env.ts
│  │  └─ cors.ts
│  ├─ app.ts
│  └─ server.ts
├─ prisma/
│  └─ schema.prisma
├─ .env.example
├─ .env（git ignore）
├─ tsconfig.json
├─ package.json
└─ dev.db（SQLite 檔案，git ignore）
```

---

**最後更新**：2025-12-30
