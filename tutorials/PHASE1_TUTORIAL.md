# TripPlanner Phase 1 實現教學指南

## 📚 目錄
1. [專案架構概述](#專案架構概述)
2. [前端初始化](#前端初始化)
3. [組件開發](#組件開發)
4. [數據管理](#數據管理)
5. [功能實現](#功能實現)
6. [測試和驗證](#測試和驗證)

---

## 專案架構概述

### 整體設計
Phase 1 專注於前端開發，建立用戶界面和基本功能，不涉及後端實現。

**核心特性：**
- React + TypeScript 前端框架
- 模擬數據（Mock Data）進行開發
- Responsive 設計支持多種屏幕
- 組件化架構便於維護

### 目錄結構
```
frontend/
├── src/
│   ├── pages/                    # 頁面組件
│   │   ├── HomePage.jsx          # 首頁
│   │   ├── LoginPage.jsx         # 登入頁
│   │   ├── DashboardPage.jsx     # 儀表板
│   │   ├── ItinerariesPage.jsx   # 行程列表
│   │   └── ItineraryDetailPage.jsx # 行程詳情
│   ├── components/               # 可重用組件
│   │   ├── Layout.jsx            # 布局組件
│   │   └── ...
│   ├── types/                    # TypeScript 類型定義
│   │   └── index.ts              # 集中類型定義
│   ├── mocks/                    # 模擬數據
│   │   └── data.ts               # 假數據
│   └── App.jsx                   # 應用入口
├── package.json
├── vite.config.ts
└── tsconfig.json
```

---

## 前端初始化

### 步驟 1：使用 Vite 創建 React 項目

```bash
# 使用 Vite 創建項目
npm create vite@latest frontend -- --template react-ts

# 進入項目目錄
cd frontend

# 安裝依賴
npm install

# 安裝額外依賴
npm install react-router-dom
```

**為什麼選擇 Vite？**
- ⚡ 超快的開發服務器（熱更新）
- 📦 優化的生產構建
- 🎯 支持 TypeScript 開箱即用
- 🚀 輕量級（相比 Create React App）

### 步驟 2：配置 TypeScript

創建 `tsconfig.json`：
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "esModuleInterop": true,
    "strict": true
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

**主要配置項解釋：**
- `strict: true` - 啟用所有嚴格類型檢查
- `esModuleInterop: true` - 支持 CommonJS 和 ES 模塊互操作

### 步驟 3：配置路由

創建 `src/App.jsx`：
```jsx
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
      </Routes>
    </Router>
  )
}
```

---

## 組件開發

### 核心概念

#### 1. 頁面組件 vs 可重用組件

**頁面組件** (Pages)
- 由路由映射
- 包含完整的頁面邏輯
- 例：ItineraryDetailPage.jsx

**可重用組件** (Components)
- 可在多個頁面使用
- 接收 props 進行配置
- 例：Layout、Header、Card

#### 2. TypeScript 類型定義

創建 `src/types/index.ts` 集中管理所有類型：

```typescript
// 用戶類型
export interface User {
  id: number;
  username: string;
  email: string;
  createdAt: string;
}

// 行程類型
export interface Itinerary {
  id: number;
  userId: number;
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
}

// 景點類型
export interface Attraction {
  id: number;
  userId: number;
  title: string;
  address: string;
  country: string;
  latitude: number;
  longitude: number;
  category: string;
  rating?: number;
}
```

**類型定義的好處：**
- ✅ IDE 自動完成（Intellisense）
- ✅ 編譯時檢查，減少運行時錯誤
- ✅ 代碼可讀性提升
- ✅ 重構時安全性高

### 實現行程詳情頁面

#### 框架結構

```jsx
import { useParams } from 'react-router-dom'
import { useState } from 'react'
import { mockItineraries } from '../mocks/data'

export default function ItineraryDetailPage() {
  const { id } = useParams()
  const itinerary = mockItineraries.find(i => i.id === parseInt(id))
  const [activeTab, setActiveTab] = useState('timeline')
  
  if (!itinerary) {
    return <div>Itinerary Not Found</div>
  }

  return (
    <div className="p-6">
      {/* 頁面內容 */}
    </div>
  )
}
```

**關鍵實現細節：**

1. **路由參數取得**
   ```jsx
   const { id } = useParams()
   const itinerary = mockItineraries.find(i => i.id === parseInt(id))
   ```

2. **狀態管理**
   ```jsx
   const [activeTab, setActiveTab] = useState('timeline')
   const [sidebarActiveTab, setSidebarActiveTab] = useState('attractions')
   ```

3. **條件渲染**
   ```jsx
   if (!itinerary) {
     return <div>Itinerary Not Found</div>
   }
   ```

#### Timeline 視圖實現

Timeline 是行程頁面的核心，需要：
1. 按天數分組項目
2. 每天內按時間排序
3. 不同類型用不同顏色區分

```jsx
// 計算天數
const getDaysCount = () => {
  const startDate = new Date(itinerary.startDate)
  const endDate = new Date(itinerary.endDate)
  return Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1
}

// 生成天數數組
const days = Array.from({ length: getDaysCount() }, (_, i) => i + 1)

// 按天數渲染
{days.map(day => (
  <div key={day}>
    <h3>Day {day}</h3>
    {/* 該天的所有活動 */}
  </div>
))}
```

**排序邏輯：**
```jsx
// 合併所有項目類型並排序
const allItems = [
  ...dayAttractions.map(a => ({ ...a, type: 'attraction' })),
  ...dayTransports.map(t => ({ ...t, type: 'transport' })),
  ...dayAccommodations.map(a => ({ ...a, type: 'accommodation' })),
].sort((a, b) => {
  // Accommodations 始終顯示在最下面
  if (a.type === 'accommodation' && b.type !== 'accommodation') return 1
  if (a.type !== 'accommodation' && b.type === 'accommodation') return -1
  
  // 其他按時間排序
  const timeA = a.startTime || '00:00'
  const timeB = b.startTime || '00:00'
  return timeA.localeCompare(timeB)
})
```

---

## 數據管理

### 模擬數據結構

創建 `src/mocks/data.ts`：

```typescript
// 用戶數據
export const mockUsers: User[] = [
  {
    id: 1,
    username: 'testuser',
    email: 'test@example.com',
    createdAt: '2025-12-15T10:00:00Z',
  }
]

// 景點數據
export const mockAttractions: Attraction[] = [
  {
    id: 1,
    userId: 1,
    title: '台北101',
    address: '台北市信義區信義路5段7號',
    country: 'Taiwan',
    latitude: 25.0338,
    longitude: 121.5645,
    category: 'historic_site',
    rating: 4.7,
  }
  // ... 更多景點
]

// 行程數據（包含景點、住宿、交通的關聯）
export const mockItineraries: Itinerary[] = [
  {
    id: 1,
    userId: 1,
    title: '台北三日遊',
    startDate: '2026-01-15',
    endDate: '2026-01-17',
    attractions: [/* ... */],
    accommodations: [/* ... */],
    transports: [/* ... */],
  }
]
```

### 為什麼使用模擬數據？

✅ **快速開發** - 無需等待後端
✅ **獨立開發** - 前端和後端可平行進行
✅ **測試靈活** - 輕松添加/修改數據進行測試
✅ **過渡平滑** - 後期容易替換為真實 API

---

## 功能實現

### 1. 左側邊欄（Sidebar）

**目的：** 顯示當前行程的所有項目（景點、住宿、餐廳）

```jsx
// 左側面板
<div className="w-80 bg-gray-50 border-r">
  {/* 快速操作按鈕 */}
  <div className="p-4">
    <button className="btn-secondary">+ Attraction</button>
    <button className="btn-secondary">+ Restaurant</button>
    <button className="btn-secondary">+ Accommodation</button>
    <button className="btn-secondary">+ Transportation</button>
  </div>

  {/* 標籤頁 */}
  <div className="flex gap-2">
    <button 
      onClick={() => setSidebarActiveTab('attractions')}
      className={sidebarActiveTab === 'attractions' ? 'active' : ''}
    >
      Attractions
    </button>
    {/* ... 其他標籤 */}
  </div>

  {/* 項目列表 */}
  <div className="overflow-y-auto">
    {sidebarActiveTab === 'attractions' && (
      itinerary.attractions?.map(att => (
        <div key={att.id} className="p-3 bg-white rounded">
          <p className="font-medium">{att.attraction?.title}</p>
          <p className="text-xs text-gray-600">🕐 {att.startTime}</p>
          <p className="text-xs text-gray-500">Day {att.dayIndex}</p>
        </div>
      ))
    )}
  </div>
</div>
```

### 2. 快速操作按鈕

每個按鈕控制一個表單的顯示/隱藏：

```jsx
// 狀態管理
const [showCustomItem, setShowCustomItem] = useState(false)
const [customItem, setCustomItem] = useState({
  title: '',
  dayIndex: 1,
  startTime: '',
  notes: '',
})

// 按鈕
<button onClick={() => setShowCustomItem(!showCustomItem)}>
  {showCustomItem ? '✕ Close' : 'Add Custom Item'}
</button>

// 表單
{showCustomItem && (
  <div className="card p-4">
    <h3>Add Custom Item</h3>
    <input
      type="text"
      placeholder="Item Name"
      value={customItem.title}
      onChange={(e) => setCustomItem({...customItem, title: e.target.value})}
    />
    {/* ... 其他表單欄位 */}
  </div>
)}
```

### 3. 時間顯示優化

**需求：** 只顯示開始時間，不顯示時間範圍

```jsx
// ❌ 不好的做法（計算結束時間）
const calculateEndTime = (startTime, duration) => {
  // 複雜的計算邏輯...
  return endTime
}

// 顯示
<p>{item.startTime} - {calculateEndTime(item.startTime, duration)}</p>

// ✅ 優化方案（只顯示開始時間）
<p>{item.startTime || 'TBD'} 🎯 {item.attraction?.title}</p>
```

**改進點：**
- 🚀 性能更好（不需計算）
- 👀 UI 更清晰
- 📝 代碼更簡潔

### 4. 國家欄位新增

在所有模型中新增 country 欄位：

```typescript
// 景點模型
export interface Attraction {
  // ... 其他欄位
  address: string;
  country: string;  // ← 新增
  latitude: number;
}

// 住宿模型
export interface Accommodation {
  // ... 其他欄位
  address: string;
  country: string;  // ← 新增
  latitude: number;
}
```

**在模擬數據中新增：**
```typescript
const mockAttractions: Attraction[] = [
  {
    id: 1,
    title: '台北101',
    address: '台北市信義區信義路5段7號',
    country: 'Taiwan',  // ← 新增
    latitude: 25.0338,
    // ...
  }
]
```

---

## 測試和驗證

### 本地開發

```bash
# 啟動開發服務器
cd frontend
npm run dev

# 訪問 http://localhost:5173
```

### 構建測試

```bash
# 構建生產版本
npm run build

# 檢查構建結果
ls -la dist/

# 預覽構建版本
npm run preview
```

### 手動測試清單

- [ ] 首頁能否正確加載
- [ ] 登入功能是否有效
- [ ] 儀表板顯示行程列表
- [ ] 點擊行程進入詳情頁
- [ ] Timeline 視圖正確顯示項目
- [ ] 左側邊欄的標籤頁切換正常
- [ ] Quick Actions 按鈕能打開/關閉表單
- [ ] 自訂行程表單能正確收集數據
- [ ] 時間顯示只有開始時間
- [ ] 飯店顯示在當天最下面

### 性能優化檢查

```typescript
// 使用 React DevTools Profiler
// 檢查不必要的重新渲染

// 使用 Lighthouse
// 檢查性能指標：
// - First Contentful Paint (FCP)
// - Largest Contentful Paint (LCP)
// - Cumulative Layout Shift (CLS)
```

---

## 關鍵學習點

### 1. 組件設計原則
```
Single Responsibility Principle (SRP)
↓
每個組件只做一件事，做好它
↓
易於測試、重用和維護
```

### 2. TypeScript 的價值
```
類型定義
↓
減少運行時錯誤 + 提升開發效率
↓
自動完成 + 編譯檢查
```

### 3. 狀態管理思路
```
useState 的使用
↓
只管理組件級別的狀態（如 UI 狀態）
↓
數據通過 props 傳遞
```

### 4. 條件排序的實現
```
多條件排序邏輯
↓
先按優先級排序（Accommodations 最後）
↓
再按次要條件排序（按時間）
```

---

## 常見問題解決

### Q1: 為什麼使用 Vite 而不是 Create React App？

**A:** 
- Vite 啟動速度快 10 倍
- HMR（熱更新）更快速
- 生產構建優化更好
- 配置更簡潔

### Q2: TypeScript 類型定義應該放在哪裡？

**A:** 
集中在 `src/types/index.ts`
- 便於管理
- 便於導入（`import { User } from '../types'`）
- 避免循環依賴

### Q3: 模擬數據何時替換為真實 API？

**A:**
當後端 API 就緒時：
```typescript
// 替換前
const itinerary = mockItineraries.find(i => i.id === parseInt(id))

// 替換後
const [itinerary, setItinerary] = useState(null)
useEffect(() => {
  fetch(`/api/itineraries/${id}`)
    .then(r => r.json())
    .then(data => setItinerary(data))
}, [id])
```

---

## 總結

Phase 1 的實現展示了：

✅ **前端架構** - 清晰的組件結構和類型定義  
✅ **UI 開發** - 響應式設計和交互邏輯  
✅ **數據管理** - 模擬數據支持獨立開發  
✅ **功能實現** - Timeline、排序、狀態管理  
✅ **代碼質量** - TypeScript 帶來的類型安全  

準備好進入 Phase 2 實現後端！
