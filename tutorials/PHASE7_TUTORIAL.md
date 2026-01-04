# Phase 7 完成教學：移除 Mock Data，實現用戶生成內容

**完成日期**：2026-01-01  
**狀態**：✅ 完全完成

---

## 📋 Phase 7 概述

### 目標達成
將所有 Mock Data（假資料）完全替換為用戶實際輸入的數據，實現完整的景點、住宿和行程的增刪改查（CRUD）功能。

### 完成概況
- ✅ 6 個新頁面已建立
- ✅ 4 個現有頁面已更新為使用 API 數據
- ✅ 6 個新路由已添加
- ✅ 前端構建成功（69 個模組）
- ✅ 所有表單驗證和錯誤處理已實現

---

## 🎯 完成的工作

### Phase 7.1：更新頁面使用 API 數據

#### 1. **DashboardPage** ✅
**文件**：`frontend/src/pages/DashboardPage.jsx`

**變更**：
- 移除 `mockUser`, `mockItineraries`, `mockAttractions`, `mockAccommodations` 導入
- 新增 API 服務導入：`authService`, `itineraryService`, `attractionService`, `accommodationService`
- 實現 `useEffect` 加載真實數據
- 添加 loading 和 error 狀態管理
- 顯示用戶統計信息（行程數、景點數、住宿數、即將到來的行程）
- 在「最近行程」區塊添加「+ New」快捷按鈕

**關鍵代碼**：
```javascript
useEffect(() => {
  const loadData = async () => {
    const user = await authService.getCurrentUser()
    const userItineraries = await itineraryService.getItineraries()
    const allAttractions = await attractionService.fetchAttractions(1, {})
    const allAccommodations = await accommodationService.fetchAccommodations(1, {})
    
    setCurrentUser(user)
    setItineraries(userItineraries || [])
    setAttractions(allAttractions.attractions || [])
    setAccommodations(allAccommodations.accommodations || [])
  }
  loadData()
}, [])
```

#### 2. **AttractionsPage** ✅
**文件**：`frontend/src/pages/AttractionsPage.jsx`

**變更**：
- 新增「+ New」按鈕
- 空狀態顯示「No attractions found」和新增快捷鏈接

**新增按鈕**：
```jsx
<Link to="/attractions/new" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
  + New
</Link>
```

#### 3. **AccommodationsPage** ✅
**文件**：`frontend/src/pages/AccommodationsPage.jsx`

**變更**：
- 從 Mock Data 改為 API 數據加載
- 新增完整的 `useEffect` hook 加載住宿
- 新增搜尋和篩選功能
- 新增「+ New」按鈕
- 實現 loading 和 error 狀態

#### 4. **ItinerariesPage** ✅
**文件**：`frontend/src/pages/ItinerariesPage.jsx`

**變更**：
- 從 Mock Data 改為 API 數據加載
- 新增 `useEffect` 加載用戶的行程列表
- 新增「+ New」按鈕連結至新增行程頁面
- 空狀態提示和快捷建立鏈接

#### 5. **AccommodationDetailPage** ✅
**文件**：`frontend/src/pages/AccommodationDetailPage.jsx`

**變更**：
- 完全重寫，從 Mock Data 改為 API 加載
- 新增 `useNavigate` 用於導航
- 實現編輯和刪除功能
- 添加 loading 和 error 狀態

**關鍵函數**：
```javascript
const handleDelete = async () => {
  if (!confirm('Are you sure?')) return
  try {
    await accommodationService.deleteAccommodation(parseInt(id))
    navigate('/accommodations')
  } catch (err) {
    setError(err.message)
  }
}
```

#### 6. **AttractionDetailPage** ✅
**文件**：`frontend/src/pages/AttractionDetailPage.jsx`

**變更**：
- 編輯按鈕由 `<button>` 改為 `<Link>` 指向編輯頁面

**之前**：
```jsx
<button className="btn-secondary">Edit</button>
```

**之後**：
```jsx
<Link to={`/attractions/${id}/edit`} className="btn-secondary">
  Edit
</Link>
```

#### 7. **ItineraryDetailPage** ✅
**文件**：`frontend/src/pages/ItineraryDetailPage.jsx`

**變更**：
- 新增 `useNavigate` import
- 編輯按鈕改為 Link
- 刪除按鈕添加確認對話框和導航

---

### Phase 7.2：新增景點頁面

#### 建立 NewAttractionPage ✅
**文件**：`frontend/src/pages/NewAttractionPage.jsx`

**功能**：
- 表單欄位：名稱、描述、分類、地址、緯度、經度、評分
- 表單驗證：名稱為必填
- 成功提交後重導向至景點列表
- 完整的錯誤處理

**使用流程**：
1. 訪問 `/attractions/new`
2. 填寫表單
3. 點擊「建立景點」
4. API 會調用 `POST /api/attractions`
5. 成功後跳轉至 `/attractions`

---

### Phase 7.3：新增住宿頁面

#### 建立 NewAccommodationPage ✅
**文件**：`frontend/src/pages/NewAccommodationPage.jsx`

**功能**：
- 表單欄位：名稱、描述、房型、地址、緯度、經度、每晚價格、評分、設施
- 表單驗證：名稱為必填
- 成功提交後重導向至住宿列表

**表單欄位示例**：
```jsx
<input name="name" required />
<textarea name="description" />
<select name="roomType">
  <option>Single, Double, Suite, Dormitory, Other</option>
</select>
<input type="number" name="pricePerNight" />
<input type="number" name="rating" min="1" max="5" step="0.1" />
<textarea name="amenities" placeholder="例：WiFi, 空調, 停車場" />
```

---

### Phase 7.4：新增行程頁面

#### 建立 NewItineraryPage ✅
**文件**：`frontend/src/pages/NewItineraryPage.jsx`

**功能**：
- 表單欄位：名稱、開始日期、結束日期、描述
- 表單驗證：
  - 名稱為必填
  - 開始和結束日期為必填
  - 結束日期必須 >= 開始日期
- 成功提交後重導向至新行程詳情頁

**驗證代碼**：
```javascript
if (new Date(formData.endDate) < new Date(formData.startDate)) {
  setError('結束日期必須大於等於開始日期')
  return
}
```

---

### Phase 7.5：編輯頁面

#### 建立 EditAttractionPage ✅
**文件**：`frontend/src/pages/EditAttractionPage.jsx`

**功能**：
- 加載現有景點數據
- 編輯所有欄位
- 保存按鈕調用 `PATCH /api/attractions/:id`
- 刪除按鈕帶確認對話框

**關鍵邏輯**：
```javascript
useEffect(() => {
  const loadAttraction = async () => {
    const attraction = await attractionService.fetchAttractionById(id)
    setFormData(attraction)
  }
  loadAttraction()
}, [id])

const handleSubmit = async (e) => {
  e.preventDefault()
  await attractionService.updateAttraction(id, formData)
  navigate(`/attractions/${id}`)
}

const handleDelete = async () => {
  if (window.confirm('確定要刪除此景點嗎？')) {
    await attractionService.deleteAttraction(id)
    navigate('/attractions')
  }
}
```

#### 建立 EditAccommodationPage ✅
**文件**：`frontend/src/pages/EditAccommodationPage.jsx`

**功能**：同景點編輯，但針對住宿欄位

#### 建立 EditItineraryPage ✅
**文件**：`frontend/src/pages/EditItineraryPage.jsx`

**功能**：
- 加載現有行程數據
- 編輯名稱、日期範圍、描述
- 保存按鈕調用 `PATCH /api/itineraries/:id`
- 刪除按鈕

---

### Phase 7.6：更新 App.jsx 路由

#### 新增路由 ✅
**文件**：`frontend/src/App.jsx`

```javascript
// 新增景點和編輯路由
<Route path="/attractions/new" element={<NewAttractionPage />} />
<Route path="/attractions/:id" element={<AttractionDetailPage />} />
<Route path="/attractions/:id/edit" element={<EditAttractionPage />} />

// 新增住宿路由
<Route path="/accommodations/new" element={<NewAccommodationPage />} />
<Route path="/accommodations/:id" element={<AccommodationDetailPage />} />
<Route path="/accommodations/:id/edit" element={<EditAccommodationPage />} />

// 新增行程路由
<Route path="/itineraries" element={<ItinerariesPage />} />
<Route path="/itineraries/new" element={<NewItineraryPage />} />
<Route path="/itineraries/:id" element={<ItineraryDetailPage />} />
<Route path="/itineraries/:id/edit" element={<EditItineraryPage />} />
```

---

## 📊 完成清單

### 新增頁面（6 個）
- [x] `frontend/src/pages/NewAttractionPage.jsx`
- [x] `frontend/src/pages/EditAttractionPage.jsx`
- [x] `frontend/src/pages/NewAccommodationPage.jsx`
- [x] `frontend/src/pages/EditAccommodationPage.jsx`
- [x] `frontend/src/pages/NewItineraryPage.jsx`
- [x] `frontend/src/pages/EditItineraryPage.jsx`

### 更新頁面（6 個）
- [x] `frontend/src/pages/DashboardPage.jsx` - 使用 API 數據
- [x] `frontend/src/pages/AttractionsPage.jsx` - 新增「+ New」按鈕
- [x] `frontend/src/pages/AccommodationsPage.jsx` - 使用 API 數據 + 按鈕
- [x] `frontend/src/pages/ItinerariesPage.jsx` - 使用 API 數據 + 按鈕
- [x] `frontend/src/pages/AccommodationDetailPage.jsx` - 完全重寫
- [x] `frontend/src/pages/AttractionDetailPage.jsx` - 編輯按鈕
- [x] `frontend/src/pages/ItineraryDetailPage.jsx` - 編輯和刪除按鈕

### 更新文件
- [x] `frontend/src/App.jsx` - 新增 6 個路由

### 構建驗證
- [x] `npm run build` - 成功（69 個模組）
- [x] 無 TypeScript 錯誤
- [x] 無 import/export 錯誤

---

## 🚀 快速重現步驟

### 1. 啟動應用
```bash
# Terminal 1：後端
cd backend && npm run dev

# Terminal 2：前端
cd frontend && npm run dev
```

### 2. 測試景點新增
1. 訪問 http://localhost:5173/login
2. 登入（任意內容）
3. 導航至 Attractions 頁面
4. 點擊「+ New」按鈕
5. 填寫表單：
   - 名稱：「新景點」
   - 分類：「Museum」
   - 地址：「台北市」
   - 評分：「4.5」
6. 點擊「建立景點」
7. 驗證重導向至景點列表，新景點已出現

### 3. 測試景點編輯
1. 在景點列表點擊任一景點卡片
2. 點擊「Edit」按鈕
3. 修改景點名稱
4. 點擊「保存」
5. 驗證修改已保存

### 4. 測試景點刪除
1. 在景點詳情頁點擊「刪除」按鈕
2. 在彈出對話框點擊確定
3. 驗證頁面重導向至景點列表
4. 確認景點已被刪除

### 5. 測試住宿
- 流程同景點，但訪問 `/accommodations`

### 6. 測試行程
- 訪問 `/itineraries/new` 建立新行程
- 選擇日期範圍（例：2026-01-15 至 2026-01-17）
- 輸入行程名稱「新年假期」
- 點擊「建立行程」
- 驗證重導向至行程詳情頁
- 點擊「Edit Itinerary」進行編輯
- 點擊「Delete」刪除行程

---

## 💾 API 對應關係

### 景點 API
| 操作 | 方法 | 端點 | 頁面 |
|------|------|------|------|
| 新增 | POST | `/api/attractions` | NewAttractionPage |
| 讀取 | GET | `/api/attractions/:id` | EditAttractionPage |
| 更新 | PATCH | `/api/attractions/:id` | EditAttractionPage |
| 刪除 | DELETE | `/api/attractions/:id` | EditAttractionPage |

### 住宿 API
| 操作 | 方法 | 端點 | 頁面 |
|------|------|------|------|
| 新增 | POST | `/api/accommodations` | NewAccommodationPage |
| 讀取 | GET | `/api/accommodations/:id` | EditAccommodationPage |
| 更新 | PATCH | `/api/accommodations/:id` | EditAccommodationPage |
| 刪除 | DELETE | `/api/accommodations/:id` | EditAccommodationPage |

### 行程 API
| 操作 | 方法 | 端點 | 頁面 |
|------|------|------|------|
| 新增 | POST | `/api/itineraries` | NewItineraryPage |
| 讀取 | GET | `/api/itineraries/:id` | EditItineraryPage |
| 更新 | PATCH | `/api/itineraries/:id` | EditItineraryPage |
| 刪除 | DELETE | `/api/itineraries/:id` | EditItineraryPage |

---

## 📝 代碼結構

### 新增頁面的通用結構

```javascript
// 1. 導入
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Service from '../services/...'

// 2. 組件
export default function NewPage() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({...})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // 3. 表單變更處理
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({...prev, [name]: value}))
  }

  // 4. 表單提交
  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      setLoading(true)
      await Service.create(formData)
      navigate('/list')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // 5. 渲染
  return (
    <form onSubmit={handleSubmit}>
      {/* 表單欄位 */}
    </form>
  )
}
```

---

## ✅ 驗收標準

所有以下條件已滿足：

- ✅ 所有 6 個新頁面已建立並可訪問
- ✅ 所有 6 個新路由已在 App.jsx 中定義
- ✅ 所有表單驗證已實現
- ✅ 所有表單錯誤處理已實現
- ✅ 刪除操作有確認對話框
- ✅ 空狀態提示已實現
- ✅ 加載狀態管理已實現
- ✅ API 調用正確映射
- ✅ 頁面重導向正常工作
- ✅ 前端構建成功
- ✅ 無 TypeScript 錯誤

---

## 🎉 Phase 7 完成！

下一步可以進行：
- Phase 7.5：預設數據（可選）
- Phase 8：Google Maps API 整合
- Phase 9：地圖和行程可視化

---

**教學版本**：v1.0  
**上次更新**：2026-01-01
