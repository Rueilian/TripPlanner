# Trip Planner - 前端開發指南

## 快速開始

### 安裝依賴
```bash
cd frontend
npm install
```

### 開發模式
```bash
npm run dev
```
訪問 http://localhost:5173

### 生產構建
```bash
npm run build
```

## 項目結構

```
frontend/
├── src/
│   ├── components/      # UI 組件（Layout, Header, Sidebar）
│   ├── pages/          # 頁面元件（12 個完整頁面）
│   ├── layouts/        # 佈局組件
│   ├── mocks/          # 假資料
│   ├── types/          # TypeScript 型別定義
│   ├── styles/         # 全局樣式（日式極簡風）
│   ├── App.jsx         # 路由配置
│   └── main.jsx        # 入口點
├── .env.example        # 環境變數範例
├── vite.config.js      # Vite 設定
└── package.json
```

## 頁面清單

### 公開頁面
- `/` - 首頁
- `/login` - 登入頁
- `/register` - 註冊頁

### 受保護頁面（需登入）
- `/dashboard` - 儀表板
- `/explore/map` - 地圖探索
- `/explore/attractions` - 景點列表
- `/explore/accommodations` - 住宿列表
- `/attractions/:id` - 景點詳情
- `/accommodations/:id` - 住宿詳情
- `/itineraries` - 行程列表
- `/itineraries/:id` - 行程詳情
- `/profile` - 個人資料

## 測試登入

在首頁點擊「Get Started」或直接在登入頁登入（任意內容均可）

登入後會自動重導向至儀表板

## 功能特色

- ✅ 12 個完整頁面
- ✅ 搜尋和篩選功能
- ✅ 假資料完整整合
- ✅ 日式極簡風設計
- ✅ 受保護路由邏輯
- ✅ 響應式佈局

## 環境變數

複製 `.env.example` 為 `.env`：

```
VITE_GOOGLE_MAPS_JS_KEY=YOUR_BROWSER_KEY
VITE_API_BASE_URL=http://localhost:3000
```

## 下一步

Phase 2 將開發後端 API，前端將在 Phase 3 連接真實 API。

---

更多信息見根目錄的 `plan.md` 和 `spec.md`
