# TripPlanner Phase 2 實現教學指南

## 📚 目錄
1. [專案架構概述](#專案架構概述)
2. [後端環境初始化](#後端環境初始化)
3. [依賴安裝和配置](#依賴安裝和配置)
4. [TypeScript 配置](#typescript-配置)
5. [Express 應用搭建](#express-應用搭建)
6. [Prisma 數據庫配置](#prisma-數據庫配置)
7. [數據庫模型設計](#數據庫模型設計)
8. [數據庫遷移](#數據庫遷移)
9. [驗證和測試](#驗證和測試)

---

## 專案架構概述

### Phase 2 的目標

Phase 2 專注於後端基礎設施搭建，為接下來的認證系統和 API 開發奠定基礎。

**核心目標：**
```
前端（Phase 1） + 後端基礎設施（Phase 2） = 完整應用架構
```

**Phase 2 包含內容：**
- ✅ 後端項目初始化
- ✅ Express.js 框架搭建
- ✅ TypeScript 開發環境
- ✅ Prisma ORM 配置
- ✅ SQLite 數據庫
- ✅ 環境變量管理

### 目錄結構

```
backend/
├── src/
│   ├── index.ts                  # Express 應用入口
│   ├── routes/                   # API 路由（待實現）
│   ├── controllers/              # 控制器（待實現）
│   └── middleware/               # 中間件（待實現）
├── prisma/
│   ├── schema.prisma             # 數據庫模型定義
│   ├── migrations/               # 數據庫遷移記錄
│   └── dev.db                    # SQLite 數據庫文件
├── node_modules/                 # 依賴包
├── package.json                  # 項目配置
├── package-lock.json             # 依賴版本鎖定
├── tsconfig.json                 # TypeScript 配置
├── .env                          # 環境變量（開發）
├── .env.example                  # 環境變量模板
└── .gitignore                    # Git 忽略規則
```

---

## 後端環境初始化

### 步驟 1：初始化 npm 項目

```bash
# 進入 backend 目錄
cd backend

# 初始化 npm 項目
npm init -y

# 查看生成的 package.json
cat package.json
```

**package.json 初始內容：**
```json
{
  "name": "backend",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "keywords": [],
  "author": "",
  "license": "ISC"
}
```

### 步驟 2：創建 .gitignore

創建 `backend/.gitignore`：
```
node_modules/
dist/
dev.db
dev.db-journal
.env
.env.local
*.log
.DS_Store
```

**為什麼這些文件要忽略？**
- `node_modules/` - 太大，可從 package.json 重新安裝
- `dev.db` - 開發數據庫，不應提交
- `.env` - 包含敏感信息（API key 等）
- `*.log` - 日誌文件無需版本控制

---

## 依賴安裝和配置

### 步驟 1：安裝核心依賴

```bash
npm install express prisma @prisma/client bcrypt express-session cors dotenv
```

**各個依賴的作用：**

| 包名 | 用途 | 說明 |
|------|------|------|
| **express** | Web 框架 | 構建 REST API 的核心 |
| **@prisma/client** | ORM 客户端 | 與數據庫交互 |
| **prisma** | ORM 工具 | 遷移和代碼生成 |
| **bcrypt** | 密碼雜湊 | 安全存儲用戶密碼 |
| **express-session** | 會話管理 | 用戶認證狀態追蹤 |
| **cors** | 跨域資源共享 | 允許前端訪問 API |
| **dotenv** | 環境變量 | 安全管理配置 |

### 步驟 2：安裝開發依賴

```bash
npm install -D typescript ts-node @types/node @types/express @types/bcrypt nodemon
```

**開發依賴說明：**

| 包名 | 用途 |
|------|------|
| **typescript** | TypeScript 編譯器 |
| **ts-node** | 直接運行 TypeScript 文件 |
| **@types/*** | TypeScript 類型定義 |
| **nodemon** | 文件變化自動重啟（開發用） |

### 步驟 3：更新 package.json

修改 `package.json` 的 scripts 部分：

```json
{
  "name": "backend",
  "version": "1.0.0",
  "description": "TripPlanner Backend",
  "main": "dist/index.js",
  "scripts": {
    "dev": "ts-node src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate dev",
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "dependencies": {
    "@prisma/client": "^5.7.1",
    "bcrypt": "^5.1.1",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "express": "^4.18.2",
    "express-session": "^1.17.3",
    "prisma": "^5.7.1"
  },
  "devDependencies": {
    "@types/bcrypt": "^5.0.2",
    "@types/express": "^4.17.21",
    "@types/node": "^20.10.6",
    "nodemon": "^3.0.2",
    "ts-node": "^10.9.2",
    "typescript": "^5.3.3"
  }
}
```

**scripts 作用：**
- `npm run dev` - 啟動開發服務器
- `npm run build` - 編譯 TypeScript 為 JavaScript
- `npm start` - 運行編譯後的代碼

---

## TypeScript 配置

### 創建 tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "moduleResolution": "node"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

**配置項詳解：**

```typescript
{
  "compilerOptions": {
    "target": "ES2020",              // 編譯目標（支持 ES2020 語法）
    "module": "commonjs",             // 輸出模塊格式
    "lib": ["ES2020"],                // 編譯時包含的庫定義
    
    "outDir": "./dist",               // 輸出目錄
    "rootDir": "./src",               // 源文件根目錄
    
    "strict": true,                   // 啟用所有嚴格模式檢查
    "esModuleInterop": true,          // 支持 CommonJS 和 ES 模塊互操作
    "skipLibCheck": true,             // 跳過 .d.ts 文件類型檢查（加快編譯）
    "forceConsistentCasingInFileNames": true,  // 強制檔案名大小寫一致
    "resolveJsonModule": true,        // 支持 import JSON 文件
    "moduleResolution": "node"        // 使用 Node.js 模塊解析策略
  },
  "include": ["src/**/*"],            // 包含 src 下所有文件
  "exclude": ["node_modules", "dist"] // 排除這些目錄
}
```

---

## Express 應用搭建

### 創建 src/index.ts

```typescript
import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// 加載環境變量
dotenv.config();

// 初始化 Express 應用
const app: Express = express();
const port = process.env.PORT || 3000;

// ==================
// 中間件配置
// ==================

// 解析 JSON 請求體
app.use(express.json());

// CORS 配置
app.use(cors({
  origin: process.env.CORS_ORIGINS?.split(',') || 'http://localhost:5173',
  credentials: true  // 允許發送 cookie
}));

// ==================
// 路由定義
// ==================

// 健康檢查端點
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

// ==================
// 服務器啟動
// ==================

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
```

**代碼解釋：**

```typescript
// 1. 中間件按順序執行
app.use(express.json())          // 第一：解析 JSON
app.use(cors({...}))             // 第二：處理 CORS

// 2. 路由定義（按優先級）
app.get('/health', ...)          // 健康檢查
// ... 其他路由

// 3. 錯誤處理（應放在最後）
// app.use((err, req, res, next) => { ... })

// 4. 服務器監聽
app.listen(port, () => { ... })
```

### 環境變量配置

創建 `backend/.env`：
```
PORT=3000
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
DATABASE_URL=file:./dev.db
GOOGLE_MAPS_SERVER_KEY=test_key
NODE_ENV=development
SESSION_SECRET=dev-secret-key-change-in-production
```

創建 `backend/.env.example`（模板）：
```
PORT=3000
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
DATABASE_URL=file:./dev.db
GOOGLE_MAPS_SERVER_KEY=YOUR_SERVER_KEY
NODE_ENV=development
SESSION_SECRET=your-random-secret-key
```

**為什麼需要 .env.example？**
- 新開發者知道需要設置哪些變量
- 不泄露敏感信息
- 項目文檔的一部分

---

## Prisma 數據庫配置

### 步驟 1：初始化 Prisma

```bash
npx prisma init
```

**生成的文件：**
```
prisma/
├── schema.prisma      # 數據庫模型定義（核心文件）
└── .env               # 環境變量（自動生成）
```

### 步驟 2：配置數據庫

更新 `prisma/schema.prisma`：

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}
```

**配置說明：**
- `generator client` - 生成 Prisma Client（與數據庫交互）
- `datasource db` - 數據庫連接配置
  - `provider = "sqlite"` - 使用 SQLite
  - `url` - 從環境變量讀取連接字符串

---

## 數據庫模型設計

### 核心概念

Prisma 模型定義數據庫表的結構：

```prisma
model User {
  // 欄位定義
  id        Int     @id @default(autoincrement())
  email     String  @unique
  username  String  @unique
  password  String
  
  // 時間戳
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  // 關係
  itineraries Itinerary[]
  attractions Attraction[]
}
```

### 完整數據庫架構

```prisma
// ==================
// 用戶表
// ==================
model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  username  String   @unique
  password  String   // 已雜湊的密碼
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  // 一對多關係
  itineraries   Itinerary[]
  attractions   Attraction[]
  accommodations Accommodation[]
}

// ==================
// 行程表
// ==================
model Itinerary {
  id          Int      @id @default(autoincrement())
  userId      Int      // 外鍵
  title       String
  description String?
  startDate   String   // YYYY-MM-DD 格式
  endDate     String   // YYYY-MM-DD 格式
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  // 外鍵關係
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  // 一對多關係
  attractions     ItineraryAttraction[]
  accommodations  ItineraryAccommodation[]
}

// ==================
// 景點表
// ==================
model Attraction {
  id        Int      @id @default(autoincrement())
  userId    Int
  title     String
  description String?
  address   String
  country   String   // 景點所在國家
  latitude  Float
  longitude Float
  category  String   // restaurant, museum, park 等
  rating    Float?
  notes     String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  itineraries ItineraryAttraction[]
}

// ==================
// 住宿表
// ==================
model Accommodation {
  id        Int      @id @default(autoincrement())
  userId    Int
  title     String
  description String?
  address   String
  country   String   // 住宿所在國家
  latitude  Float
  longitude Float
  roomType  String   // hotel, hostel, airbnb 等
  pricePerNight Float?
  rating    Float?
  notes     String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  itineraries ItineraryAccommodation[]
}

// ==================
// 行程-景點（中間表）
// ==================
model ItineraryAttraction {
  id                Int      @id @default(autoincrement())
  itineraryId       Int
  attractionId      Int
  dayIndex          Int      // 第幾天（1, 2, 3...）
  orderIndex        Int      // 當天的順序
  startTime         String?  // HH:MM 格式
  expectedDuration  String?  // HH:MM 格式
  isReserved        Boolean  @default(false)
  reservationNotes  String?
  notes             String?
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt

  itinerary Itinerary @relation(fields: [itineraryId], references: [id], onDelete: Cascade)
  attraction Attraction @relation(fields: [attractionId], references: [id], onDelete: Cascade)
}

// ==================
// 行程-住宿（中間表）
// ==================
model ItineraryAccommodation {
  id                    Int      @id @default(autoincrement())
  itineraryId           Int
  accommodationId       Int
  dayIndex              Int
  orderIndex            Int
  startTime             String?  // 入住時間
  accommodationPurpose  String   // check-in, rest, sleep 等
  notes                 String?
  pricePerNight         Float?   // 只有最後一次入住顯示
  createdAt             DateTime @default(now())
  updatedAt             DateTime @updatedAt

  itinerary Itinerary @relation(fields: [itineraryId], references: [id], onDelete: Cascade)
  accommodation Accommodation @relation(fields: [accommodationId], references: [id], onDelete: Cascade)
}
```

**設計重點：**

1. **主鍵** - 所有表都有 `id` 作為主鍵
2. **外鍵** - `userId` 建立與 User 的關係
3. **時間戳** - `createdAt` 和 `updatedAt` 自動管理
4. **中間表** - `ItineraryAttraction` 和 `ItineraryAccommodation` 表示多對多關係
5. **級聯刪除** - `onDelete: Cascade` 確保數據一致性

### 字段類型說明

```prisma
String      // 字符串
Int         // 整數
Float       // 浮點數
Boolean     // 布爾值
DateTime    // 日期時間

// 修飾符
@id              // 主鍵
@unique          // 唯一約束
@default(...)    // 默認值
@updatedAt       // 自動更新時間戳
@relation        // 定義關係
```

---

## 數據庫遷移

### 步驟 1：執行初始遷移

```bash
npx prisma migrate dev --name init
```

**輸出應該包含：**
```
Prisma schema loaded from prisma/schema.prisma
Datasource "db": SQLite database "dev.db" at "file:./dev.db"

SQLite database dev.db created at file:./dev.db

Applying migration `20260101062820_init`

The following migration(s) have been created and applied:

migrations/
  └─ 20260101062820_init/
    └─ migration.sql

Your database is now in sync with your schema.

Running generate...
✔ Generated Prisma Client
```

### 步驟 2：驗證遷移

```bash
# 檢查生成的遷移文件
ls -la prisma/migrations/

# 檢查數據庫文件
ls -la prisma/dev.db

# 檢查 Prisma Client 生成位置
ls -la node_modules/.prisma/client/
```

### 遷移文件結構

```
prisma/migrations/
└── 20260101062820_init/
    ├── migration.sql          # 實際的 SQL 遷移語句
    └── migration_lock.toml    # 遷移鎖定文件
```

**migration.sql 內容示例：**
```sql
-- CreateTable User
CREATE TABLE "User" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "email" TEXT NOT NULL UNIQUE,
    "username" TEXT NOT NULL UNIQUE,
    "password" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable Itinerary
CREATE TABLE "Itinerary" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "startDate" TEXT NOT NULL,
    "endDate" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Itinerary_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE
);

-- ... 其他表創建語句
```

**遷移的作用：**
- 版本控制數據庫架構
- 可重現性 - 在任何機器運行
- 協作友好 - 團隊可追蹤變化
- 回滾能力 - 可恢復到之前的版本

---

## 驗證和測試

### 步驟 1：驗證文件結構

```bash
# 檢查 backend 目錄結構
tree backend/ -L 2

# 或使用 ls
find backend -type f -name "*.ts" -o -name "*.json" | head -20
```

**應該看到：**
```
backend/
├── src/
│   └── index.ts
├── prisma/
│   ├── schema.prisma
│   ├── dev.db
│   └── migrations/
├── package.json
├── tsconfig.json
├── .env
└── .gitignore
```

### 步驟 2：測試服務器啟動

```bash
# 啟動開發服務器
npm run dev

# 預期輸出
# Server running at http://localhost:3000
```

### 步驟 3：測試 /health 端點

```bash
# 在另一個終端運行
curl http://localhost:3000/health

# 預期輸出
# {"status":"ok"}
```

### 步驟 4：編譯測試

```bash
# 編譯 TypeScript
npm run build

# 檢查生成的 JavaScript
ls -la dist/
cat dist/index.js
```

---

## 常見問題解決

### Q1: 為什麼使用 Prisma 而不是原生 SQL？

**A:**
```typescript
// ❌ 原生 SQL（容易出錯）
const user = db.prepare(
  'SELECT * FROM User WHERE email = ?'
).get(email)

// ✅ Prisma（類型安全）
const user = prisma.user.findUnique({
  where: { email }
})
```

**Prisma 的優勢：**
- 類型安全
- 自動完成
- 自動生成遷移
- ORM 自動轉義（防止 SQL 注入）

### Q2: SQLite 適合生產環境嗎？

**A:** 不適合，但適合開發和小型應用。

```
開發環境        → SQLite ✅
小型應用        → SQLite ✅
多用戶應用      → PostgreSQL/MySQL
高並發應用      → PostgreSQL/MySQL
```

### Q3: 如何修改數據庫架構？

**A:** 修改 schema.prisma 然後遷移：

```bash
# 1. 編輯 prisma/schema.prisma
# 2. 運行遷移
npx prisma migrate dev --name add_new_field

# 3. Prisma Client 自動更新
```

### Q4: 如何重置數據庫？

**A:**
```bash
# 警告：會刪除所有數據
npx prisma migrate reset

# 或手動刪除
rm prisma/dev.db
npx prisma migrate dev --name init
```

---

## 架構特性總結

### 依賴注入視角

```typescript
// 層級關係
Express 應用
    ↓
Middleware (CORS, JSON parsing)
    ↓
Routes / Controllers (待實現)
    ↓
Prisma Client
    ↓
SQLite Database
```

### 數據流向

```
請求
  ↓
Express 中間件（CORS、JSON 解析）
  ↓
路由處理
  ↓
數據庫操作（Prisma）
  ↓
返回響應
```

### 文件組織原則

```
src/
├── index.ts          # 應用入口，配置中間件
├── routes/           # API 路由定義
├── controllers/      # 業務邏輯
├── middleware/       # 自定義中間件
└── utils/            # 工具函數

prisma/
├── schema.prisma     # 數據模型
└── migrations/       # 遷移記錄
```

---

## 性能考慮

### 1. 數據庫查詢優化

```typescript
// ❌ N+1 查詢問題
const itineraries = prisma.itinerary.findMany()
for (const it of itineraries) {
  const attractions = prisma.itineraryAttraction.findMany({
    where: { itineraryId: it.id }
  })
}

// ✅ 使用 include 避免 N+1
const itineraries = prisma.itinerary.findMany({
  include: {
    attractions: true
  }
})
```

### 2. 索引優化（Phase 3 考慮）

```prisma
model User {
  id    Int     @id @default(autoincrement())
  email String  @unique  // 自動創建索引
  
  @@index([createdAt])   // 自定義索引
}
```

---

## 下一步（Phase 3 預告）

Phase 3 將實現認證系統：

```typescript
// 認證流程
POST /auth/register
  ↓
創建用戶（bcrypt 雜湊密碼）
  ↓
POST /auth/login
  ↓
驗證密碼，創建 Session
  ↓
GET /auth/me
  ↓
返回當前用戶信息
```

**準備工作：**
- 熟悉 express-session
- 理解 bcrypt 密碼雜湊
- 學習 Express 中間件編寫

---

## 總結

Phase 2 建立了完整的後端基礎：

✅ **項目結構** - 清晰的組織和配置  
✅ **開發環境** - TypeScript + Express + Prisma  
✅ **數據庫** - SQLite + 完整的架構設計  
✅ **配置管理** - 環境變量和版本控制  
✅ **可擴展性** - 為認證系統和 API 開發做好準備  

現在後端基礎已就緒，準備進入 Phase 3 實現認證系統！
