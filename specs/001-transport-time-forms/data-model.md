# Data Model: 行程詳情頁 - 時間和交通前端表單

**Phase**: 1 - Design & Contracts  
**Date**: 2026-01-01  
**Status**: Complete

## Entity Summary

This feature extends existing Prisma schema entities (ItineraryAttraction, ItineraryAccommodation) and introduces ItineraryTransport. Data model aligns with spec.md definitions.

---

## Entity: ItineraryAttraction (Extended)

**Purpose**: Time scheduling for an attraction within an itinerary

**Prisma Schema** (spec.md reference):
```prisma
model ItineraryAttraction {
  id              Int     @id @default(autoincrement())
  itineraryId     Int
  attractionId    Int
  dayIndex        Int     // 1-based (Day 1 = 1)
  orderIndex      Int     // Order within day (1, 2, 3...)
  startTime       String  // HH:MM format (e.g., "09:00")
  expectedDuration String // HH:MM format (e.g., "02:30")
  isReserved      Boolean @default(false)
  reservationNotes String? @db.Text
  notes           String? @db.Text
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  itinerary       Itinerary @relation(fields: [itineraryId], references: [id], onDelete: Cascade)
  attraction      Attraction @relation(fields: [attractionId], references: [id], onDelete: Cascade)
  
  @@unique([itineraryId, attractionId, dayIndex]) // Only one entry per (itinerary, attraction, day)
  @@index([itineraryId])
  @@index([attractionId])
  @@index([dayIndex])
}
```

**Field Specifications**:

| Field | Type | Constraints | Frontend Validation | Backend Validation |
|-------|------|-------------|-------------------|--------------------|
| `dayIndex` | Int | 1-based, ≥1, ≤366 | Dropdown (calculated from itinerary dates) | Ensure ≥1 and within itinerary range |
| `orderIndex` | Int | ≥0, auto-calculated | Auto-increment when adding | Auto-calculate on save |
| `startTime` | String (HH:MM) | Valid time (00:00-23:59) | `<input type="time">` + validateTime() | Regex: `^\d{2}:\d{2}$` |
| `expectedDuration` | String (HH:MM) | Valid duration (00:00-23:59) | `<input type="time">` + validateTime() | Regex: `^\d{2}:\d{2}$` |
| `isReserved` | Boolean | - | Checkbox (optional, Phase 2+) | - |
| `reservationNotes` | String (nullable) | Max 500 chars | Textarea (Phase 2+) | Trim, max length check |
| `notes` | String (nullable) | Max 500 chars | Textarea (Phase 2+) | Trim, max length check |

**Calculated Fields** (frontend only):
```typescript
interface ItineraryAttractionWithCalc extends ItineraryAttraction {
  endTime: string; // Calculated: startTime + expectedDuration
  durationMinutes: number; // Calculated: expectedDuration in minutes
}
```

Example: startTime "09:00" + expectedDuration "02:30" = endTime "11:30"

**Validation Rules**:

1. **Required**: startTime, expectedDuration
2. **Format**: HH:MM (24-hour)
3. **Range**: 00:00 to 23:59
4. **Conflict detection**: startTime/endTime must not overlap with adjacent attractions on same day (warning, user can override)
5. **Cross-day constraint**: If attraction is on Day 2 and previous day has attractions, earliest start on Day 2 ≥ 00:00 (always valid)

---

## Entity: ItineraryTransport (New)

**Purpose**: Transport record between locations (attraction-to-attraction, attraction-to-accommodation, accommodation-to-attraction)

**Prisma Schema** (spec.md reference):
```prisma
model ItineraryTransport {
  id              Int     @id @default(autoincrement())
  itineraryId     Int
  
  // Source & destination (coordinates)
  fromLatitude    Float
  fromLongitude   Float
  toLatitude      Float
  toLongitude     Float
  
  // User input
  transportMode   String  // e.g., "MRT", "Bus", "Taxi", "Walk", "Car", "其他"
  estimatedDuration String // HH:MM format
  estimatedCost   Float?  // Nullable; 0.01-9999.99 if provided, 2 decimals
  
  // Timing & ordering
  dayIndex        Int     // 1-based
  orderIndex      Int     // Order within day
  
  // Reservation tracking
  isReserved      Boolean @default(false)
  reservationNotes String? @db.Text
  
  // Google API reference data (Phase 2)
  googleDistance  String? // e.g., "2.5 km"
  googleDuration  String? // e.g., "45 mins"
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  itinerary       Itinerary @relation(fields: [itineraryId], references: [id], onDelete: Cascade)
  
  @@index([itineraryId])
  @@index([dayIndex])
}
```

**Field Specifications**:

| Field | Type | Constraints | Frontend Validation | Backend Validation |
|-------|------|-------------|-------------------|--------------------|
| `fromLatitude` | Float | -90 to 90 | Auto-populated from previous attraction/accommodation | Range check |
| `fromLongitude` | Float | -180 to 180 | Auto-populated from previous attraction/accommodation | Range check |
| `toLatitude` | Float | -90 to 90 | Auto-populated from next attraction/accommodation | Range check |
| `toLongitude` | Float | -180 to 180 | Auto-populated from next attraction/accommodation | Range check |
| `transportMode` | String | One of enum list | Dropdown: MRT, Bus, Taxi, Walk, Car, 其他 | Enum validation |
| `estimatedDuration` | String (HH:MM) | Valid time | `<input type="time">` + validateTime() | Regex: `^\d{2}:\d{2}$` |
| `estimatedCost` | Float (nullable) | 0.01-9999.99, 2 decimals | `<input type="number" step="0.01">` + validateCost() | Decimal validation, range check |
| `dayIndex` | Int | 1-based, ≥1 | Auto-calculated from context | Validate ≥1, ≤366 |
| `orderIndex` | Int | ≥0 | Auto-calculated | Auto-increment on save |
| `isReserved` | Boolean | - | Checkbox (optional, Phase 2+) | - |
| `reservationNotes` | String (nullable) | Max 500 chars | Textarea (Phase 2+) | Trim, max length check |
| `googleDistance` | String (nullable) | - | Read-only (Phase 2) | Updated by backend async |
| `googleDuration` | String (nullable) | - | Read-only (Phase 2) | Updated by backend async |

**Validation Rules**:

1. **Required**: transportMode, estimatedDuration, fromLatitude, fromLongitude, toLatitude, toLongitude
2. **Optional**: estimatedCost (can be null for free transport)
3. **Cost format**: Positive decimal, 2 places, 0.01-9999.99 (or null)
4. **Cross-day transport**: If fromDay ≠ toDay, allow but warn user
5. **Timing constraint**: Departure time (from previous activity) + estimatedDuration ≤ arrival time (next activity on same day)

---

## Relationship Diagrams

### ItineraryAttraction Timeline Sequence
```
Day 1:
  Attraction A: 09:00-11:30
  Transport (A→B): 11:30-12:15 (duration 00:45)
  Attraction B: 12:15-14:30
  Transport (B→C): 14:30-14:45 (duration 00:15)
  Attraction C: 14:45-16:00

Day 2:
  Accommodation: 07:00-09:00 (optional overnight)
  Transport (Accommodation→D): 09:00-09:30 (duration 00:30)
  Attraction D: 09:30-11:00
  ...
```

**Ordering Rules**:
- Within a day: Items (attractions + transports) ordered by startTime
- Across days: orderIndex resets to 0 for each day (Day 1 has items 0-N, Day 2 has items 0-M)
- Transport orderIndex = previous attraction orderIndex + 0.5 (for display purposes)

---

## State Machine: Attraction Time

```
UNSCHEDULED (creation)
  ↓
  [User fills startTime, expectedDuration]
  ↓
SCHEDULING (form open, auto-save to localStorage)
  ↓
  [User clicks Submit]
  ↓
SUBMITTING (API call in progress)
  ├─ ✅ → SCHEDULED (success)
  └─ ❌ → SCHEDULING (error; user can retry)

SCHEDULED
  ↓
  [User clicks Edit button]
  ↓
  SCHEDULING (edit mode)
  ↓
  [User saves changes]
  ↓
  UPDATING (API call in progress)
  ├─ ✅ → SCHEDULED (updated)
  └─ ❌ → SCHEDULING (error; restore previous values)

SCHEDULED → CONFLICT_WARNING
  ↓
  [Conflict detected with adjacent attraction]
  ↓
  [User clicks Ignore]
  ↓
  SCHEDULED_WITH_CONFLICT (visual badge displayed)
```

---

## Frontend Type Definitions

```typescript
// Form input state (matches Prisma fields)
interface AttractionTimeFormData {
  itineraryId: number;
  attractionId: number;
  dayIndex: number;
  startTime: string; // HH:MM
  expectedDuration: string; // HH:MM
  notes?: string;
  isReserved?: boolean;
  reservationNotes?: string;
}

interface TransportFormData {
  itineraryId: number;
  fromLatitude: number;
  fromLongitude: number;
  toLatitude: number;
  toLongitude: number;
  transportMode: string; // MRT | Bus | Taxi | Walk | Car | 其他
  estimatedDuration: string; // HH:MM
  estimatedCost?: number; // decimal, or undefined
  dayIndex: number;
  isReserved?: boolean;
  reservationNotes?: string;
}

// Validation result
interface ValidationError {
  field: string;
  message: string;
  code: 'REQUIRED' | 'INVALID_FORMAT' | 'OUT_OF_RANGE' | 'CONFLICT';
}

// Timeline item (union type)
type TimelineItem = 
  | (ItineraryAttraction & { type: 'ATTRACTION'; endTime: string })
  | (ItineraryTransport & { type: 'TRANSPORT' });

// Conflict detection result
interface ConflictResult {
  hasConflict: boolean;
  conflictWith?: {
    type: 'ATTRACTION' | 'TRANSPORT';
    id: number;
    title: string;
    startTime: string;
    endTime: string;
  };
  message: string;
}
```

---

## Migration Path (Backend)

Assuming Phase 1 created basic Itinerary/Attraction structures. This feature requires:

```sql
-- If ItineraryAttraction doesn't exist, create:
CREATE TABLE ItineraryAttraction (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  itineraryId INTEGER NOT NULL,
  attractionId INTEGER NOT NULL,
  dayIndex INTEGER NOT NULL,
  orderIndex INTEGER NOT NULL,
  startTime TEXT NOT NULL,
  expectedDuration TEXT NOT NULL,
  isReserved BOOLEAN DEFAULT 0,
  reservationNotes TEXT,
  notes TEXT,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (itineraryId) REFERENCES Itinerary(id) ON DELETE CASCADE,
  FOREIGN KEY (attractionId) REFERENCES Attraction(id) ON DELETE CASCADE,
  UNIQUE(itineraryId, attractionId, dayIndex)
);

-- New table for transport:
CREATE TABLE ItineraryTransport (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  itineraryId INTEGER NOT NULL,
  fromLatitude REAL NOT NULL,
  fromLongitude REAL NOT NULL,
  toLatitude REAL NOT NULL,
  toLongitude REAL NOT NULL,
  transportMode TEXT NOT NULL,
  estimatedDuration TEXT NOT NULL,
  estimatedCost REAL,
  dayIndex INTEGER NOT NULL,
  orderIndex INTEGER NOT NULL,
  isReserved BOOLEAN DEFAULT 0,
  reservationNotes TEXT,
  googleDistance TEXT,
  googleDuration TEXT,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (itineraryId) REFERENCES Itinerary(id) ON DELETE CASCADE
);

-- Indexes for performance:
CREATE INDEX idx_ItineraryAttraction_itineraryId ON ItineraryAttraction(itineraryId);
CREATE INDEX idx_ItineraryAttraction_dayIndex ON ItineraryAttraction(dayIndex);
CREATE INDEX idx_ItineraryTransport_itineraryId ON ItineraryTransport(itineraryId);
CREATE INDEX idx_ItineraryTransport_dayIndex ON ItineraryTransport(dayIndex);
```

---

## Validation Summary

**Client-Side (React)**:
- HH:MM format validation
- Time range (00:00-23:59)
- Cost decimal format & range
- Conflict detection (timeline comparison)
- Required field checks

**Server-Side (Express/Prisma)**:
- Duplicate constraint (ItineraryAttraction unique index)
- Foreign key validation (itineraryId, attractionId, attractionId exists)
- Type validation (Prisma handles Float, String, Int)
- Ownership check (user can only modify their own itinerary)
- Conflict revalidation (in case concurrent updates)

---

## No Blocking Issues

Schema is ready for implementation. Phase 1 complete.

**Next**: Generate contracts/ and quickstart.md
