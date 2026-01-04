# TripPlanner Phase 6 實現教學指南 - 行程規劃系統

## 📚 目錄

1. [Phase 6 目標](#phase-6-目標)
2. [核心概念](#核心概念)
3. [後端行程 API](#後端行程-api)
4. [前端行程頁面](#前端行程頁面)
5. [完整實現指南](#完整實現指南)
6. [高級功能](#高級功能)
7. [API 測試](#api-測試)
8. [常見問題](#常見問題)

---

## Phase 6 目標

**實現完整的行程規劃系統：**

✅ 行程（Itinerary）的 CRUD 操作
✅ 將景點和住宿添加到行程中
✅ 按日期組織行程內容
✅ 行程詳情頁面和編輯功能
✅ 日程視圖（按日期展示）
✅ 成本計算

---

## 核心概念

### 行程架構

```
Itinerary (行程)
├── startDate: "2026-01-15"
├── endDate: "2026-01-22"
└── ItineraryAttraction (日程景點)
│   ├── Day 1
│   │   ├── 09:00 - Louvre Museum (2 hours)
│   │   ├── 12:00 - Lunch at Café
│   │   └── 14:00 - Arc de Triomphe (1.5 hours)
│   └── Day 2
│       └── 10:00 - Eiffel Tower (2 hours)
└── ItineraryAccommodation (日程住宿)
    ├── Day 1
    │   └── 19:00 - Check-in at Hilton Paris
    └── Day 7
        └── 10:00 - Check-out from Hilton Paris
```

### 數據模型

```prisma
model Itinerary {
  id          Int      @id @default(autoincrement())
  userId      Int
  title       String   // 行程標題
  description String?  // 描述
  startDate   String   // YYYY-MM-DD 格式
  endDate     String   // YYYY-MM-DD 格式
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  attractions ItineraryAttraction[]
  accommodations ItineraryAccommodation[]
}

model ItineraryAttraction {
  id               Int      @id @default(autoincrement())
  itineraryId      Int      // 行程 ID
  attractionId     Int      // 景點 ID
  dayIndex         Int      // 第幾天（1, 2, 3...）
  orderIndex       Int      // 該天第幾個活動（1, 2, 3...）
  startTime        String?  // HH:MM 格式
  expectedDuration String?  // 預期時長（如 "2 hours"）
  isReserved       Boolean  @default(false)
  reservationNotes String?  // 預訂備註
  notes            String?  // 通用備註
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt

  itinerary Itinerary @relation(fields: [itineraryId], references: [id], onDelete: Cascade)
  attraction Attraction @relation(fields: [attractionId], references: [id], onDelete: Cascade)
}

model ItineraryAccommodation {
  id                   Int      @id @default(autoincrement())
  itineraryId          Int      // 行程 ID
  accommodationId      Int      // 住宿 ID
  dayIndex             Int      // 第幾天 check-in
  orderIndex           Int      // 該天第幾個活動
  startTime            String?  // 入住時間 (HH:MM)
  accommodationPurpose String   @default("check-in")  // "check-in" 或 "check-out"
  notes                String?  // 備註
  pricePerNight        Float?   // 本行程中的價格（可能與原價不同）
  createdAt            DateTime @default(now())
  updatedAt            DateTime @updatedAt

  itinerary Itinerary @relation(fields: [itineraryId], references: [id], onDelete: Cascade)
  accommodation Accommodation @relation(fields: [accommodationId], references: [id], onDelete: Cascade)
}
```

---

## 後端行程 API

### API 端點總覽

```
POST   /api/itineraries                              - 創建行程
GET    /api/itineraries                              - 獲取所有行程
GET    /api/itineraries/:id                          - 獲取行程詳情
PATCH  /api/itineraries/:id                          - 更新行程
DELETE /api/itineraries/:id                          - 刪除行程
POST   /api/itineraries/:itineraryId/attractions/:attractionId  - 添加景點
DELETE /api/itineraries/:itineraryId/attractions/:attractionId  - 移除景點
POST   /api/itineraries/:itineraryId/accommodations/:accommodationId  - 添加住宿
DELETE /api/itineraries/:itineraryId/accommodations/:accommodationId  - 移除住宿
```

### 1. 創建行程

```http
POST /api/itineraries
Content-Type: application/json
Cookie: connect.sid=...

{
  "title": "Paris Trip 2026",
  "description": "A week in Paris",
  "startDate": "2026-01-15",
  "endDate": "2026-01-22"
}
```

**Response (201):**
```json
{
  "id": 1,
  "userId": 1,
  "title": "Paris Trip 2026",
  "description": "A week in Paris",
  "startDate": "2026-01-15",
  "endDate": "2026-01-22",
  "attractions": [],
  "accommodations": [],
  "createdAt": "2026-01-01T10:00:00Z",
  "updatedAt": "2026-01-01T10:00:00Z"
}
```

### 2. 獲取所有行程

```http
GET /api/itineraries
Cookie: connect.sid=...
```

**Response (200):**
```json
[
  {
    "id": 1,
    "userId": 1,
    "title": "Paris Trip 2026",
    "description": "A week in Paris",
    "startDate": "2026-01-15",
    "endDate": "2026-01-22",
    "attractions": [
      {
        "id": 1,
        "itineraryId": 1,
        "attractionId": 1,
        "dayIndex": 1,
        "orderIndex": 1,
        "startTime": "09:00",
        "expectedDuration": "2 hours",
        "attraction": { ... }
      }
    ],
    "accommodations": [],
    "createdAt": "2026-01-01T10:00:00Z",
    "updatedAt": "2026-01-01T10:00:00Z"
  }
]
```

### 3. 添加景點到行程

```http
POST /api/itineraries/1/attractions/5
Content-Type: application/json
Cookie: connect.sid=...

{
  "dayIndex": 1,
  "orderIndex": 1,
  "startTime": "09:00",
  "expectedDuration": "2 hours",
  "notes": "Book tickets online in advance"
}
```

**Response (201):**
```json
{
  "id": 1,
  "itineraryId": 1,
  "attractionId": 5,
  "dayIndex": 1,
  "orderIndex": 1,
  "startTime": "09:00",
  "expectedDuration": "2 hours",
  "isReserved": false,
  "reservationNotes": null,
  "notes": "Book tickets online in advance",
  "attraction": { ... },
  "createdAt": "2026-01-01T10:00:00Z",
  "updatedAt": "2026-01-01T10:00:00Z"
}
```

### 4. 添加住宿到行程

```http
POST /api/itineraries/1/accommodations/3
Content-Type: application/json
Cookie: connect.sid=...

{
  "dayIndex": 1,
  "orderIndex": 1,
  "startTime": "18:00",
  "accommodationPurpose": "check-in",
  "pricePerNight": 450.00,
  "notes": "Confirmation #ABC123"
}
```

**Response (201):**
```json
{
  "id": 1,
  "itineraryId": 1,
  "accommodationId": 3,
  "dayIndex": 1,
  "orderIndex": 1,
  "startTime": "18:00",
  "accommodationPurpose": "check-in",
  "pricePerNight": 450.00,
  "notes": "Confirmation #ABC123",
  "accommodation": { ... },
  "createdAt": "2026-01-01T10:00:00Z",
  "updatedAt": "2026-01-01T10:00:00Z"
}
```

### 5. 移除景點

```http
DELETE /api/itineraries/1/attractions/5
Cookie: connect.sid=...
```

**Response (200):**
```json
{
  "message": "Attraction removed from itinerary"
}
```

### 6. 移除住宿

```http
DELETE /api/itineraries/1/accommodations/3
Cookie: connect.sid=...
```

**Response (200):**
```json
{
  "message": "Accommodation removed from itinerary"
}
```

---

## 前端行程頁面

### 核心組件

#### ItinerariesPage.jsx - 行程列表

```jsx
import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import itineraryService from '../services/itineraryService'

export default function ItinerariesPage() {
  const [itineraries, setItineraries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    startDate: '',
    endDate: ''
  })

  useEffect(() => {
    loadItineraries()
  }, [])

  const loadItineraries = async () => {
    try {
      setLoading(true)
      const data = await itineraryService.fetchItineraries()
      setItineraries(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleCreateItinerary = async (e) => {
    e.preventDefault()
    try {
      const newItinerary = await itineraryService.createItinerary(formData)
      setItineraries([...itineraries, newItinerary])
      setFormData({ title: '', description: '', startDate: '', endDate: '' })
      setShowForm(false)
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this itinerary?')) return
    try {
      await itineraryService.deleteItinerary(id)
      setItineraries(itineraries.filter(i => i.id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  const calculateDays = (startDate, endDate) => {
    const start = new Date(startDate)
    const end = new Date(endDate)
    return Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-semibold">My Itineraries</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-primary"
        >
          + New Itinerary
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-sm text-sm">
          {error}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleCreateItinerary} className="mb-6 p-4 border rounded-lg">
          <h2 className="text-xl font-semibold mb-4">Create New Itinerary</h2>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="form-label">Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className="form-input w-full"
                required
              />
            </div>
            <div>
              <label className="form-label">Description</label>
              <input
                type="text"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                className="form-input w-full"
              />
            </div>
            <div>
              <label className="form-label">Start Date</label>
              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleInputChange}
                className="form-input w-full"
                required
              />
            </div>
            <div>
              <label className="form-label">End Date</label>
              <input
                type="date"
                name="endDate"
                value={formData.endDate}
                onChange={handleInputChange}
                className="form-input w-full"
                required
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button type="submit" className="btn-primary">Create</button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p>Loading...</p>
      ) : itineraries.length === 0 ? (
        <p className="text-gray-500">No itineraries yet. Create one to get started!</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {itineraries.map(itinerary => {
            const days = calculateDays(itinerary.startDate, itinerary.endDate)
            const cost = itinerary.accommodations.reduce((sum, acc) => {
              return sum + ((acc.pricePerNight || 0) * days)
            }, 0)

            return (
              <div key={itinerary.id} className="p-4 border rounded-lg">
                <h3 className="font-semibold text-lg">{itinerary.title}</h3>
                <p className="text-sm text-gray-600 mb-2">
                  {itinerary.startDate} → {itinerary.endDate}
                </p>
                <p className="text-sm mb-2">
                  📍 {itinerary.attractions.length} attractions • 🏨 {itinerary.accommodations.length} accommodations
                </p>
                <p className="text-sm font-medium mb-4">
                  💰 ${cost.toFixed(2)}
                </p>
                <div className="flex gap-2">
                  <Link to={`/itineraries/${itinerary.id}`} className="btn-primary text-sm">
                    View
                  </Link>
                  <button
                    onClick={() => handleDelete(itinerary.id)}
                    className="btn-danger text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
```

#### ItineraryDetailPage.jsx - 行程詳情

```jsx
import { useParams, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import itineraryService from '../services/itineraryService'
import attractionService from '../services/attractionService'
import accommodationService from '../services/accommodationService'

export default function ItineraryDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [itinerary, setItinerary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attractions, setAttractions] = useState([])
  const [accommodations, setAccommodations] = useState([])
  const [selectedDayAttractions, setSelectedDayAttractions] = useState({})
  const [selectedDayAccommodations, setSelectedDayAccommodations] = useState({})

  useEffect(() => {
    loadItinerary()
    loadAllAttractions()
    loadAllAccommodations()
  }, [id])

  const loadItinerary = async () => {
    try {
      setLoading(true)
      const data = await itineraryService.fetchItineraryById(parseInt(id))
      setItinerary(data)
      
      // 組織景點和住宿按日期
      const dayAttrs = {}
      data.attractions.forEach(attr => {
        if (!dayAttrs[attr.dayIndex]) dayAttrs[attr.dayIndex] = []
        dayAttrs[attr.dayIndex].push(attr)
      })
      setSelectedDayAttractions(dayAttrs)

      const dayAccoms = {}
      data.accommodations.forEach(acc => {
        if (!dayAccoms[acc.dayIndex]) dayAccoms[acc.dayIndex] = []
        dayAccoms[acc.dayIndex].push(acc)
      })
      setSelectedDayAccommodations(dayAccoms)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const loadAllAttractions = async () => {
    try {
      const response = await attractionService.fetchAttractions(1, {})
      setAttractions(response.data || [])
    } catch (err) {
      console.error('Failed to load attractions:', err)
    }
  }

  const loadAllAccommodations = async () => {
    try {
      const response = await accommodationService.fetchAccommodations(1, {})
      setAccommodations(response.data || [])
    } catch (err) {
      console.error('Failed to load accommodations:', err)
    }
  }

  const handleAddAttraction = async (attractionId, dayIndex) => {
    try {
      await itineraryService.addAttractionToItinerary(
        parseInt(id),
        attractionId,
        {
          dayIndex,
          orderIndex: (selectedDayAttractions[dayIndex]?.length || 0) + 1,
          startTime: '09:00',
          expectedDuration: '2 hours'
        }
      )
      loadItinerary()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleRemoveAttraction = async (attractionId) => {
    try {
      await itineraryService.removeAttractionFromItinerary(parseInt(id), attractionId)
      loadItinerary()
    } catch (err) {
      setError(err.message)
    }
  }

  const calculateTotalCost = () => {
    if (!itinerary) return 0
    const days = Math.ceil(
      (new Date(itinerary.endDate) - new Date(itinerary.startDate)) / 
      (1000 * 60 * 60 * 24)
    ) + 1
    
    return itinerary.accommodations.reduce((sum, acc) => {
      return sum + ((acc.pricePerNight || 0) * days)
    }, 0)
  }

  const getDayRange = () => {
    if (!itinerary) return []
    const start = new Date(itinerary.startDate)
    const end = new Date(itinerary.endDate)
    const days = []
    for (let d = start; d <= end; d.setDate(d.getDate() + 1)) {
      days.push(new Date(d))
    }
    return days
  }

  if (loading) return <p>Loading...</p>
  if (error) return <p className="text-red-600">{error}</p>
  if (!itinerary) return <p>Itinerary not found</p>

  const days = getDayRange()

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-semibold">{itinerary.title}</h1>
        <p className="text-gray-600">
          {itinerary.startDate} to {itinerary.endDate} ({days.length} days)
        </p>
        <p className="text-lg font-semibold mt-2">
          Total Cost: ${calculateTotalCost().toFixed(2)}
        </p>
      </div>

      {/* 日程視圖 */}
      <div className="space-y-6">
        {days.map((day, idx) => {
          const dayIndex = idx + 1
          const dayAttractions = selectedDayAttractions[dayIndex] || []
          const dayAccommodations = selectedDayAccommodations[dayIndex] || []

          return (
            <div key={dayIndex} className="p-4 border rounded-lg">
              <h2 className="text-xl font-semibold mb-4">
                Day {dayIndex} - {day.toDateString()}
              </h2>

              {/* 該日的景點 */}
              <div className="mb-4">
                <h3 className="font-semibold mb-2">Activities</h3>
                {dayAttractions.length === 0 ? (
                  <p className="text-sm text-gray-500">No activities planned</p>
                ) : (
                  <div className="space-y-2">
                    {dayAttractions
                      .sort((a, b) => a.orderIndex - b.orderIndex)
                      .map(attr => (
                        <div key={attr.id} className="p-3 bg-blue-50 rounded border-l-4 border-blue-500">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-medium">{attr.attraction.title}</p>
                              <p className="text-sm text-gray-600">{attr.startTime} - {attr.expectedDuration}</p>
                              <p className="text-sm">{attr.attraction.address}</p>
                            </div>
                            <button
                              onClick={() => handleRemoveAttraction(attr.attractionId)}
                              className="btn-danger text-sm"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}

                {/* 添加景點到該日 */}
                <details className="mt-3 p-2 bg-gray-50 rounded">
                  <summary className="cursor-pointer font-medium">+ Add Activity</summary>
                  <div className="mt-3 space-y-2 max-h-48 overflow-y-auto">
                    {attractions.map(attr => (
                      <button
                        key={attr.id}
                        onClick={() => handleAddAttraction(attr.id, dayIndex)}
                        className="w-full text-left p-2 hover:bg-blue-100 rounded text-sm"
                      >
                        {attr.title} ({attr.category})
                      </button>
                    ))}
                  </div>
                </details>
              </div>

              {/* 該日的住宿 */}
              <div>
                <h3 className="font-semibold mb-2">Accommodation</h3>
                {dayAccommodations.length === 0 ? (
                  <p className="text-sm text-gray-500">No accommodation booked</p>
                ) : (
                  <div className="space-y-2">
                    {dayAccommodations.map(acc => (
                      <div key={acc.id} className="p-3 bg-green-50 rounded border-l-4 border-green-500">
                        <p className="font-medium">{acc.accommodation.title}</p>
                        <p className="text-sm text-gray-600">
                          {acc.accommodationPurpose} at {acc.startTime}
                        </p>
                        <p className="text-sm">${acc.pricePerNight}/night</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
```

### itineraryService.ts

```typescript
const API_URL = 'http://172.21.195.171:3001';

interface ItineraryAttraction {
  id: number;
  itineraryId: number;
  attractionId: number;
  dayIndex: number;
  orderIndex: number;
  startTime?: string;
  expectedDuration?: string;
  isReserved: boolean;
  reservationNotes?: string;
  notes?: string;
  attraction: any;
}

interface ItineraryAccommodation {
  id: number;
  itineraryId: number;
  accommodationId: number;
  dayIndex: number;
  orderIndex: number;
  startTime?: string;
  accommodationPurpose: string;
  notes?: string;
  pricePerNight?: number;
  accommodation: any;
}

interface Itinerary {
  id: number;
  userId: number;
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  attractions: ItineraryAttraction[];
  accommodations: ItineraryAccommodation[];
  createdAt: string;
  updatedAt: string;
}

const itineraryService = {
  async createItinerary(data: {
    title: string;
    description?: string;
    startDate: string;
    endDate: string;
  }): Promise<Itinerary> {
    const response = await fetch(`${API_URL}/api/itineraries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create itinerary');
    }

    return response.json();
  },

  async fetchItineraries(): Promise<Itinerary[]> {
    const response = await fetch(`${API_URL}/api/itineraries`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch itineraries');
    }

    return response.json();
  },

  async fetchItineraryById(id: number): Promise<Itinerary> {
    const response = await fetch(`${API_URL}/api/itineraries/${id}`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch itinerary');
    }

    return response.json();
  },

  async updateItinerary(
    id: number,
    data: Partial<{
      title: string;
      description: string;
      startDate: string;
      endDate: string;
    }>
  ): Promise<Itinerary> {
    const response = await fetch(`${API_URL}/api/itineraries/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update itinerary');
    }

    return response.json();
  },

  async deleteItinerary(id: number): Promise<void> {
    const response = await fetch(`${API_URL}/api/itineraries/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to delete itinerary');
    }
  },

  async addAttractionToItinerary(
    itineraryId: number,
    attractionId: number,
    data: {
      dayIndex: number;
      orderIndex: number;
      startTime?: string;
      expectedDuration?: string;
      notes?: string;
    }
  ): Promise<ItineraryAttraction> {
    const response = await fetch(
      `${API_URL}/api/itineraries/${itineraryId}/attractions/${attractionId}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to add attraction');
    }

    return response.json();
  },

  async removeAttractionFromItinerary(
    itineraryId: number,
    attractionId: number
  ): Promise<void> {
    const response = await fetch(
      `${API_URL}/api/itineraries/${itineraryId}/attractions/${attractionId}`,
      {
        method: 'DELETE',
        credentials: 'include',
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to remove attraction');
    }
  },

  async addAccommodationToItinerary(
    itineraryId: number,
    accommodationId: number,
    data: {
      dayIndex: number;
      orderIndex: number;
      startTime?: string;
      accommodationPurpose: string;
      pricePerNight?: number;
      notes?: string;
    }
  ): Promise<ItineraryAccommodation> {
    const response = await fetch(
      `${API_URL}/api/itineraries/${itineraryId}/accommodations/${accommodationId}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to add accommodation');
    }

    return response.json();
  },

  async removeAccommodationFromItinerary(
    itineraryId: number,
    accommodationId: number
  ): Promise<void> {
    const response = await fetch(
      `${API_URL}/api/itineraries/${itineraryId}/accommodations/${accommodationId}`,
      {
        method: 'DELETE',
        credentials: 'include',
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to remove accommodation');
    }
  },
};

export default itineraryService;
```

---

## 完整實現指南

### 後端實現完成清單

- ✅ itineraryController.ts - 所有 CRUD 操作
- ✅ itineraryRoutes.ts - 路由定義
- ✅ Prisma Schema - Itinerary、ItineraryAttraction、ItineraryAccommodation 模型

### 前端實現完成清單

- ✅ ItinerariesPage.jsx - 行程列表頁面
- ✅ ItineraryDetailPage.jsx - 行程詳情和編輯頁面
- ✅ itineraryService.ts - API 層（API_URL 已更新為 WSL IP）
- ✅ 路由配置在 App.jsx

---

## 高級功能

### 1. 日程優化（Reorder Activities）

```typescript
// 允許用戶拖拽重新排序
const handleReorderActivities = async (itineraryId, dayIndex, newOrder) => {
  // 批量更新 orderIndex
  for (let i = 0; i < newOrder.length; i++) {
    await prisma.itineraryAttraction.update({
      where: { id: newOrder[i].id },
      data: { orderIndex: i + 1 }
    });
  }
};
```

### 2. 成本計算

```typescript
const calculateItineraryCost = (itinerary) => {
  const days = Math.ceil(
    (new Date(itinerary.endDate) - new Date(itinerary.startDate)) / 
    (1000 * 60 * 60 * 24)
  ) + 1;
  
  // 住宿成本
  const accommodationCost = itinerary.accommodations.reduce(
    (sum, acc) => sum + (acc.pricePerNight || 0),
    0
  ) * days;
  
  return accommodationCost;
};
```

### 3. 衝突檢測

```typescript
// 檢測是否有重疊的時間
const hasTimeConflict = (activities) => {
  for (let i = 0; i < activities.length - 1; i++) {
    const current = activities[i];
    const next = activities[i + 1];
    
    const currentEnd = new Date(`2000-01-01 ${addTime(current.startTime, current.expectedDuration)}`);
    const nextStart = new Date(`2000-01-01 ${next.startTime}`);
    
    if (currentEnd > nextStart) {
      return true; // 有衝突
    }
  }
  return false;
};
```

### 4. PDF 導出

```typescript
// 使用 jsPDF 和 html2canvas
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const exportItineraryAsPDF = async (itineraryId) => {
  const element = document.getElementById(`itinerary-${itineraryId}`);
  const canvas = await html2canvas(element);
  const pdf = new jsPDF();
  const imgData = canvas.toDataURL('image/png');
  pdf.addImage(imgData, 'PNG', 10, 10);
  pdf.save(`itinerary-${itineraryId}.pdf`);
};
```

---

## API 測試

### 使用 curl 測試

```bash
# 登入
curl -X POST http://172.21.195.171:3001/auth/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{"email":"test@example.com","password":"password123"}'

# 創建行程
curl -X POST http://172.21.195.171:3001/api/itineraries \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "title": "Paris Trip 2026",
    "description": "A week in Paris",
    "startDate": "2026-01-15",
    "endDate": "2026-01-22"
  }'

# 獲取所有行程
curl http://172.21.195.171:3001/api/itineraries -b cookies.txt

# 獲取行程詳情
curl http://172.21.195.171:3001/api/itineraries/1 -b cookies.txt

# 添加景點到行程
curl -X POST http://172.21.195.171:3001/api/itineraries/1/attractions/5 \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "dayIndex": 1,
    "orderIndex": 1,
    "startTime": "09:00",
    "expectedDuration": "2 hours"
  }'

# 移除景點
curl -X DELETE http://172.21.195.171:3001/api/itineraries/1/attractions/5 \
  -b cookies.txt

# 添加住宿
curl -X POST http://172.21.195.171:3001/api/itineraries/1/accommodations/3 \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "dayIndex": 1,
    "orderIndex": 1,
    "startTime": "18:00",
    "accommodationPurpose": "check-in",
    "pricePerNight": 450.00
  }'

# 刪除行程
curl -X DELETE http://172.21.195.171:3001/api/itineraries/1 -b cookies.txt
```

---

## 常見問題

### Q1: 如何計算行程天數？

**A:**
```javascript
const startDate = new Date("2026-01-15")
const endDate = new Date("2026-01-22")
const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1
// 結果: 8 天
```

### Q2: dayIndex 和 orderIndex 有什麼區別？

**A:**
- **dayIndex** - 第幾天（1, 2, 3...）
- **orderIndex** - 該天第幾個活動（用於排序）

### Q3: 如何按日期排序活動？

**A:**
```typescript
// 後端已經按 dayIndex 和 orderIndex 排序
orderBy: [{ dayIndex: 'asc' }, { orderIndex: 'asc' }]

// 前端排序
activities.sort((a, b) => a.orderIndex - b.orderIndex)
```

### Q4: 如何檢測時間衝突？

**A:**
```typescript
const hasConflict = (activities) => {
  for (let i = 0; i < activities.length - 1; i++) {
    const current = activities[i];
    const next = activities[i + 1];
    
    // 簡單檢測：假設 expectedDuration 是 "2 hours" 格式
    const durationMinutes = parseInt(current.expectedDuration) * 60;
    const currentEnd = new Date(`2000-01-01 ${current.startTime}`);
    currentEnd.setMinutes(currentEnd.getMinutes() + durationMinutes);
    
    const nextStart = new Date(`2000-01-01 ${next.startTime}`);
    
    if (currentEnd > nextStart) {
      return true;
    }
  }
  return false;
};
```

---

## 總結

**Phase 6 完成行程規劃系統，這是 TripPlanner 的核心功能！**

### 已實現功能

✅ 行程的完整 CRUD 操作
✅ 將景點添加到行程（按日期和順序）
✅ 將住宿添加到行程
✅ 日程視圖（按日期展示所有活動）
✅ 成本計算
✅ 前後端完整集成

### 技術亮點

- **關係數據庫設計** - Itinerary 與 Attraction/Accommodation 的多對多關係
- **日期和時間管理** - dayIndex、orderIndex、時間衝突檢測
- **成本計算** - 動態計算住宿總成本
- **用戶隔離** - 確保用戶只能訪問自己的行程

### 可以進一步完善的功能

1. **拖拽排序** - 允許用戶拖拽重新排列活動
2. **協作編輯** - 多用戶共同編輯行程
3. **提醒和通知** - 在行程開始前發送提醒
4. **GPS 路線** - 自動計算景點間的最短路線
5. **實時天氣** - 顯示行程期間的天氣預報
6. **評論和評分** - 用戶可以評分和評論景點/住宿
7. **分享功能** - 將行程分享給朋友
8. **離線支持** - PWA 支援離線查看行程

---

## 恭喜！🎉

你已經完成了 Phase 1-6，建立了一個完整的旅遊規劃應用！

**核心功能包括：**
- ✅ 用戶認證和授權
- ✅ 景點管理
- ✅ 住宿管理
- ✅ 行程規劃和日程安排

**下一步方向：**
- 實現交通管理（Phase 7 預計）
- 添加地圖視覺化
- 集成真實 API（Google Maps、Weather API）
- 移動應用適配
- 性能優化和部署

敬請期待後續階段！💪

