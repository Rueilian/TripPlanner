# Phase 8：Google Maps API 集成 - 完整設定指南

## 📋 完成步驟

### Step 1：Google Cloud 專案設定（30分鐘）
#### 1.1 建立 Google Cloud 專案
1. 訪問 https://console.cloud.google.com/
2. 登入你的 Google 帳號
3. 點擊「選擇專案」→「新建專案」
4. 專案名稱：`TripPlanner` 或你偏好的名稱
5. 點擊「建立」，等待 1-2 分鐘

#### 1.2 啟用必要的 API
在 Google Cloud Console 中，前往「API 與服務」→「啟用 API 和服務」

需要啟用的 API（搜尋並啟用）：
1. **Google Maps JavaScript API**（前端地圖顯示）
2. **Maps JavaScript API** （地圖基礎服務）
3. **Geocoding API**（地址轉座標）
4. **Directions API**（路線規劃）
5. **Places API**（地點搜尋）

### Step 2：建立 API Keys（20分鐘）

#### 2.1 建立 Browser Key（前端使用）
1. 前往「認證」→「認證資料」
2. 點擊「建立認證資料」→「API 金鑰」
3. 複製 Browser Key，保存到安全地方
4. 點擊 Key 名稱進行限制設定：
   - **應用程式限制**：選擇「HTTP 參照者（網站）」
   - 新增：`http://localhost:5173/*`
   - 新增：`http://127.0.0.1:5173/*`
   - **API 限制**：只選擇 Google Maps JavaScript API
5. 儲存

#### 2.2 建立 Server Key（後端使用）
1. 點擊「建立認證資料」→「API 金鑰」
2. 複製 Server Key
3. 點擊 Key 名稱進行限制設定：
   - **應用程式限制**：選擇「IP 地址」
   - 新增：`127.0.0.1`（開發環境）
   - 新增：`::1`（IPv6 本地地址）
   - **API 限制**：選擇 Geocoding API、Directions API、Places API
4. 儲存

### Step 3：環境變數配置（10分鐘）

#### 3.1 前端環境變數（.env）
```bash
# frontend/.env
VITE_GOOGLE_MAPS_API_KEY=YOUR_BROWSER_KEY_HERE
VITE_API_BASE_URL=http://localhost:3000
```

#### 3.2 後端環境變數（.env）
```bash
# backend/.env
GOOGLE_MAPS_SERVER_KEY=YOUR_SERVER_KEY_HERE
GOOGLE_MAPS_API_KEY=YOUR_BROWSER_KEY_HERE
PORT=3000
DATABASE_URL=file:./dev.db
NODE_ENV=development
```

### Step 4：前端 Google Maps 依賴（10分鐘）

#### 4.1 安裝 Google Maps React 套件
```bash
cd frontend
npm install @react-google-maps/api
npm install --save-dev @types/google.maps
```

#### 4.2 驗證安裝
```bash
npm list @react-google-maps/api
```

### Step 5：後端 Google Maps 服務（30分鐘）

#### 5.1 安裝後端依賴
```bash
cd backend
npm install @googlemaps/js-client-library
# 或
npm install googlemaps
```

#### 5.2 建立 Google Maps 服務文件
在 `backend/src/services/mapsService.ts` 創建

功能包括：
- `geocodeAddress(address)` - 地址轉座標
- `reverseGeocode(lat, lng)` - 座標轉地址  
- `getDirections(origin, destination)` - 計算路線
- `searchPlaces(query, lat, lng, radius)` - 搜尋地點

### Step 6：建立地圖 API 端點（30分鐘）

#### 6.1 後端路由
在 `backend/src/routes/mapsRoutes.ts` 建立：
```
POST /api/maps/geocode - 地址轉座標/座標轉地址
POST /api/maps/directions - 計算路線距離和時間
GET /api/maps/places/search - 搜尋地點
```

#### 6.2 更新 Express 應用
在 `backend/src/index.ts` 註冊路由

### Step 7：前端地圖元件（1小時）

#### 7.1 建立 GoogleMap 容器元件
在 `frontend/src/components/Maps/GoogleMap.jsx`

功能：
- 初始化地圖（中心：台北、縮放 12）
- 載入自訂樣式（日式極簡風）
- 地圖事件處理

#### 7.2 建立 Marker 元件
在 `frontend/src/components/Maps/Marker.jsx`

功能：
- 顯示景點標記（藍色）
- 顯示住宿標記（紅色）
- 點擊時顯示資訊窗口

#### 7.3 建立 InfoWindow 元件
在 `frontend/src/components/Maps/InfoWindow.jsx`

顯示：
- 名稱、地址、評分
- 編輯/刪除/新增到行程按鈕

### Step 8：集成到現有頁面（1小時）

#### 8.1 更新行程詳情頁
在 `ItineraryDetailPage.jsx` 新增「Map」標籤
- 顯示該行程的所有景點和住宿
- 顯示連接路線

#### 8.2 更新地圖探索頁面
在 `MapExplorePage.jsx` 完整實現
- 顯示所有景點和住宿
- 搜尋和篩選
- 新增到行程快捷方式

### Step 9：完整流程測試（30分鐘）

#### 9.1 測試清單
- [ ] 地圖能正常顯示台北
- [ ] 景點標記正確显示
- [ ] 住宿標記正確顯示
- [ ] 點擊標記顯示資訊窗口
- [ ] 搜尋功能能正常工作
- [ ] 新增到行程功能可用
- [ ] 行程詳情頁地圖視圖正常

#### 9.2 API 測試
```bash
# 測試地址轉座標
curl -X POST http://localhost:3000/api/maps/geocode \
  -H "Content-Type: application/json" \
  -d '{"address":"台北101"}'

# 測試路線
curl -X POST http://localhost:3000/api/maps/directions \
  -H "Content-Type: application/json" \
  -d '{"origin":"台北101","destination":"故宮博物院"}'
```

---

## ⚠️ 重要注意事項

### 安全性
- 🔒 **不要提交 API Key 到 git**
- 📝 確保 `.env` 在 `.gitignore` 中
- 🔑 Browser Key 只能在前端使用
- 🛡️ Server Key 只能在後端使用

### 成本管理
- 💳 啟用計費帳號（Google Maps API 有免費額度）
- 📊 設定預算警告（避免超費）
- 🔍 監控 API 使用量
  - 地址編碼：$5/1000 次（首 $100 免費）
  - 路線規劃：$5/1000 次（首 $100 免費）

### 配額限制
- ⏱️ 高峰時段 QPS（每秒查詢數）有限制
- 🔄 實施重試邏輯和快取機制
- 📈 需要時可提升限制

---

## 🎯 建議實現順序

### Day 1（3小時）
1. Google Cloud 專案設定
2. API Keys 建立和限制
3. 環境變數配置
4. 前後端依賴安裝

### Day 2（4小時）
1. 後端 mapsService.ts 實現
2. 後端路由實現
3. 基本 API 測試

### Day 3（5小時）
1. 前端地圖元件實現
2. 標記和資訊窗口
3. 集成到現有頁面
4. 完整流程測試

---

## 📚 有用連結

- Google Cloud Console：https://console.cloud.google.com/
- Google Maps API 文檔：https://developers.google.com/maps/documentation/javascript
- React Google Maps 庫：https://github.com/JustFly1984/react-google-maps-api
- Geocoding API：https://developers.google.com/maps/documentation/geocoding
- Directions API：https://developers.google.com/maps/documentation/directions
- Places API：https://developers.google.com/maps/documentation/places/web-service

---

## ✅ 準備開始？

當你完成 Step 1-3（Google Cloud 設定和環境變數）後，告訴我，我會幫你：
1. 實現後端 mapsService.ts
2. 建立前端地圖元件
3. 整合到應用中

