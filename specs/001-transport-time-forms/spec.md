# Feature Specification: 行程詳情頁 - 時間和交通前端表單

**Feature Branch**: `001-transport-time-forms`  
**Created**: 2026-01-01  
**Status**: Draft  
**Input**: 在 Phase 1 基礎上先新增時間和交通的前端表單

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 新增景點時間資訊表單 (Priority: P1)

使用者在行程詳情頁新增景點時，需要填寫該景點在行程中的時間安排（開始時間、預期停留時間）。表單應提供直觀的時間輸入界面，支援日期選擇（自動預設為該景點所在的天數）、時間選擇（HH:MM 格式）和預期停留時間輸入。

**Why this priority**: 時間資訊是行程規劃的核心，使用者必須能夠為每個景點定義確切的訪問時段。此功能直接影響時間軸視圖和地圖路線規劃的準確性。

**Independent Test**: 可通過新增一個景點並填寫完整的時間資訊來測試。驗證表單接收 (dayIndex, startTime, expectedDuration) 並顯示驗證成功。

**Acceptance Scenarios**:

1. **Given** 使用者在行程詳情頁，Day 1 景點列表為空，**When** 點擊「新增景點」按鈕，**Then** 彈出表單包含景點選擇、開始時間（HH:MM）、預期停留時間（HH:MM）欄位
2. **Given** 使用者已選擇景點，**When** 輸入開始時間「09:00」和停留時間「02:30」，**Then** 表單顯示「該景點計劃 09:00-11:30 停留 2 小時 30 分鐘」
3. **Given** 時間欄位已填寫，**When** 使用者點擊「新增」按鈕，**Then** 景點卡片在時間軸上出現，並顯示時間標籤

---

### User Story 2 - 新增交通記錄表單 (Priority: P1)

使用者在行程詳情頁時間軸視圖中，景點之間或景點與住宿之間可新增交通記錄。表單應允許使用者選擇起點、終點、交通方式、預計耗時和費用。

**Why this priority**: 交通連接整個行程，是旅遊規劃的關鍵環節。此功能使使用者能夠記錄景點間的交通細節，並為費用預算和時間規劃提供基礎。

**Independent Test**: 可通過在兩個景點之間新增交通記錄並填寫交通方式、耗時、費用來測試。驗證交通記錄在時間軸上顯示。

**Acceptance Scenarios**:

1. **Given** 使用者在 Day 1 時間軸上已有景點 A（11:30 結束），**When** 點擊景點 A 下方的「新增交通」，**Then** 彈出表單顯示起點預設為景點 A，包含交通方式選擇、預計耗時、預計費用欄位
2. **Given** 交通表單已開啟，**When** 使用者選擇「MRT」為交通方式，輸入耗時「00:45」、費用「25」，**Then** 表單顯示摘要「MRT 45 分鐘，預計費用 NT$25」
3. **Given** 交通資訊已填寫，**When** 使用者點擊「新增」按鈕，**Then** 交通記錄在時間軸上景點之間顯示，並更新下個景點的預期開始時間

---

### User Story 3 - 編輯景點和交通時間 (Priority: P2)

使用者應能夠編輯已新增景點的時間資訊（開始時間、停留時間）和已新增交通的詳情（交通方式、耗時、費用）。編輯應即時更新時間軸視圖。

**Why this priority**: 旅遊規劃常需調整，使用者必須能夠快速修改時間和交通資訊而不需刪除重新新增。

**Independent Test**: 可通過編輯已新增的景點時間，驗證時間軸自動更新。

**Acceptance Scenarios**:

1. **Given** 時間軸上已顯示景點卡片（開始時間 09:00），**When** 使用者點擊景點卡片的「編輯」按鈕，**Then** 彈出編輯表單，原始值預填
2. **Given** 編輯表單已開啟，**When** 使用者修改開始時間為「10:00」並點擊「保存」，**Then** 景點卡片時間標籤更新為「10:00」，時間軸重新排序

---

### User Story 4 - 時間衝突偵測和警告 (Priority: P2)

系統應偵測景點或交通的時間衝突（如景點停留時間超出後續景點開始時間），並向使用者顯示警告。使用者應能夠忽略警告或調整時間。

**Why this priority**: 防止使用者建立不可行的時間規劃，提升使用者信心。

**Independent Test**: 可通過新增景點 A（09:00-11:30）和景點 B（11:00 開始）來測試。系統應顯示時間重疊警告。

**Acceptance Scenarios**:

1. **Given** 景點 A 結束時間 11:30，景點 B 開始時間 11:00，**When** 使用者提交表單，**Then** 系統顯示警告「景點停留時間與下個景點衝突」
2. **Given** 警告已顯示，**When** 使用者點擊「忽略」，**Then** 景點仍被新增，時間軸顯示視覺衝突提示

---

### Edge Cases

- 使用者新增景點但未填寫時間欄位時，系統應顯示驗證錯誤並提示必填
- 使用者輸入無效的時間格式（如 25:00）時，系統應拒絕並顯示錯誤信息
- 景點停留時間為 0 時，系統應允許（如快速經過），但在時間軸上標記為特殊類型
- 跨日期交通（景點 A 在 Day 1，景點 B 在 Day 2）應自動識別並提醒使用者
- 使用者開啟表單但未完成提交時，系統應自動保存表單草稿；使用者重新開啟同一表單時，應自動恢復之前的草稿數據

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 系統必須提供時間輸入表單，支援日期選擇器（預設為當前日期）和時間輸入（HH:MM 格式）
- **FR-002**: 系統必須驗證時間輸入的有效性（0-23 時，0-59 分）
- **FR-003**: 系統必須允許使用者為景點設定預期停留時間（HH:MM 格式）
- **FR-004**: 系統必須提供交通方式選擇下拉列表（預設選項：MRT、Bus、Taxi、Walk、Car、其他）
- **FR-005**: 系統必須允許使用者輸入交通預計耗時（HH:MM 格式）和預計費用（正數，最多 2 位小數，範圍 0.01-9999.99）
- **FR-005a**: 建立新交通記錄時，系統應自動填充出發時間為前一景點的結束時間，用戶可編輯
- **FR-006**: 系統必須在時間軸上以視覺方式顯示景點時間（開始時間-結束時間）
- **FR-007**: 系統必須在時間軸上以視覺方式顯示交通記錄（交通方式、耗時）
- **FR-008**: 系統必須偵測時間衝突（景點停留時間超過後續景點開始時間）並顯示警告
- **FR-008a**: 使用者忽略時間衝突警告後，衝突的景點卡片應在時間軸上顯示感嘆號圖標徽章，懸停時顯示衝突詳情提示
- **FR-009**: 系統必須允許使用者編輯已新增景點的時間資訊
- **FR-010**: 系統必須允許使用者編輯已新增交通的詳情
- **FR-011**: 系統必須在編輯後即時更新時間軸視圖
- **FR-012**: 系統必須支援在時間軸上新增多個景點和交通的排序（按時間自動排序）
- **FR-013**: 系統必須自動保存表單草稿，用戶關閉表單時無需確認，重新開啟時自動恢復未完成的表單數據

### Key Entities *(include if feature involves data)*

- **景點時間記錄 (ItineraryAttraction 表擴展)**: 代表景點在行程中的時間安排，包含 dayIndex（第幾天）、orderIndex（同日期內的順序）、startTime（HH:MM 開始時間）、expectedDuration（HH:MM 預期停留時間）、isReserved（是否已預訂）、reservationNotes（預訂備註）
- **交通記錄 (ItineraryTransport)**: 代表景點之間或景點與住宿之間的交通，包含 fromLatitude/fromLongitude（起點座標）、toLatitude/toLongitude（終點座標）、transportMode（交通方式）、estimatedDuration（HH:MM 預計耗時）、estimatedCost（預計費用）、dayIndex、orderIndex

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 使用者可在 30 秒內新增一個完整的景點時間資訊（包含時間和停留時間）
- **SC-002**: 時間軸視圖可正確顯示 10 個以上的景點，且加載時間不超過 2 秒
- **SC-003**: 時間衝突警告應在 500 毫秒內偵測並顯示
- **SC-004**: 編輯景點或交通信息後，時間軸應在 1 秒內重新排序並更新
- **SC-005**: 90% 的使用者應能正確填寫景點時間表單，無需額外提示
- **SC-006**: 所有時間輸入欄位應支援鍵盤輸入和點擊選擇兩種方式
- **SC-007**: 時間軸應在行程詳情頁的主視圖中佔據合理空間（至少 viewport 高度的 60%）

### Accessibility

- **ACC-001**: 系統必須支援完整的鍵盤導航（Tab、Shift+Tab、Enter 提交、Escape 關閉、Dropdown 中的方向鍵）
- **ACC-002**: 所有表單控件必須可通過鍵盤單獨操作，無需使用滑鼠/觸控

### Assumptions

- 景點和住宿數據已在 Phase 1 中建立，此功能僅新增時間和交通表單
- 使用者已在行程詳情頁，並能夠查看已新增的景點和住宿
- 後端 API 已支援景點時間和交通記錄的 CRUD 操作（基於 spec.md 定義）
- 日期選擇器由已安裝的 UI 庫提供（TailwindCSS + Headless UI）
- 時間軸視圖的基礎 HTML 結構已在 Phase 1 中建立

## Clarifications

### Session 2026-01-01

- Q: Cost input validation (min/max, decimal places)? → A: Positive decimals 0.01-9999.99, 2 decimal places
- Q: Form cancellation & unsaved changes behavior? → A: Always auto-save form drafts
- Q: Visual indicator for time conflicts after user ignores warning? → A: Exclamation icon badge with tooltip
- Q: Auto-populate transport departure time from previous attraction end time? → A: Auto-populate with editability
- Q: Keyboard navigation accessibility level? → A: Full keyboard navigation (Tab, Shift+Tab, Enter, Escape, Arrow keys)
