# TripPlanner Phase 4.5 實現教學指南 - 景點時間和預訂

## 📚 目錄

1. [Phase 4.5 目標](#phase-45-目標)
2. [核心功能](#核心功能)
3. [後端實現](#後端實現)
4. [前端實現](#前端實現)
5. [API 文檔](#api-文檔)
6. [完整測試](#完整測試)

---

## Phase 4.5 目標

**為景點添加時間和預訂管理功能：**

✅ 景點可以綁定到行程時間軸中的特定時間
✅ 支持預期停留時間
✅ 標記景點是否已預訂
✅ 添加預訂備註和說明

---

## 核心功能

### 新增字段

在 `ItineraryAttraction` 模型中添加：

```prisma
startTime        String?        // HH:MM 格式，景點開始時間
expectedDuration String?        // HH:MM 格式，預期停留時間
isReserved       Boolean        // 是否已預訂
reservationNotes String?        // 預訂備註
```

這些字段允許用戶：
- 指定景點的確切訪問時間
- 估計在景點的停留時間
- 標記是否已進行預訂（門票、導遊等）
- 添加預訂相關信息（確認號、特殊要求等）

---

## 後端實現

### Prisma Schema 更新

```prisma
model ItineraryAttraction {
  id                Int      @id @default(autoincrement())
  itineraryId       Int
  attractionId      Int
  dayIndex          Int
  orderIndex        Int
  startTime         String?      // ✅ 新增
  expectedDuration  String?      // ✅ 新增
  isReserved        Boolean  @default(false)  // ✅ 新增
  reservationNotes  String?      // ✅ 新增
  notes             String?
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt

  itinerary Itinerary @relation(fields: [itineraryId], references: [id], onDelete: Cascade)
  attraction Attraction @relation(fields: [attractionId], references: [id], onDelete: Cascade)
}
```

### API 端點

添加景點到行程時的完整請求：

```http
POST /api/itineraries/:itineraryId/attractions/:attractionId
Content-Type: application/json
Cookie: connect.sid=...

{
  "dayIndex": 1,
  "orderIndex": 1,
  "startTime": "09:00",
  "expectedDuration": "02:00",
  "isReserved": true,
  "reservationNotes": "Booked online, confirmation #12345"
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
  "expectedDuration": "02:00",
  "isReserved": true,
  "reservationNotes": "Booked online, confirmation #12345",
  "notes": null,
  "attraction": { ... },
  "createdAt": "2026-01-01T10:00:00Z",
  "updatedAt": "2026-01-01T10:00:00Z"
}
```

### 控制器邏輯

已在 `addAttractionToItinerary` 中實現：

```typescript
export const addAttractionToItinerary = async (req: Request, res: Response) => {
  const { dayIndex, orderIndex, startTime, expectedDuration, notes } = req.body;
  
  const itineraryAttraction = await prisma.itineraryAttraction.create({
    data: {
      itineraryId: parseInt(itineraryId),
      attractionId: parseInt(attractionId),
      dayIndex: parseInt(dayIndex),
      orderIndex: parseInt(orderIndex),
      startTime: startTime || null,           // ✅ 支持時間
      expectedDuration: expectedDuration || null,  // ✅ 支持停留時間
      isReserved: false,                      // ✅ 默認未預訂
      notes: notes || null,
    },
    include: { attraction: true },
  });

  res.status(201).json(itineraryAttraction);
};
```

---

## 前端實現

### AttractionDetailPage 新增表單

在景點詳情頁添加「新增到行程」區塊：

```jsx
<div className="mt-6 p-4 bg-blue-50 rounded-lg">
  <h3 className="font-semibold mb-4">Add to Itinerary</h3>
  
  <form onSubmit={handleAddToItinerary} className="space-y-4">
    {/* 開始時間 */}
    <div>
      <label className="form-label">Start Time</label>
      <input
        type="time"
        name="startTime"
        value={formData.startTime}
        onChange={handleInputChange}
        className="form-input w-full"
      />
    </div>

    {/* 預期停留時間 */}
    <div>
      <label className="form-label">Expected Duration (HH:MM)</label>
      <input
        type="text"
        name="expectedDuration"
        placeholder="02:00"
        value={formData.expectedDuration}
        onChange={handleInputChange}
        className="form-input w-full"
      />
    </div>

    {/* 預訂複選框 */}
    <div className="flex items-center">
      <input
        type="checkbox"
        id="isReserved"
        name="isReserved"
        checked={formData.isReserved}
        onChange={handleInputChange}
        className="mr-2"
      />
      <label htmlFor="isReserved">Already Reserved</label>
    </div>

    {/* 預訂備註 */}
    {formData.isReserved && (
      <div>
        <label className="form-label">Reservation Notes</label>
        <textarea
          name="reservationNotes"
          value={formData.reservationNotes}
          onChange={handleInputChange}
          className="form-input w-full"
          placeholder="Confirmation #, special requests, etc."
          rows="3"
        />
      </div>
    )}

    <button type="submit" className="btn-primary w-full">
      Add to Itinerary
    </button>
  </form>
</div>
```

### 服務層集成

```typescript
async addAttractionToItinerary(
  itineraryId: number,
  attractionId: number,
  data: {
    dayIndex: number;
    orderIndex: number;
    startTime?: string;
    expectedDuration?: string;
    isReserved?: boolean;
    reservationNotes?: string;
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
    throw new Error('Failed to add attraction');
  }

  return response.json();
}
```

---

## API 文檔

### 添加景點到行程（完整版）

```bash
curl -X POST http://172.21.195.171:3001/api/itineraries/1/attractions/5 \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "dayIndex": 1,
    "orderIndex": 1,
    "startTime": "09:00",
    "expectedDuration": "02:00",
    "isReserved": true,
    "reservationNotes": "Online ticket purchased"
  }'
```

### 更新景點時間信息

修改景點在行程中的時間可以通過刪除後重新添加，或擴展 API 以支援 PATCH。

### 時間軸顯示

在行程詳情頁的時間軸視圖中，景點會以如下格式顯示：

```
Day 1 (2026-01-15)
├─ 09:00 🎯 Louvre Museum (2h expected) ✅ Reserved
├─ 11:30 🎯 Café Lunch (1.5h expected)
└─ 13:00 🎯 Arc de Triomphe (1h expected)
```

---

## 完整測試

### 測試流程

```bash
# 1. 登入
curl -X POST http://172.21.195.171:3001/auth/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{"email":"test@example.com","password":"password123"}'

# 2. 創建行程
curl -X POST http://172.21.195.171:3001/api/itineraries \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"title":"Test Trip","startDate":"2026-02-01","endDate":"2026-02-03"}'

# 3. 創建景點
curl -X POST http://172.21.195.171:3001/api/attractions \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "title":"Test Attraction",
    "address":"Paris",
    "country":"France",
    "latitude":48.8606,
    "longitude":2.3352
  }'

# 4. 添加景點到行程（含時間信息）✅
curl -X POST http://172.21.195.171:3001/api/itineraries/1/attractions/1 \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "dayIndex":1,
    "orderIndex":1,
    "startTime":"09:00",
    "expectedDuration":"02:00",
    "isReserved":true,
    "reservationNotes":"Booked online"
  }'

# 5. 獲取行程詳情查看時間信息
curl http://172.21.195.171:3001/api/itineraries/1 -b cookies.txt | jq '.attractions[0]'
```

### 預期輸出

```json
{
  "id": 1,
  "itineraryId": 1,
  "attractionId": 1,
  "dayIndex": 1,
  "orderIndex": 1,
  "startTime": "09:00",
  "expectedDuration": "02:00",
  "isReserved": true,
  "reservationNotes": "Booked online",
  "notes": null,
  "attraction": {
    "id": 1,
    "title": "Test Attraction",
    "address": "Paris",
    "country": "France",
    "latitude": 48.8606,
    "longitude": 2.3352,
    ...
  }
}
```

---

## 常見問題

### Q: 為什麼需要 expectedDuration？

**A:** 預期停留時間用於：
- 計算景點的結束時間（09:00 + 2小時 = 11:00）
- 幫助規劃日程（確保景點間有足夠時間）
- 估計整個行程的時間消耗

### Q: isReserved 和 reservationNotes 有什麼區別？

**A:**
- **isReserved** - 布爾值，標誌是否已預訂
- **reservationNotes** - 文字字段，存儲預訂詳情（確認號、特殊要求等）

### Q: 如何修改已添加的景點時間？

**A:** 目前的實現是：
1. 刪除景點：`DELETE /api/itineraries/1/attractions/1`
2. 重新添加：`POST /api/itineraries/1/attractions/1` （新時間）

未來可以擴展為支持 PATCH 操作。

---

## 總結

**Phase 4.5 完成景點時間管理，關鍵成就：**

✅ ItineraryAttraction 新增 4 個字段
✅ 後端 API 完全支持時間信息
✅ 前端表單集成
✅ 時間軸視圖準備就緒
✅ 完整的測試和文檔

**下一步：Phase 5.5 - 交通管理**

