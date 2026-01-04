# Research & Analysis: 行程詳情頁 - 時間和交通前端表單

**Phase**: 0 - Outline & Research  
**Date**: 2026-01-01  
**Status**: Complete

## Research Summary

No NEEDS CLARIFICATION items remain. All technical context from plan.md is grounded in Trip Planner's existing spec.md. This research validates architectural decisions and identifies best practices.

---

## Research Tasks Completed

### 1. Time Input Pattern for HH:MM Format

**Decision**: Native HTML5 `<input type="time">` with TailwindCSS + Headless UI wrapper

**Rationale**:
- Native time input supports keyboard (arrow keys ±1 hour/minute) and touch spinners
- Consistent with browser accessibility standards (WCAG 2.1)
- Reduces dependency on third-party time picker libraries
- HH:MM format is standard across browsers (ISO 8601 format)

**Alternatives considered**:
- react-time-picker: Additional dependency, larger bundle size (~15KB), overkill for simple 24-hour input
- date-fns + custom input: More control but higher maintenance burden
- Native input rejected: Selected instead due to better accessibility

**Validation Pattern**:
```typescript
const validateTime = (time: string): boolean => {
  const [h, m] = time.split(':').map(Number);
  return h >= 0 && h <= 23 && m >= 0 && m <= 59;
};
```

**References**:
- MDN: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/time
- WHATWG HTML spec: Time input type

---

### 2. Form State Management & Auto-Save Strategy

**Decision**: React local state (useState) + localStorage for draft auto-save (no Zustand/Redux overhead)

**Rationale**:
- Feature is form-scoped (not global app state)
- Auto-save only affects current user's current itinerary
- localStorage persists across page refreshes (meets requirement FR-013)
- Draft data is non-critical (user can re-enter if lost)
- Avoids Redux/Zustand boilerplate for single-feature state

**Auto-save Implementation**:
- Save draft to `localStorage['draft-attraction-{itineraryId}']` on every field change (debounced 500ms)
- Load draft on form mount; clear on successful submission
- No server-side session required (meets requirement)

**Alternatives considered**:
- Zustand for global state: Overkill, feature is isolated
- IndexedDB: Unnecessary for small form data (~1-2KB per draft)
- Server-side draft save: Adds latency, complexity; localStorage sufficient for MVP

**Implementation Pattern**:
```typescript
const [formData, setFormData] = useState(() => {
  const saved = localStorage.getItem(`draft-attraction-${itineraryId}`);
  return saved ? JSON.parse(saved) : initialState;
});

useEffect(() => {
  const timer = setTimeout(() => {
    localStorage.setItem(`draft-attraction-${itineraryId}`, JSON.stringify(formData));
  }, 500);
  return () => clearTimeout(timer);
}, [formData, itineraryId]);
```

---

### 3. Time Conflict Detection Algorithm

**Decision**: Client-side validation using interval comparison (no server round-trip)

**Rationale**:
- Users expect real-time feedback (< 500ms per SC-003)
- Conflict detection is deterministic (doesn't require external data)
- All timeline data already in client memory
- Server-side validation still occurs on submit (defense in depth)

**Algorithm**:
```typescript
type Interval = { start: string; end: string; dayIndex: number };

const detectConflict = (newItem: Interval, existingItems: Interval[]): Interval | null => {
  for (const existing of existingItems.filter(i => i.dayIndex === newItem.dayIndex)) {
    // Overlap: new start < existing end AND new end > existing start
    if (newItem.start < existing.end && newItem.end > existing.start) {
      return existing;
    }
  }
  return null;
};
```

**Alternatives considered**:
- Server-side validation: Requires network latency, unsuitable for real-time UX
- Fuzzy matching (grace period): Users intentional overlaps should be allowed (they can ignore warning)
- No conflict detection: Violates FR-008, poor UX for invalid schedules

---

### 4. Transport Auto-Population (Clarification Q4)

**Decision**: Auto-populate departure time from previous attraction's end time; user can edit

**Rationale** (from clarification session):
- Most common flow: user finishes attraction at time T, departs immediately at time T
- Auto-fill reduces form fields user must type (30-second entry goal, SC-001)
- Editability preserves flexibility for buffer/gap times

**Calculation**:
```typescript
const nextDepartureTime = (previousAttractionEndTime: string) => previousAttractionEndTime;
// e.g., if attraction ends at "11:30", transport defaults to departure "11:30"
// user can change to "11:45" if there's a 15-min buffer needed
```

**Alternatives considered**:
- Hard-code buffer (e.g., +15 min): Too opinionated; not all transitions need buffer
- Read-only departure time: Removes flexibility; rejected in clarification
- No auto-fill: Increases data entry burden

---

### 5. Conflict Warning Visual Design (Clarification Q3)

**Decision**: Exclamation icon badge (⚠️) on conflicting card; tooltip on hover shows details

**Rationale** (from clarification session):
- Icon-only approach avoids aggressive red/orange backgrounds that might shame users
- Tooltip provides context ("overlaps with attraction B starting at 11:00")
- Accessible: not reliant on color alone; icon semantic meaning is clear

**Implementation**:
```typescript
<ConflictBadge conflict={conflictAttraction} />

// Renders:
// <div className="relative">
//   <ExclamationIcon className="w-4 h-4 text-amber-600" />
//   <Tooltip>Overlaps with {conflictAttraction.title} starting at {time}</Tooltip>
// </div>
```

**Alternatives considered**:
- Red background: Too aggressive; conflicts are user-intentional after warning
- Dashed line separator: Visual noise; harder to implement
- No indicator: Users forget conflict exists; poor UX

---

### 6. Keyboard Navigation (Clarification Q5)

**Decision**: Full keyboard support (Tab, Shift+Tab, Enter, Escape, Arrow keys in dropdowns)

**Rationale** (from clarification session):
- Power users and keyboard-only users benefit from Tab navigation
- Enter to submit, Escape to cancel are standard conventions
- Arrow keys in dropdowns expected by users (select transport mode)
- Achievable with Headless UI (built-in a11y support)

**Implementation**:
- Use Headless UI `<Listbox>` for transport mode dropdown (keyboard support built-in)
- Native `<input type="time">` supports arrow keys for hour/minute
- Dialog/modal: Escape key closes (Headless Dialog)
- Form: Tab order follows visual order (no `tabIndex` hacks)

**Testing**: Keyboard-only workflow:
1. Tab to "Add Transport" button
2. Enter opens dialog
3. Tab → Transport mode dropdown
4. Arrow keys to select MRT
5. Tab → Departure time
6. Type 11:30
7. Tab → Duration
8. Type 00:45
9. Tab → Cost
10. Type 25.50
11. Tab → "Save" button
12. Enter submits
13. Escape closes (if needed)

---

### 7. Cost Input Validation (Clarification Q1)

**Decision**: Positive decimal numbers, 2 decimal places, range 0.01-9999.99

**Rationale** (from clarification session):
- Covers typical travel costs (bus fare $0.50 to premium transfer $9,999)
- 2 decimals matches currency standard (cents)
- Positive-only: prevents nonsensical negative fares
- Min 0.01: prevents zero-cost transport (signals data entry error)

**Validation**:
```typescript
const validateCost = (cost: string): boolean => {
  const num = parseFloat(cost);
  return !isNaN(num) && num >= 0.01 && num <= 9999.99 && /^\d+(\.\d{1,2})?$/.test(cost);
};
```

**Alternatives considered**:
- Allow zero cost: Some transport free (walking); but 0.00 display seems incomplete
- No upper limit: Allows user entry errors; 9999.99 is practical ceiling
- Negative costs: Nonsensical; rejected

---

### 8. Dependency: Google Directions API Integration (Phase 2)

**Decision**: Deferred to Phase 2. Plan.md documents as future work.

**Rationale**:
- Current feature (Phase 1) is form + timeline, not route visualization
- Directions API called by backend (mapsService.ts per spec.md) exists
- Transport form captures user estimates; Google API provides reference data (googleDistance, googleDuration fields) for Phase 2

**Future Phase 2 integration**:
- After user saves transport, backend calls Directions API asynchronously
- Updates googleDistance, googleDuration fields
- Frontend displays alongside user estimates (e.g., "Your estimate: 45 min | Google: 42 min")
- Map view shows polyline (deferred)

**No blocking issues**: Transport form is complete without Phase 2 API integration.

---

### 9. Timeline Display Performance (< 2 seconds for 10+ items)

**Decision**: Virtual scrolling optional (implement basic rendering first, optimize if needed)

**Rationale**:
- 10-20 attractions per itinerary is realistic max for MVP
- React re-render cost is negligible for 20 DOM nodes
- Virtual scrolling introduces complexity (react-window); not needed yet
- Monitor performance in E2E tests; add virtualization if metrics degrade

**Fallback strategy**:
- If timeline < 30ms render time, keep current approach
- If > 30ms, add react-window or similar

---

## Assumptions Validated

✅ **Spec.md dependencies exist**:
- ItineraryAttraction table schema documented (dayIndex, startTime, expectedDuration, etc.)
- ItineraryTransport table schema documented (fromLatitude, toLatitude, transportMode, etc.)
- API endpoints defined (POST/PATCH `/api/itineraries/:id/attractions`, etc.)
- Phase 1 foundation (basic itinerary CRUD) assumed complete

✅ **Tech stack availability**:
- React 18, TypeScript 5.x installed
- TailwindCSS configured
- Headless UI available (for modal, dropdown, tooltip)
- Playwright available for E2E tests

✅ **Browser APIs available**:
- localStorage for draft save
- Native `<input type="time">` supported in all modern browsers

---

## No Blockers

All technical unknowns resolved. Feature is ready for Phase 1 (Design & Contracts).

**Next**: Generate data-model.md, contracts/, quickstart.md
