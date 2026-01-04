# TripPlanner Phase 4 實現教學指南

## 📚 目錄

1. [專案進度](#專案進度)
2. [Phase 4 目標](#phase-4-目標)
3. [核心問題解決](#核心問題解決)
4. [後端景點管理 API](#後端景點管理-api)
5. [前端景點頁面](#前端景點頁面)
6. [API 測試](#api-測試)
7. [常見問題](#常見問題)
8. [下一步規劃](#下一步規劃)

---

## 專案進度

### ✅ 已完成

| Phase | 功能 | 狀態 |
|-------|------|------|
| 1 | 前端基礎架構 | ✅ 完成 |
| 2 | 後端基礎架構 | ✅ 完成 |
| 3 | 認證系統 | ✅ 完成 |
| 4 | 景點管理 CRUD | 🔄 進行中 |
| 5 | 住宿管理 CRUD | ⏳ 待做 |
| 6 | 交通管理 | ⏳ 待做 |
| 7 | 行程規劃 | ⏳ 待做 |

---

## Phase 4 目標

**實現完整的景點（Attractions）管理系統：**

✅ **後端**
- 景點的 CRUD 操作（Create、Read、Update、Delete）
- 分頁和篩選功能
- 搜尋功能
- 用戶隔離（每個用戶只能看到自己的景點）

✅ **前端**
- 景點列表頁面
- 景點詳情頁面
- 新增景點表單
- 編輯景點表單
- 分類和搜尋功能
- 刪除功能

---

## 核心問題解決

### 問題 1：WSL 環境中前後端無法通信

**症狀：** 
```
POST http://localhost:3001/auth/login net::ERR_CONNECTION_REFUSED
```

**根本原因：**
- WSL2 是虛擬機，Windows 主機和 WSL 有不同的 localhost 命名空間
- 前端在 Windows 上訪問 `localhost:3001` 無法連接到 WSL 內的後端

**解決方案：**

#### 步驟 1：後端監聽所有 IP

修改 `backend/src/index.ts`：

```typescript
const port = process.env.PORT || 3000;

// 改為監聽 0.0.0.0（所有網卡）
app.listen(Number(port), '0.0.0.0', () => {
  console.log(`Server running at http://localhost:${port}`);
});
```

**解釋：**
- `localhost` 只在本地訪問
- `0.0.0.0` 監聽所有網卡，允許外部訪問
- 必須轉換為 `Number()` 避免 TypeScript 類型錯誤

#### 步驟 2：獲取 WSL IP 地址

```bash
# 在 WSL terminal 中執行
ip addr show eth0 | grep "inet " | awk '{print $2}' | cut -d/ -f1
# 輸出: 172.21.195.171
```

#### 步驟 3：更新前端 API URLs

修改所有服務文件（`authService.ts`、`attractionService.ts`、`accommodationService.ts`）：

```typescript
// 從這樣
const API_URL = 'http://localhost:3001';

// 改為這樣
const API_URL = 'http://172.21.195.171:3001';
```

#### 步驟 4：配置前端 Vite 監聽所有 IP

修改 `frontend/vite.config.js`：

```javascript
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',  // 從 'localhost' 改為 '0.0.0.0'
    port: 5173,
  }
})
```

**為什麼需要這步？**
- Vite 默認監聽 `localhost`
- Windows 瀏覽器只能訪問 WSL 的 IP 地址（172.21.195.171）
- 前端和後端必須使用同一 origin，cookies 才能正常工作

### 問題 2：Session Cookies 在跨域請求中被拒絕

**症狀：**
```
401 Unauthorized
```
（即使登入成功）

**根本原因：**
- 前端在 `localhost:5173`，後端在 `172.21.195.171:3001`
- 瀏覽器認為這是跨域請求，默認不傳送 cookies
- 即使後端設置了 `credentials: true`，如果前端和後端 origin 不同，cookies 仍可能被拒絕

**解決方案：**

需要同時滿足三個條件：

1. **後端 CORS 配置** - 允許 credentials

```typescript
app.use(cors({
  origin: (origin, callback) => {
    const allowedOrigins = [
      'http://localhost:5173',
      'http://localhost:5174',
      'http://172.21.195.171:5173',  // ← 添加 WSL IP
      'http://172.21.195.171:5174',
      // ...其他允許的來源
    ];
    
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,  // ← 允許 credentials
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}));
```

2. **Session Cookie 配置** - 使用 SameSite=Lax

```typescript
app.use(session({
  store: new SQLiteSessionStore({ db: 'sessions.db', dir: './prisma' }),
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: false,  // 開發環境使用 HTTP
    sameSite: 'lax',  // ← 改為 'lax' 而不是 'none'
    maxAge: 24 * 60 * 60 * 1000
  }
}));
```

**為什麼是 `lax` 而不是 `none`？**
- `SameSite=None` 需要 `Secure` 標誌（HTTPS 環境）
- 開發環境用 HTTP，所以必須用 `Lax`
- 生產環境應使用 `secure: true` 和 `SameSite=Strict`

3. **前端請求配置** - 包含 credentials

```typescript
const response = await fetch(`${API_URL}/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',  // ← 重要：包含 cookies
  body: JSON.stringify(body),
});
```

4. **最重要：前後端 origin 必須匹配**

訪問 `http://172.21.195.171:5173` 而不是 `http://localhost:5173`：

```
Windows 瀏覽器
    ↓
訪問 http://172.21.195.171:5173 (前端)
    ↓
前端調用 http://172.21.195.171:3001 (後端)
    ↓
同一 domain (172.21.195.171)，cookies 正常工作！ ✅
```

---

## 後端景點管理 API

### 數據模型

**Prisma Schema** (`backend/prisma/schema.prisma`)

```prisma
model Attraction {
  id        Int     @id @default(autoincrement())
  userId    Int     // 關聯到 User
  title     String  // 景點名稱
  description String? // 描述
  address   String  // 地址
  country   String  // 國家
  latitude  Float   // 緯度（Google Maps）
  longitude Float   // 經度（Google Maps）
  category  String  @default("other") // 分類
  rating    Float?  // 評分（1-5）
  notes     String? // 備註
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  user User @relation(fields: [userId], references: [id])
}
```

### API 端點

#### 1. 創建景點

```http
POST /api/attractions
Content-Type: application/json
Cookie: connect.sid=...

{
  "title": "Eiffel Tower",
  "description": "Iconic iron tower",
  "address": "5 Avenue Anatole France, 75007 Paris",
  "country": "France",
  "latitude": 48.8584,
  "longitude": 2.2945,
  "category": "historic_site",
  "rating": 4.8,
  "notes": "Must visit at sunset"
}
```

**Response (201):**
```json
{
  "id": 1,
  "userId": 1,
  "title": "Eiffel Tower",
  "description": "Iconic iron tower",
  "address": "5 Avenue Anatole France, 75007 Paris",
  "country": "France",
  "latitude": 48.8584,
  "longitude": 2.2945,
  "category": "historic_site",
  "rating": 4.8,
  "notes": "Must visit at sunset",
  "createdAt": "2026-01-01T10:00:00Z",
  "updatedAt": "2026-01-01T10:00:00Z"
}
```

#### 2. 獲取景點列表

```http
GET /api/attractions?page=1&limit=10&category=historic_site&country=France
Cookie: connect.sid=...
```

**Response (200):**
```json
{
  "data": [
    {
      "id": 1,
      "userId": 1,
      "title": "Eiffel Tower",
      "address": "5 Avenue Anatole France, 75007 Paris",
      "country": "France",
      "latitude": 48.8584,
      "longitude": 2.2945,
      "category": "historic_site",
      "rating": 4.8,
      "notes": "Must visit at sunset",
      "createdAt": "2026-01-01T10:00:00Z",
      "updatedAt": "2026-01-01T10:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "pages": 1
  }
}
```

**查詢參數：**
- `page` (默認: 1) - 頁碼
- `limit` (默認: 10) - 每頁項目數
- `category` (可選) - 篩選分類
- `country` (可選) - 篩選國家

#### 3. 搜尋景點

```http
GET /api/attractions/search?q=eiffel
Cookie: connect.sid=...
```

**Response (200):**
```json
[
  {
    "id": 1,
    "userId": 1,
    "title": "Eiffel Tower",
    "address": "5 Avenue Anatole France, 75007 Paris",
    ...
  }
]
```

**搜尋欄位：**
- title（景點名稱）
- description（描述）
- address（地址）
- country（國家）

#### 4. 獲取單個景點

```http
GET /api/attractions/:id
Cookie: connect.sid=...
```

**Response (200):**
```json
{
  "id": 1,
  "userId": 1,
  "title": "Eiffel Tower",
  ...
}
```

#### 5. 更新景點

```http
PATCH /api/attractions/:id
Content-Type: application/json
Cookie: connect.sid=...

{
  "title": "Eiffel Tower (Updated)",
  "rating": 5
}
```

**Response (200):** 更新後的景點對象

#### 6. 刪除景點

```http
DELETE /api/attractions/:id
Cookie: connect.sid=...
```

**Response (200):**
```json
{
  "message": "Attraction deleted successfully"
}
```

### 實現細節

#### 認證中間件

所有景點路由都需要認證：

```typescript
// src/routes/attractionRoutes.ts
const router = Router();

// 使用 requireAuth 中間件保護所有路由
router.use(requireAuth);

router.post('/', createAttraction);
router.get('/', getAttractions);
router.get('/search', searchAttractions);
router.get('/:id', getAttractionById);
router.patch('/:id', updateAttraction);
router.delete('/:id', deleteAttraction);
```

#### 用戶隔離

每個控制器函數都驗證 userId 匹配：

```typescript
export const getAttractionById = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);  // 從 session 獲取
    const { id } = req.params;

    const attraction = await prisma.attraction.findUnique({
      where: { id: parseInt(id) },
    });

    // 驗證所有權
    if (!attraction || attraction.userId !== userId) {
      return res.status(404).json({ error: 'Attraction not found' });
    }

    res.json(attraction);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to get attraction' });
  }
};
```

**為什麼需要驗證？**
- 防止用戶 A 訪問用戶 B 的景點
- 防止用戶 A 修改或刪除用戶 B 的景點

#### 分頁實現

```typescript
const pageNum = parseInt(page as string) || 1;
const limitNum = parseInt(limit as string) || 10;
const skip = (pageNum - 1) * limitNum;

const [attractions, total] = await Promise.all([
  prisma.attraction.findMany({
    where,
    skip,      // 跳過的記錄數
    take: limitNum,  // 取幾條
    orderBy: { createdAt: 'desc' },
  }),
  prisma.attraction.count({ where }),
]);

res.json({
  data: attractions,
  pagination: {
    page: pageNum,
    limit: limitNum,
    total,
    pages: Math.ceil(total / limitNum),
  },
});
```

---

## 前端景點頁面

### 文件結構

```
frontend/src/
├── pages/
│   ├── AttractionsPage.jsx      # 景點列表頁面
│   └── AttractionDetailPage.jsx # 景點詳情頁面
├── components/
│   └── AttractionForm.jsx       # 新增/編輯表單
└── services/
    └── attractionService.ts     # API 服務層
```

### AttractionsPage.jsx

**功能：**
- 顯示景點列表
- 搜尋和篩選
- 分頁
- 新增、編輯、刪除按鈕

**核心代碼：**

```typescript
export default function AttractionsPage() {
  const [attractions, setAttractions] = useState([])
  const [filteredAttractions, setFilteredAttractions] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const categories = ['all', 'restaurant', 'museum', 'park', 'historic_site', 'shopping', 'other']

  // 加載景點
  useEffect(() => {
    const loadAttractions = async () => {
      try {
        setLoading(true)
        const response = await attractionService.fetchAttractions(1, {
          category: selectedCategory !== 'all' ? selectedCategory : ''
        })
        setAttractions(response.data || [])
        setFilteredAttractions(response.data || [])
      } catch (err) {
        setError(err.message || 'Failed to load attractions')
      } finally {
        setLoading(false)
      }
    }

    loadAttractions()
  }, [selectedCategory])

  // 搜尋
  const handleSearch = async (term) => {
    setSearchTerm(term)
    if (term.trim()) {
      try {
        const results = await attractionService.searchAttractions(term)
        setFilteredAttractions(results)
      } catch (err) {
        console.error('Search error:', err)
        filterAttractions(term, selectedCategory)
      }
    } else {
      filterAttractions(term, selectedCategory)
    }
  }

  // 篩選
  const filterAttractions = (search, category) => {
    let filtered = attractions
    
    if (search) {
      filtered = filtered.filter(a => 
        a.title.toLowerCase().includes(search.toLowerCase()) ||
        a.address.toLowerCase().includes(search.toLowerCase())
      )
    }
    
    if (category !== 'all') {
      filtered = filtered.filter(a => a.category === category)
    }
    
    setFilteredAttractions(filtered)
  }

  return (
    <div className="p-6">
      <h1 className="text-3xl font-semibold mb-6">Attractions</h1>

      {/* 錯誤提示 */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-sm text-sm">
          {error}
        </div>
      )}

      {/* 搜尋和篩選 */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search attractions..."
          value={searchTerm}
          onChange={(e) => handleSearch(e.target.value)}
          className="form-input w-full mb-4"
        />

        <div className="flex gap-2 flex-wrap">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => handleCategoryFilter(cat)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition ${
                selectedCategory === cat
                  ? 'bg-black text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1).replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* 景點列表 */}
      {loading ? (
        <p>Loading...</p>
      ) : filteredAttractions.length === 0 ? (
        <p className="text-gray-500">No attractions found.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredAttractions.map(attraction => (
            <div key={attraction.id} className="p-4 border rounded-lg">
              <h3 className="font-semibold text-lg">{attraction.title}</h3>
              <p className="text-sm text-gray-600">{attraction.address}</p>
              {attraction.rating && (
                <p className="text-sm">⭐ {attraction.rating}</p>
              )}
              <div className="mt-4 flex gap-2">
                <Link to={`/attractions/${attraction.id}`} className="btn-primary text-sm">
                  View
                </Link>
                <button className="btn-secondary text-sm">Edit</button>
                <button className="btn-danger text-sm">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
```

### attractionService.ts

**API 層：**

```typescript
const API_URL = 'http://172.21.195.171:3001';

const attractionService = {
  // 獲取景點列表
  async fetchAttractions(page: number = 1, filters: any = {}): Promise<AttractionResponse> {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: '10',
      ...filters,
    });

    const response = await fetch(`${API_URL}/api/attractions?${params}`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch attractions');
    }

    return response.json();
  },

  // 創建景點
  async createAttraction(data: CreateAttractionData): Promise<Attraction> {
    const response = await fetch(`${API_URL}/api/attractions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create attraction');
    }

    return response.json();
  },

  // 搜尋景點
  async searchAttractions(query: string): Promise<Attraction[]> {
    if (!query.trim()) {
      return [];
    }

    const response = await fetch(`${API_URL}/api/attractions/search?q=${encodeURIComponent(query)}`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to search attractions');
    }

    return response.json();
  },

  // 更新景點
  async updateAttraction(id: number, data: UpdateAttractionData): Promise<Attraction> {
    const response = await fetch(`${API_URL}/api/attractions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update attraction');
    }

    return response.json();
  },

  // 刪除景點
  async deleteAttraction(id: number): Promise<void> {
    const response = await fetch(`${API_URL}/api/attractions/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to delete attraction');
    }
  },

  // 獲取單個景點
  async fetchAttractionById(id: number): Promise<Attraction> {
    const response = await fetch(`${API_URL}/api/attractions/${id}`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch attraction');
    }

    return response.json();
  },
};
```

---

## API 測試

### 使用 curl 測試

#### 1. 準備 cookies

```bash
# 登入並保存 cookies
curl -X POST http://172.21.195.171:3001/auth/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

#### 2. 創建景點

```bash
curl -X POST http://172.21.195.171:3001/api/attractions \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "title": "Eiffel Tower",
    "description": "Iconic iron tower in Paris",
    "address": "5 Avenue Anatole France, 75007 Paris",
    "country": "France",
    "latitude": 48.8584,
    "longitude": 2.2945,
    "category": "historic_site",
    "rating": 4.8,
    "notes": "Must visit at sunset"
  }'
```

#### 3. 獲取景點列表

```bash
# 所有景點
curl http://172.21.195.171:3001/api/attractions \
  -b cookies.txt

# 篩選分類
curl http://172.21.195.171:3001/api/attractions?category=historic_site \
  -b cookies.txt

# 分頁
curl http://172.21.195.171:3001/api/attractions?page=2&limit=5 \
  -b cookies.txt
```

#### 4. 搜尋景點

```bash
curl http://172.21.195.171:3001/api/attractions/search?q=eiffel \
  -b cookies.txt
```

#### 5. 更新景點

```bash
curl -X PATCH http://172.21.195.171:3001/api/attractions/1 \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "rating": 5,
    "notes": "Amazing views!"
  }'
```

#### 6. 刪除景點

```bash
curl -X DELETE http://172.21.195.171:3001/api/attractions/1 \
  -b cookies.txt
```

### 完整測試腳本

```bash
#!/bin/bash

API_URL="http://172.21.195.171:3001"
COOKIES="cookies.txt"

# 清除舊 cookies
rm -f $COOKIES

echo "1. 登入..."
curl -X POST $API_URL/auth/login \
  -H "Content-Type: application/json" \
  -c $COOKIES \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }' | jq .

echo -e "\n2. 創建景點..."
curl -X POST $API_URL/api/attractions \
  -H "Content-Type: application/json" \
  -b $COOKIES \
  -d '{
    "title": "Louvre Museum",
    "address": "Rue de Rivoli, 75004 Paris",
    "country": "France",
    "latitude": 48.8606,
    "longitude": 2.3352,
    "category": "museum",
    "rating": 4.9
  }' | jq .

echo -e "\n3. 獲取景點列表..."
curl $API_URL/api/attractions -b $COOKIES | jq .

echo -e "\n4. 搜尋景點..."
curl "$API_URL/api/attractions/search?q=louvre" -b $COOKIES | jq .

echo -e "\n5. 更新景點..."
curl -X PATCH $API_URL/api/attractions/1 \
  -H "Content-Type: application/json" \
  -b $COOKIES \
  -d '{"rating": 5}' | jq .

echo -e "\n6. 刪除景點..."
curl -X DELETE $API_URL/api/attractions/1 -b $COOKIES | jq .
```

---

## 常見問題

### Q1: 為什麼要用 `credentials: 'include'`？

**A:** 默認情況下，跨域請求不會發送 cookies。如果需要傳輸 session ID，必須設置 `credentials: 'include'`。

```typescript
// ❌ 沒有 cookies
fetch(`${API_URL}/api/attractions`, {
  credentials: 'omit'  // 默認值
});

// ✅ 包含 cookies
fetch(`${API_URL}/api/attractions`, {
  credentials: 'include'
});
```

### Q2: 為什麼景點列表返回 401？

**A:** 幾個可能的原因：

1. **沒有登入** - 先登入，確保 session 有效
2. **Cookie 沒有發送** - 確保：
   - 前端設置 `credentials: 'include'`
   - 前端和後端使用相同的 origin（都用 IP 或都用 localhost）
   - 瀏覽器沒有清除 cookies
3. **Session 過期** - 重新登入

### Q3: 如何在 React 中動態管理分類列表？

**A:** 使用 state 管理：

```typescript
const [categories, setCategories] = useState(['all', 'restaurant', 'museum', 'park', 'historic_site', 'shopping', 'other']);

// 添加新分類
const addCategory = (newCat) => {
  if (!categories.includes(newCat)) {
    setCategories([...categories, newCat]);
  }
};
```

### Q4: 如何實現無限滾動代替分頁？

**A:** 使用 `useEffect` 和 `Intersection Observer`：

```typescript
useEffect(() => {
  const observer = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && hasMore) {
      loadMoreAttractions();
    }
  });

  observer.observe(document.getElementById('end-of-list'));
}, [hasMore]);

const loadMoreAttractions = () => {
  setPage(page + 1);
  // 加載更多...
};
```

### Q5: 如何驗證景點數據？

**A:** 在前端和後端都進行驗證：

**前端（防止發送無效數據）：**
```typescript
const validateAttraction = (data) => {
  const errors = [];
  if (!data.title?.trim()) errors.push('Title required');
  if (!data.address?.trim()) errors.push('Address required');
  if (!data.country?.trim()) errors.push('Country required');
  if (isNaN(data.latitude)) errors.push('Invalid latitude');
  if (isNaN(data.longitude)) errors.push('Invalid longitude');
  if (data.rating && (data.rating < 0 || data.rating > 5)) {
    errors.push('Rating must be 0-5');
  }
  return errors;
};
```

**後端（防止惡意數據）：**
```typescript
if (!title || !address || !country || latitude === undefined || longitude === undefined) {
  return res.status(400).json({ error: 'Missing required fields' });
}

if (isNaN(latitude) || isNaN(longitude)) {
  return res.status(400).json({ error: 'Invalid coordinates' });
}
```

### Q6: 如何實現批量刪除？

**A:** 修改前端和後端：

**前端：**
```typescript
const [selectedIds, setSelectedIds] = useState([]);

const handleDeleteSelected = async () => {
  try {
    await Promise.all(selectedIds.map(id => attractionService.deleteAttraction(id)));
    // 刷新列表
    loadAttractions();
  } catch (err) {
    setError('Failed to delete attractions');
  }
};
```

**後端：**
```typescript
router.post('/batch/delete', async (req: Request, res: Response) => {
  const userId = getUserId(req);
  const { ids } = req.body;

  await prisma.attraction.deleteMany({
    where: {
      id: { in: ids },
      userId: userId  // 確保只刪除自己的
    }
  });

  res.json({ message: 'Deleted successfully' });
});
```

---

## 下一步規劃

### Phase 5：住宿管理（Accommodation）

**目標：** 實現住宿的 CRUD 操作，類似景點管理

**功能：**
- 新增、編輯、刪除住宿
- 住宿列表和詳情頁面
- 按城市和星級篩選
- 集成地圖顯示

**預計工作量：** 2-3 小時

### Phase 6：交通管理（Transport）

**目標：** 規劃景點間的交通方式

**功能：**
- 創建交通路線（景點 A → 景點 B）
- 支援多種交通方式（步行、開車、公共交通、飛機）
- 估算時間和費用
- 在地圖上顯示路線

**預計工作量：** 3-4 小時

### Phase 7：行程規劃（Itinerary）

**目標：** 將景點和住宿組織成完整行程

**功能：**
- 按日期組織景點和活動
- 自動規劃最優路線
- 生成行程表（PDF 導出）
- 分享行程給朋友

**預計工作量：** 4-5 小時

---

## 總結

**Phase 4 完成的成就：**

✅ 解決 WSL 網絡隔離問題
✅ 實現完整的景點 CRUD API
✅ 構建景點管理前端頁面
✅ 實現搜尋和篩選功能
✅ 用戶數據隔離（安全性）
✅ 分頁和排序
✅ 完整的 API 文檔和測試

**關鍵技術點：**

1. **WSL 環境配置** - Vite 和 Express 都監聽 0.0.0.0
2. **CORS 和 Credentials** - 正確配置跨域請求和 cookies
3. **Session Cookie** - 開發環境用 SameSite=Lax
4. **用戶隔離** - 每個操作都驗證 userId 匹配
5. **分頁實現** - skip + take 模式
6. **錯誤處理** - 前後端都要驗證

**建議的改進方向：**

1. **搜尋優化** - 添加全文搜尋（FTS）而不是簡單的 LIKE
2. **圖片上傳** - 為景點添加照片功能
3. **用戶評論** - 允許用戶評論和評分景點
4. **收藏功能** - 允許用戶將景點添加到願望清單
5. **實時協作** - 多用戶共同編輯行程

---

## 最後的話

**你已經完成了 Phase 3 和 Phase 4！🎉**

從認證系統到景點管理，這些是現代 Web 應用的核心功能。你已經學會了：

- ✅ 後端 API 設計和實現
- ✅ 前端狀態管理和 API 集成
- ✅ 安全認證和授權
- ✅ 數據庫設計和查詢
- ✅ 環境配置和部署

接下來的 Phase 會變得更複雜和有趣。繼續加油！💪

敬請期待 PHASE5_TUTORIAL.md！
