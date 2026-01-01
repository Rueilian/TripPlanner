# Transport Feature - 功能需求更新

## 📝 更新摘要

已根據用户需求，在 Trip Planner 應用中添加了**交通管理（Transport）**功能，完善行程時間軸。

---

## 🚌 交通管理功能

### 核心概念
交通是景點之間的**連接**，而非獨立資源。用戶在規劃行程時：
1. 添加景點 A（開始時間 09:00、停留時間 2 小時）
2. 添加交通記錄：搭 MRT → 終點
3. 添加景點 B（開始時間 12:00、停留時間 1.5 小時）
4. 依此類推...

### 欄位詳情

#### ItineraryTransport（中間表）
```javascript
{
  id: number (PK),
  itineraryId: number (FK),
  
  // 起終點
  fromLatitude: float,
  fromLongitude: float,
  toLatitude: float,
  toLongitude: float,
  
  // 使用者輸入
  transportMode: string ('MRT', 'Bus', '計程車', 'Walk', 自由文本),
  estimatedDuration: string (HH:MM，使用者填寫),
  estimatedCost: float (nullable，使用者估計費用),
  
  // 預訂信息
  isReserved: boolean (是否已預訂，如火車票、租車等),
  reservationNotes: string (預訂備註，如訂票確認號),
  
  // 排序信息
  dayIndex: number (第幾天),
  orderIndex: number (該天內的順序，用於時間軸排序),
  
  // Google API 返回（供參考）
  googleDistance: string ('1.5 km' etc),
  googleDuration: string ('20 mins' etc),
  
  createdAt: datetime,
  updatedAt: datetime
}
```

### ItineraryAttraction 新增欄位

景點在行程中現在包含以下新欄位：
```javascript
{
  // 現有欄位...
  
  // 新增欄位
  startTime: string (HH:MM，該景點開始時間),
  expectedDuration: string (HH:MM，預期停留時間),
  isReserved: boolean (是否已預訂，如餐廳訂位),
  reservationNotes: string (預訂備註，如訂位時間),
}
```

---

## ⏰ 時間軸結構

### 顯示格式

```
Day 1 (2026-01-15)
├─ 09:00-11:00 [景點] 台北101 (2h)
├─ 11:00-11:30 [交通] 搭 MRT → 20分鐘 (Google參考: 15分鐘)
├─ 11:30-13:00 [景點] 故宮博物院 (1.5h)
├─ 13:00-14:00 [交通] 搭 公車 (自由填寫) → 費用 $50
└─ 14:00-15:30 [景點] 鼎泰豐 用餐 (1.5h，已預訂)

Day 2 (2026-01-16)
├─ 09:00-12:00 [住宿] 台北君悅酒店 (check-out)
├─ 12:00-13:00 [交通] 搭 計程車 → 費用 $300
└─ 13:00- [住宿] 老房子青年旅館 (check-in)
```

### 排序規則
1. **優先級**：按 `dayIndex` 分組
2. **順序**：同日期內按 `orderIndex` 和 `startTime` 排序
3. **顯示**：自動計算結束時間 = startTime + expectedDuration

---

## 🔄 Google Directions API 整合

### 用途
當用戶添加交通記錄時，後端自動調用 Google Directions API：
- 計算起終點間的**實際距離**
- 獲取**官方估計時間**（根據交通方式）
- 返回給前端作為**參考資訊**

### 顯示方式
```
使用者輸入：搭 MRT → 預計 20 分鐘，費用 $50

系統顯示：
搭 MRT → 20分鐘 (預計)
     ↓ Google 參考: 15分鐘, 距離 1.5 km
```

---

## 📋 新增 Phase

### Phase 4.5：景點時間和預訂（10 小時）
- 後端：更新 `ItineraryAttraction` 欄位
- 前端：景點時間/停留時間/預訂 UI

### Phase 5.5：交通管理（16 小時）
- 後端：交通 CRUD API + Google Directions 整合
- 前端：交通新增/編輯/刪除 UI + 時間軸顯示

### Phase 6：行程管理 + 時間軸（22 小時）
- 後端：完整的時間軸計算和排序
- 前端：時間軸視圖完整實現（按時間排列所有項目）

---

## 📊 工作量變化

| 原計劃 | 更新後 | 差異 |
|-------|--------|------|
| Phase 4：景點管理 | Phase 4 + 4.5 | +10h |
| Phase 5：住宿管理 | Phase 5 + 5.5 | +16h |
| Phase 6：行程管理 | Phase 6（擴大） | +4h |
| **總計：160h** | **192h** | **+32h** |

---

## ✨ 使用者體驗流程

### 建立行程示例

```
1. 使用者建立行程「台北3日遊」(2026-01-15 ~ 2026-01-17)

2. Day 1 - 景點探索
   ├─ 點擊「新增景點」→ 選擇「台北101」
   ├─ 設定開始時間：09:00
   ├─ 設定停留時間：02:00（2小時）
   ├─ 是否預訂：☑ （複選框勾選）
   └─ 預訂備註：「已購票」

3. Day 1 - 添加交通
   ├─ 點擊「新增交通」→ 從台北101到故宮
   ├─ 交通方式：MRT
   ├─ 預計耗時：00:30
   ├─ 預計費用：$50
   ├─ 是否預訂：☐
   └─ 系統自動顯示：Google參考時間 20分鐘

4. Day 1 - 繼續添加景點和交通...

5. 查看行程
   ├─ Timeline 視圖 → 按時間顯示完整流程
   ├─ Map 視圖 → 地圖上顯示景點和路線
   └─ List 視圖 → 列表查看所有項目
```

---

## 🔍 技術實現亮點

1. **靈活的交通方式**：使用者自由填寫，不限制選項
2. **預訂追蹤**：方便使用者標記哪些項目已預訂（門票、餐廳、火車等）
3. **Google API 參考**：無需強制依賴 API，使用者自行填寫時間，API 數據作為參考
4. **完整時間軸**：景點 + 交通 + 住宿 統一在一個時間軸中顯示
5. **自動計算**：根據開始時間和停留時間自動計算結束時間

---

## 📌 重要說明

### 預訂字段的含義
- `isReserved`：是否已完成預約/購票（True/False）
- `reservationNotes`：預約詳情（確認號、時間、特殊要求等）

### 例子
```
景點：台北101
- isReserved: true
- reservationNotes: "已購票，時間 2026-01-15 09:00"

交通：搭 MRT
- isReserved: false（不需預約）
- reservationNotes: null

餐廳：鼎泰豐
- isReserved: true
- reservationNotes: "已訂位，2人，15:00"
```

---

**更新時間**：2025-12-30
**下一步**：開始 Phase 2 後端開發
