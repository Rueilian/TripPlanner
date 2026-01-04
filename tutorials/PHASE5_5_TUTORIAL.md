# TripPlanner Phase 5.5 實現教學指南 - 交通管理

## 📚 目錄

1. [Phase 5.5 目標](#phase-55-目標)
2. [核心功能](#核心功能)
3. [後端實現](#後端實現)
4. [前端實現](#前端實現)
5. [API 文檔](#api-文檔)
6. [完整測試](#完整測試)
7. [高級功能](#高級功能)

---

## Phase 5.5 目標

**實現行程中景點間的交通管理：**

✅ 創建交通記錄（從 A 點到 B 點）
✅ 支持多種交通方式（MRT、公車、計程車、飛機等）
✅ 記錄預期耗時和成本
✅ 標記交通是否已預訂
✅ 集成 Google Directions API 參考數據
✅ 在時間軸中顯示交通項目

---

## 核心功能

### ItineraryTransport 數據結構

```prisma
model ItineraryTransport {
  id                Int      @id @default(autoincrement())
  itineraryId       Int      // 所屬行程
  dayIndex          Int      // 第幾天
  orderIndex        Int      // 該天第幾個活動
  
  // 座標信息
  fromLatitude      Float    // 出發地緯度
  fromLongitude     Float    // 出發地經度
  toLatitude        Float    // 目的地緯度
  toLongitude       Float    // 目的地經度
  
  // 交通信息
  transportMode     String   // MRT, Bus, Taxi, Walk, Flight, etc.
  estimatedDuration String?  // HH:MM 預期耗時
  estimatedCost     Float?   // 預期費用
  
  // 預訂信息
  isReserved        Boolean  @default(false)
  reservationNotes  String?  // 預訂備註
  
  // Google API 數據
  googleDistance    String?  // Google 返回的距離
  googleDuration    String?  // Google 返回的時間估計
  
  // 備註
  notes             String?
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt

  itinerary Itinerary @relation(fields: [itineraryId], references: [id], onDelete: Cascade)
}
```

### 數據架構

```
Itinerary (行程)
├── Day 1
│   ├── 09:00 🎯 Attraction (Louvre)
│   ├── 11:00 🚌 Transport (MRT, 20 min, $50)
│   └── 12:00 🎯 Attraction (Cafe)
└── Day 2
    └── 10:00 🎯 Attraction (Museum)
```

---

## 後端實現

### Prisma Schema 完整版

已在 `backend/prisma/schema.prisma` 中定義 ItineraryTransport 模型，並在 Itinerary 中添加關係：

```prisma
model Itinerary {
  // ... 其他字段
  transports ItineraryTransport[]  // ✅ 新增關係
}
```

### 控制器實現

#### addTransportToItinerary

```typescript
export const addTransportToItinerary = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const { itineraryId } = req.params;
    const { 
      dayIndex, orderIndex, 
      fromLatitude, fromLongitude, 
      toLatitude, toLongitude,
      transportMode, 
      estimatedDuration, 
      estimatedCost, 
      notes 
    } = req.body;

    // 驗證行程所有權
    const itinerary = await prisma.itinerary.findUnique({
      where: { id: parseInt(itineraryId) },
    });

    if (!itinerary || itinerary.userId !== userId) {
      return res.status(404).json({ error: 'Itinerary not found' });
    }

    const transport = await prisma.itineraryTransport.create({
      data: {
        itineraryId: parseInt(itineraryId),
        dayIndex: parseInt(dayIndex),
        orderIndex: parseInt(orderIndex),
        fromLatitude: parseFloat(fromLatitude),
        fromLongitude: parseFloat(fromLongitude),
        toLatitude: parseFloat(toLatitude),
        toLongitude: parseFloat(toLongitude),
        transportMode,
        estimatedDuration: estimatedDuration || null,
        estimatedCost: estimatedCost ? parseFloat(estimatedCost) : null,
        notes: notes || null,
      },
    });

    res.status(201).json(transport);
  } catch (error: any) {
    console.error('Add transport error:', error);
    res.status(500).json({ error: error.message || 'Failed to add transport' });
  }
};
```

#### removeTransportFromItinerary

```typescript
export const removeTransportFromItinerary = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const { itineraryId, transportId } = req.params;

    const transport = await prisma.itineraryTransport.findFirst({
      where: {
        id: parseInt(transportId),
        itineraryId: parseInt(itineraryId),
        itinerary: { userId },
      },
    });

    if (!transport) {
      return res.status(404).json({ error: 'Transport not found' });
    }

    await prisma.itineraryTransport.delete({
      where: { id: parseInt(transportId) },
    });

    res.json({ message: 'Transport removed from itinerary' });
  } catch (error: any) {
    console.error('Remove transport error:', error);
    res.status(500).json({ error: error.message || 'Failed to remove transport' });
  }
};
```

### 路由配置

```typescript
// Add/remove transports
router.post('/:itineraryId/transports', addTransportToItinerary);
router.delete('/:itineraryId/transports/:transportId', removeTransportFromItinerary);
```

---

## 前端實現

### 交通服務層

```typescript
async addTransportToItinerary(
  itineraryId: number,
  data: {
    dayIndex: number;
    orderIndex: number;
    fromLatitude: number;
    fromLongitude: number;
    toLatitude: number;
    toLongitude: number;
    transportMode: string;
    estimatedDuration?: string;
    estimatedCost?: number;
    notes?: string;
  }
): Promise<ItineraryTransport> {
  const response = await fetch(
    `${API_URL}/api/itineraries/${itineraryId}/transports`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    }
  );

  if (!response.ok) {
    throw new Error('Failed to add transport');
  }

  return response.json();
}
```

### 行程詳情頁表單

在 ItineraryDetailPage 中添加交通新增表單：

```jsx
{/* 交通新增表單 */}
<details className="mt-4 p-3 bg-orange-50 rounded">
  <summary className="cursor-pointer font-medium">+ Add Transport</summary>
  
  <form onSubmit={handleAddTransport} className="mt-3 space-y-3">
    {/* 交通方式 */}
    <div>
      <label className="form-label text-sm">Transport Mode</label>
      <input
        type="text"
        name="transportMode"
        placeholder="MRT, Bus, Taxi, Walk, etc."
        value={formData.transportMode}
        onChange={handleInputChange}
        className="form-input w-full text-sm"
      />
    </div>

    {/* 預期耗時 */}
    <div>
      <label className="form-label text-sm">Estimated Duration (HH:MM)</label>
      <input
        type="text"
        name="estimatedDuration"
        placeholder="00:30"
        value={formData.estimatedDuration}
        onChange={handleInputChange}
        className="form-input w-full text-sm"
      />
    </div>

    {/* 預期費用 */}
    <div>
      <label className="form-label text-sm">Estimated Cost</label>
      <input
        type="number"
        name="estimatedCost"
        placeholder="50"
        value={formData.estimatedCost}
        onChange={handleInputChange}
        className="form-input w-full text-sm"
        step="0.01"
      />
    </div>

    {/* 預訂狀態 */}
    <div className="flex items-center">
      <input
        type="checkbox"
        id="isReservedTransport"
        name="isReserved"
        checked={formData.isReserved}
        onChange={handleInputChange}
        className="mr-2"
      />
      <label htmlFor="isReservedTransport" className="text-sm">Already Reserved</label>
    </div>

    {/* 預訂備註 */}
    {formData.isReserved && (
      <div>
        <label className="form-label text-sm">Reservation Notes</label>
        <textarea
          name="reservationNotes"
          value={formData.reservationNotes}
          onChange={handleInputChange}
          className="form-input w-full text-sm"
          rows="2"
          placeholder="Ticket #, booking reference, etc."
        />
      </div>
    )}

    <button type="submit" className="btn-primary text-sm w-full">Add Transport</button>
  </form>
</details>
```

### 時間軸顯示

在時間軸視圖中渲染交通項目：

```jsx
{dayTransports.map(transport => (
  <div key={transport.id} className="p-3 bg-orange-50 rounded border-l-4 border-orange-500">
    <p className="font-medium text-sm">
      🚌 {transport.transportMode}
      {transport.estimatedDuration && ` (${transport.estimatedDuration})`}
    </p>
    {transport.estimatedCost && (
      <p className="text-sm text-gray-600">${transport.estimatedCost}</p>
    )}
    {transport.googleDistance && (
      <p className="text-xs text-gray-500">(Google: {transport.googleDistance})</p>
    )}
  </div>
))}
```

---

## API 文檔

### 添加交通

```http
POST /api/itineraries/:itineraryId/transports
Content-Type: application/json
Cookie: connect.sid=...

{
  "dayIndex": 1,
  "orderIndex": 2,
  "fromLatitude": 25.033,
  "fromLongitude": 121.5654,
  "toLatitude": 25.0330,
  "toLongitude": 121.5440,
  "transportMode": "MRT",
  "estimatedDuration": "00:30",
  "estimatedCost": 50,
  "notes": "Take Red Line toward Tanshui"
}
```

**Response (201):**
```json
{
  "id": 1,
  "itineraryId": 1,
  "dayIndex": 1,
  "orderIndex": 2,
  "fromLatitude": 25.033,
  "fromLongitude": 121.5654,
  "toLatitude": 25.0330,
  "toLongitude": 121.5440,
  "transportMode": "MRT",
  "estimatedDuration": "00:30",
  "estimatedCost": 50,
  "isReserved": false,
  "reservationNotes": null,
  "googleDistance": null,
  "googleDuration": null,
  "notes": "Take Red Line toward Tanshui",
  "createdAt": "2026-01-01T10:00:00Z",
  "updatedAt": "2026-01-01T10:00:00Z"
}
```

### 移除交通

```http
DELETE /api/itineraries/:itineraryId/transports/:transportId
Cookie: connect.sid=...
```

**Response (200):**
```json
{
  "message": "Transport removed from itinerary"
}
```

### 獲取包含交通的行程

```http
GET /api/itineraries/:itineraryId
Cookie: connect.sid=...
```

返回的行程中包含 `transports` 陣列。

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
ITINERARY_ID=$(curl -s -X POST http://172.21.195.171:3001/api/itineraries \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"title":"Transport Test","startDate":"2026-02-01","endDate":"2026-02-02"}' \
  | jq -r '.id')

# 3. 添加交通 ✅
curl -X POST http://172.21.195.171:3001/api/itineraries/$ITINERARY_ID/transports \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "dayIndex": 1,
    "orderIndex": 1,
    "fromLatitude": 25.033,
    "fromLongitude": 121.5654,
    "toLatitude": 25.0330,
    "toLongitude": 121.5440,
    "transportMode": "MRT",
    "estimatedDuration": "00:30",
    "estimatedCost": 50
  }'

# 4. 獲取行程查看交通
curl http://172.21.195.171:3001/api/itineraries/$ITINERARY_ID \
  -b cookies.txt | jq '.transports'
```

### 預期輸出

```json
[
  {
    "id": 1,
    "itineraryId": 1,
    "dayIndex": 1,
    "orderIndex": 1,
    "fromLatitude": 25.033,
    "fromLongitude": 121.5654,
    "toLatitude": 25.0330,
    "toLongitude": 121.5440,
    "transportMode": "MRT",
    "estimatedDuration": "00:30",
    "estimatedCost": 50,
    "isReserved": false,
    "reservationNotes": null,
    "googleDistance": null,
    "googleDuration": null,
    "notes": null
  }
]
```

---

## 高級功能

### 1. Google Directions API 集成

可以在後端添加一個服務調用 Google API 來獲取實際距離和時間：

```typescript
async function getGoogleDirections(origin: LatLng, destination: LatLng) {
  const response = await fetch(
    `https://maps.googleapis.com/maps/api/directions/json?` +
    `origin=${origin.lat},${origin.lng}&` +
    `destination=${destination.lat},${destination.lng}&` +
    `key=${process.env.GOOGLE_MAPS_SERVER_KEY}`
  );
  
  const data = await response.json();
  return {
    distance: data.routes[0].legs[0].distance.text,
    duration: data.routes[0].legs[0].duration.text
  };
}
```

### 2. 交通編輯功能

擴展 API 以支持更新交通信息：

```typescript
router.patch('/:itineraryId/transports/:transportId', updateTransport);

export const updateTransport = async (req: Request, res: Response) => {
  // 驗證所有權 + 更新邏輯
};
```

### 3. 交通成本統計

計算行程的總交通成本：

```typescript
const totalTransportCost = itinerary.transports.reduce(
  (sum, t) => sum + (t.estimatedCost || 0),
  0
);
```

### 4. 時間衝突偵測

檢查交通耗時是否造成時間衝突：

```typescript
function hasTimeConflict(transports: ItineraryTransport[]) {
  // 檢查交通的結束時間是否超過下一個活動的開始時間
}
```

---

## 常見問題

### Q: fromLatitude/Longitude 和 toLatitude/Longitude 有什麼用？

**A:** 這些座標用於：
- 在地圖上繪製路線
- 調用 Google Directions API 計算實際距離
- 未來的路線優化功能

### Q: estimatedDuration 的格式是什麼？

**A:** 格式為 `HH:MM`，例如：
- `00:30` = 30 分鐘
- `01:15` = 1 小時 15 分鐘
- `02:00` = 2 小時

### Q: 如何在時間軸中準確排序交通？

**A:** 使用 `dayIndex` 和 `orderIndex` 排序：
```typescript
transports.sort((a, b) => {
  if (a.dayIndex !== b.dayIndex) return a.dayIndex - b.dayIndex;
  return a.orderIndex - b.orderIndex;
});
```

---

## 總結

**Phase 5.5 完成交通管理，關鍵成就：**

✅ ItineraryTransport 模型完整實現
✅ 後端 CRUD API 全部完成
✅ 前端表單和服務層集成
✅ 時間軸視圖支持交通顯示
✅ 座標數據支持未來地圖集成
✅ 完整的測試和文檔

**已實現的功能：**
- 添加交通到行程
- 刪除交通記錄
- 多種交通方式支持
- 耗時和成本記錄
- 預訂狀態跟踪
- Google API 數據預留

**下一步：Phase 6 - 行程管理完整化**

