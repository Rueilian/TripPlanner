# TripPlanner Phase 5 實現教學指南 - 住宿管理系統

## 📚 目錄

1. [Phase 5 目標](#phase-5-目標)
2. [核心概念](#核心概念)
3. [後端住宿 API](#後端住宿-api)
4. [前端住宿頁面](#前端住宿頁面)
5. [完整實現指南](#完整實現指南)
6. [API 測試](#api-測試)
7. [常見問題](#常見問題)

---

## Phase 5 目標

**實現完整的住宿（Accommodation）管理系統：**

✅ 住宿的 CRUD 操作
✅ 分頁和篩選功能
✅ 搜尋功能
✅ 住宿列表和詳情頁面
✅ 用戶隔離

---

## 核心概念

### 住宿與景點的區別

| 特性 | 景點 (Attraction) | 住宿 (Accommodation) |
|------|-----------------|-------------------|
| **roomType** | 分類 (category) | hotel, hostel, airbnb, etc |
| **特有字段** | rating | pricePerNight, rating, roomType |
| **用途** | 遊覽、活動 | 過夜、睡眠 |
| **數量** | 通常多個 | 通常 1-2 個 |

### 數據模型

```prisma
model Accommodation {
  id              Int      @id @default(autoincrement())
  userId          Int      // 用戶關聯
  title           String   // 住宿名稱（如 "Hilton Paris"）
  description     String?  // 描述
  address         String   // 地址
  country         String   // 國家
  latitude        Float    // 緯度（地圖）
  longitude       Float    // 經度（地圖）
  roomType        String   // 房間類型（hotel, hostel, airbnb, etc）
  pricePerNight   Float?   // 每晚價格
  rating          Float?   // 評分（1-5）
  notes           String?  // 備註
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  itineraries ItineraryAccommodation[]
}
```

---

## 後端住宿 API

### API 端點總覽

```
POST   /api/accommodations                 - 創建住宿
GET    /api/accommodations                 - 獲取列表（分頁、篩選）
GET    /api/accommodations/search          - 搜尋住宿
GET    /api/accommodations/:id             - 獲取單個住宿
PATCH  /api/accommodations/:id             - 更新住宿
DELETE /api/accommodations/:id             - 刪除住宿
```

### 1. 創建住宿

```http
POST /api/accommodations
Content-Type: application/json
Cookie: connect.sid=...

{
  "title": "Hilton Paris Opera",
  "description": "5-star luxury hotel in the heart of Paris",
  "address": "108 Rue de Rivoli, 75001 Paris",
  "country": "France",
  "latitude": 48.8626,
  "longitude": 2.3352,
  "roomType": "hotel",
  "pricePerNight": 450.00,
  "rating": 4.7,
  "notes": "Near Louvre Museum, excellent service"
}
```

**Response (201):**
```json
{
  "id": 1,
  "userId": 1,
  "title": "Hilton Paris Opera",
  "description": "5-star luxury hotel in the heart of Paris",
  "address": "108 Rue de Rivoli, 75001 Paris",
  "country": "France",
  "latitude": 48.8626,
  "longitude": 2.3352,
  "roomType": "hotel",
  "pricePerNight": 450.00,
  "rating": 4.7,
  "notes": "Near Louvre Museum, excellent service",
  "createdAt": "2026-01-01T10:00:00Z",
  "updatedAt": "2026-01-01T10:00:00Z"
}
```

### 2. 獲取住宿列表

```http
GET /api/accommodations?page=1&limit=10&roomType=hotel&country=France
Cookie: connect.sid=...
```

**Response (200):**
```json
{
  "data": [
    {
      "id": 1,
      "userId": 1,
      "title": "Hilton Paris Opera",
      "address": "108 Rue de Rivoli, 75001 Paris",
      "country": "France",
      "latitude": 48.8626,
      "longitude": 2.3352,
      "roomType": "hotel",
      "pricePerNight": 450.00,
      "rating": 4.7,
      "notes": "Near Louvre Museum, excellent service",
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
- `page` (默認: 1)
- `limit` (默認: 10)
- `roomType` (可選) - 篩選房間類型
- `country` (可選) - 篩選國家

### 3. 搜尋住宿

```http
GET /api/accommodations/search?q=hilton
Cookie: connect.sid=...
```

**Response (200):**
```json
[
  {
    "id": 1,
    "userId": 1,
    "title": "Hilton Paris Opera",
    "address": "108 Rue de Rivoli, 75001 Paris",
    ...
  }
]
```

**搜尋欄位：**
- title（住宿名稱）
- description（描述）
- address（地址）
- country（國家）

### 4. 更新住宿

```http
PATCH /api/accommodations/:id
Content-Type: application/json
Cookie: connect.sid=...

{
  "pricePerNight": 500.00,
  "rating": 4.8
}
```

**Response (200):** 更新後的住宿對象

### 5. 刪除住宿

```http
DELETE /api/accommodations/:id
Cookie: connect.sid=...
```

**Response (200):**
```json
{
  "message": "Accommodation deleted successfully"
}
```

---

## 前端住宿頁面

### 核心組件

#### AccommodationsPage.jsx

```jsx
import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import accommodationService from '../services/accommodationService'

export default function AccommodationsPage() {
  const [accommodations, setAccommodations] = useState([])
  const [filteredAccommodations, setFilteredAccommodations] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedRoomType, setSelectedRoomType] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const roomTypes = ['all', 'hotel', 'hostel', 'airbnb', 'guesthouse', 'resort', 'other']

  // 加載住宿
  useEffect(() => {
    const loadAccommodations = async () => {
      try {
        setLoading(true)
        const response = await accommodationService.fetchAccommodations(1, {
          roomType: selectedRoomType !== 'all' ? selectedRoomType : ''
        })
        setAccommodations(response.data || [])
        setFilteredAccommodations(response.data || [])
      } catch (err) {
        setError(err.message || 'Failed to load accommodations')
        console.error('Error loading accommodations:', err)
      } finally {
        setLoading(false)
      }
    }

    loadAccommodations()
  }, [selectedRoomType])

  // 搜尋
  const handleSearch = async (term) => {
    setSearchTerm(term)
    if (term.trim()) {
      try {
        const results = await accommodationService.searchAccommodations(term)
        setFilteredAccommodations(results)
      } catch (err) {
        console.error('Search error:', err)
        filterAccommodations(term, selectedRoomType)
      }
    } else {
      filterAccommodations(term, selectedRoomType)
    }
  }

  // 篩選
  const filterAccommodations = (search, roomType) => {
    let filtered = accommodations
    
    if (search) {
      filtered = filtered.filter(a => 
        a.title.toLowerCase().includes(search.toLowerCase()) ||
        a.address.toLowerCase().includes(search.toLowerCase())
      )
    }
    
    if (roomType !== 'all') {
      filtered = filtered.filter(a => a.roomType === roomType)
    }
    
    setFilteredAccommodations(filtered)
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure?')) return
    try {
      await accommodationService.deleteAccommodation(id)
      setAccommodations(accommodations.filter(a => a.id !== id))
      setFilteredAccommodations(filteredAccommodations.filter(a => a.id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-semibold">Accommodations</h1>
        <Link to="#add" className="btn-primary">+ Add Accommodation</Link>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-sm text-sm">
          {error}
        </div>
      )}

      {/* 搜尋和篩選 */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search accommodations..."
          value={searchTerm}
          onChange={(e) => handleSearch(e.target.value)}
          className="form-input w-full mb-4"
        />

        <div className="flex gap-2 flex-wrap">
          {roomTypes.map(type => (
            <button
              key={type}
              onClick={() => setSelectedRoomType(type)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition ${
                selectedRoomType === type
                  ? 'bg-black text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* 住宿列表 */}
      {loading ? (
        <p>Loading...</p>
      ) : filteredAccommodations.length === 0 ? (
        <p className="text-gray-500">No accommodations found.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredAccommodations.map(accommodation => (
            <div key={accommodation.id} className="p-4 border rounded-lg">
              <h3 className="font-semibold text-lg">{accommodation.title}</h3>
              <p className="text-sm text-gray-600">{accommodation.address}</p>
              <p className="text-sm text-gray-500 mb-2">
                {accommodation.roomType} • ${accommodation.pricePerNight}/night
              </p>
              {accommodation.rating && (
                <p className="text-sm">⭐ {accommodation.rating}</p>
              )}
              <div className="mt-4 flex gap-2">
                <Link to={`/accommodations/${accommodation.id}`} className="btn-primary text-sm">
                  View
                </Link>
                <button className="btn-secondary text-sm">Edit</button>
                <button 
                  onClick={() => handleDelete(accommodation.id)}
                  className="btn-danger text-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
```

#### AccommodationDetailPage.jsx

```jsx
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import accommodationService from '../services/accommodationService'

export default function AccommodationDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [accommodation, setAccommodation] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({})

  useEffect(() => {
    const loadAccommodation = async () => {
      try {
        setLoading(true)
        const data = await accommodationService.fetchAccommodationById(parseInt(id))
        setAccommodation(data)
        setFormData(data)
      } catch (err) {
        setError(err.message || 'Failed to load accommodation')
      } finally {
        setLoading(false)
      }
    }

    loadAccommodation()
  }, [id])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'latitude' || name === 'longitude' || name === 'pricePerNight' || name === 'rating'
        ? parseFloat(value)
        : value
    }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    try {
      await accommodationService.updateAccommodation(accommodation.id, formData)
      setAccommodation(formData)
      setIsEditing(false)
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Delete this accommodation?')) return
    try {
      await accommodationService.deleteAccommodation(accommodation.id)
      navigate('/explore/accommodations')
    } catch (err) {
      setError(err.message)
    }
  }

  if (loading) return <p>Loading...</p>
  if (error) return <p className="text-red-600">{error}</p>
  if (!accommodation) return <p>Accommodation not found</p>

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <Link to="/explore/accommodations" className="text-blue-600 mb-4">← Back</Link>

      {isEditing ? (
        <form onSubmit={handleSave} className="space-y-4">
          <h1 className="text-3xl font-semibold mb-6">Edit Accommodation</h1>

          <div>
            <label className="form-label">Title</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              className="form-input w-full"
            />
          </div>

          <div>
            <label className="form-label">Room Type</label>
            <select
              name="roomType"
              value={formData.roomType}
              onChange={handleInputChange}
              className="form-input w-full"
            >
              <option>hotel</option>
              <option>hostel</option>
              <option>airbnb</option>
              <option>guesthouse</option>
              <option>resort</option>
              <option>other</option>
            </select>
          </div>

          <div>
            <label className="form-label">Price Per Night</label>
            <input
              type="number"
              name="pricePerNight"
              value={formData.pricePerNight || ''}
              onChange={handleInputChange}
              step="0.01"
              className="form-input w-full"
            />
          </div>

          <div>
            <label className="form-label">Rating</label>
            <input
              type="number"
              name="rating"
              value={formData.rating || ''}
              onChange={handleInputChange}
              min="0"
              max="5"
              step="0.1"
              className="form-input w-full"
            />
          </div>

          <div>
            <label className="form-label">Notes</label>
            <textarea
              name="notes"
              value={formData.notes || ''}
              onChange={handleInputChange}
              className="form-input w-full"
              rows="4"
            />
          </div>

          <div className="flex gap-2">
            <button type="submit" className="btn-primary">Save</button>
            <button
              type="button"
              onClick={() => {
                setIsEditing(false)
                setFormData(accommodation)
              }}
              className="btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div>
          <h1 className="text-3xl font-semibold mb-4">{accommodation.title}</h1>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <p className="text-sm text-gray-600">Room Type</p>
              <p className="font-medium">{accommodation.roomType}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Price Per Night</p>
              <p className="font-medium">${accommodation.pricePerNight}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Address</p>
              <p className="font-medium">{accommodation.address}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Country</p>
              <p className="font-medium">{accommodation.country}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Rating</p>
              <p className="font-medium">⭐ {accommodation.rating || 'N/A'}</p>
            </div>
          </div>

          {accommodation.notes && (
            <div className="mb-6">
              <p className="text-sm text-gray-600">Notes</p>
              <p>{accommodation.notes}</p>
            </div>
          )}

          <div className="flex gap-2">
            <button onClick={() => setIsEditing(true)} className="btn-primary">
              Edit
            </button>
            <button onClick={handleDelete} className="btn-danger">
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
```

### accommodationService.ts

```typescript
const API_URL = 'http://172.21.195.171:3001';

interface Accommodation {
  id: number;
  userId: number;
  title: string;
  description?: string;
  address: string;
  country: string;
  latitude: number;
  longitude: number;
  roomType: string;
  pricePerNight?: number;
  rating?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

interface CreateAccommodationData {
  title: string;
  description?: string;
  address: string;
  country: string;
  latitude: number;
  longitude: number;
  roomType?: string;
  pricePerNight?: number;
  rating?: number;
  notes?: string;
}

interface AccommodationResponse {
  data: Accommodation[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

const accommodationService = {
  async fetchAccommodations(page: number = 1, filters: any = {}): Promise<AccommodationResponse> {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: '10',
      ...filters,
    });

    const response = await fetch(`${API_URL}/api/accommodations?${params}`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch accommodations');
    }

    return response.json();
  },

  async createAccommodation(data: CreateAccommodationData): Promise<Accommodation> {
    const response = await fetch(`${API_URL}/api/accommodations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create accommodation');
    }

    return response.json();
  },

  async fetchAccommodationById(id: number): Promise<Accommodation> {
    const response = await fetch(`${API_URL}/api/accommodations/${id}`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch accommodation');
    }

    return response.json();
  },

  async updateAccommodation(id: number, data: Partial<CreateAccommodationData>): Promise<Accommodation> {
    const response = await fetch(`${API_URL}/api/accommodations/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update accommodation');
    }

    return response.json();
  },

  async deleteAccommodation(id: number): Promise<void> {
    const response = await fetch(`${API_URL}/api/accommodations/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to delete accommodation');
    }
  },

  async searchAccommodations(query: string): Promise<Accommodation[]> {
    if (!query.trim()) {
      return [];
    }

    const response = await fetch(`${API_URL}/api/accommodations/search?q=${encodeURIComponent(query)}`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to search accommodations');
    }

    return response.json();
  },
};

export default accommodationService;
```

---

## 完整實現指南

### 後端實現完成清單

- ✅ accommodationController.ts - 所有 CRUD 操作
- ✅ accommodationRoutes.ts - 路由定義（已修復搜尋順序）
- ✅ Prisma Schema - Accommodation 模型

### 前端實現完成清單

- ✅ AccommodationsPage.jsx - 列表頁面
- ✅ AccommodationDetailPage.jsx - 詳情/編輯頁面
- ✅ accommodationService.ts - API 層（API_URL 已更新為 WSL IP）
- ✅ 路由配置在 App.jsx

### 必需的確保項

1. **API URL 已更新為 WSL IP：**
   ```typescript
   const API_URL = 'http://172.21.195.171:3001';
   ```

2. **Vite 配置監聽 0.0.0.0**

3. **後端服務已重啟以應用路由修復**

---

## API 測試

### 使用 curl 測試

```bash
# 登入
curl -X POST http://172.21.195.171:3001/auth/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{"email":"test@example.com","password":"password123"}'

# 創建住宿
curl -X POST http://172.21.195.171:3001/api/accommodations \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "title": "Hilton Paris",
    "address": "108 Rue de Rivoli, 75001 Paris",
    "country": "France",
    "latitude": 48.8626,
    "longitude": 2.3352,
    "roomType": "hotel",
    "pricePerNight": 450.00,
    "rating": 4.7
  }'

# 獲取列表
curl http://172.21.195.171:3001/api/accommodations -b cookies.txt

# 搜尋
curl 'http://172.21.195.171:3001/api/accommodations/search?q=hilton' -b cookies.txt

# 更新
curl -X PATCH http://172.21.195.171:3001/api/accommodations/1 \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"rating": 5}'

# 刪除
curl -X DELETE http://172.21.195.171:3001/api/accommodations/1 -b cookies.txt
```

---

## 常見問題

### Q1: 住宿和景點有什麼區別？

**A:** 
- **景點** - 用於遊覽（museums, parks, restaurants）
- **住宿** - 用於過夜（hotels, hostels, airbnbs）

### Q2: 為什麼住宿有 `roomType` 而景點有 `category`？

**A:** 因為它們的分類系統不同：
- 景點: restaurant, museum, park, historic_site, shopping, other
- 住宿: hotel, hostel, airbnb, guesthouse, resort, other

### Q3: 搜尋路由為什麼要放在 `:id` 路由之前？

**A:** Express 路由按順序匹配。如果 `/search` 在 `/:id` 之後，`/search` 會被當作 ID 處理。

---

## 總結

Phase 5 完成住宿管理系統，與景點管理系統並行。

**關鍵實現：**
- ✅ 完整的住宿 CRUD API
- ✅ 搜尋和篩選功能
- ✅ 前端列表和詳情頁面
- ✅ 用戶數據隔離

**下一步：Phase 6 - 行程規劃系統**

