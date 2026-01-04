# Implementation Plan: 行程詳情頁 - 時間和交通前端表單

**Branch**: `001-transport-time-forms` | **Date**: 2026-01-01 | **Spec**: [specs/001-transport-time-forms/spec.md](spec.md)

**Input**: Feature specification from `/specs/001-transport-time-forms/spec.md`

## Summary

Building time scheduling and transport management forms for the itinerary detail page. Users can:
1. Add time information to attractions (start time, duration)
2. Add transport records between attractions (mode, duration, cost)
3. Edit both with auto-save draft recovery
4. Auto-populate transport departure times from previous attraction end times
5. Detect time conflicts with visual warning badges
6. Fully navigate forms via keyboard (Tab, Enter, Escape, Arrow keys)

Technical approach: React form components with local state + auto-save to browser storage. Form validation mirrors backend schema (ItineraryAttraction, ItineraryTransport from spec.md). Timeline display updates via React re-renders.

## Technical Context

**Language/Version**: TypeScript 5.x (strict mode, ES2020 target)

**Primary Dependencies**: 
- Frontend: React 18, TailwindCSS, Headless UI, Axios
- Backend (pre-existing): Express.js, Prisma ORM, SQLite

**Storage**: 
- Form drafts: Browser localStorage (auto-save)
- Persistent data: SQLite (ItineraryAttraction, ItineraryTransport tables)

**Testing**: 
- Unit: Jest (form validation logic)
- Integration: Playwright (form submission, timeline updates)
- Type checking: `tsc --noEmit --strict`

**Target Platform**: Web browser (modern Chromium, Firefox, Safari)

**Project Type**: Web application (frontend + backend)

**Performance Goals** (from spec.md success criteria):
- Form entry: < 30 seconds end-to-end
- Timeline render: < 2 seconds (10+ items)
- Conflict detection: < 500ms
- Edit-to-update: < 1 second
- 90% first-attempt success rate

**Constraints** (from spec.md):
- Cost input: 0.01-9999.99, 2 decimals
- Time format: HH:MM (24-hour)
- Timeline space: ≥60% of viewport height
- Keyboard navigation required (no mouse-only)

**Scale/Scope**: 
- Feature slice within itinerary detail page
- Max ~10-20 attractions per itinerary in MVP phase
- Forms are modal/dialog components

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Core Principles Assessment

| Principle | Status | Notes |
|-----------|--------|-------|
| **I. User-Centric Design** | ✅ PASS | Auto-save prevents loss; auto-populate reduces friction; keyboard navigation + conflict warnings support accessibility |
| **II. Full-Stack Type Safety** | ✅ PASS | All code in TypeScript strict mode; no `any` types without justification; form validation types align with Prisma schema |
| **III. Test-Driven Development** | ✅ PASS | Spec defines acceptance criteria (Given-When-Then); TDD approach: write Playwright E2E tests first, then implement |
| **IV. Map-First Architecture** | ⚠️ PARTIAL | This feature is timeline-focused, not map-focused. Map integration deferred to Phase 2 (route visualization). No violations; scope intentional. |
| **V. Data Security & Privacy** | ✅ PASS | Form drafts in localStorage (client-only, no sensitive data); API calls authenticated via existing session; cost input validation prevents injection |

### Gate Evaluation

✅ **PASSES ALL GATES** - No violations. Proceeding to Phase 0.

**Justification for IV (Map-First) exemption**:
- Phase 1 establishes timeline UI (non-map)
- Phase 2 will integrate route visualization on map
- Feature spec was explicitly scoped to "forms" (Phase 1 work)
- Map integration documented as future work, not deferred complexity

## Project Structure

### Documentation (this feature)

```text
specs/001-transport-time-forms/
├── plan.md              # This file (completed)
├── research.md          # Phase 0 output (to be generated)
├── data-model.md        # Phase 1 output (to be generated)
├── quickstart.md        # Phase 1 output (to be generated)
├── contracts/           # Phase 1 output (to be generated)
│   ├── attractions-time.md
│   └── transport.md
├── spec.md              # Specification (completed)
└── checklists/
    └── requirements.md  # Quality checklist (completed)
```

### Source Code (Web Application)

```text
frontend/src/
├── components/
│   ├── Itinerary/
│   │   ├── ItineraryDetail.tsx        # Main page (Phase 1 base)
│   │   ├── AttractionTimeForm.tsx     # NEW: Time input form
│   │   ├── TransportForm.tsx          # NEW: Transport input form
│   │   ├── TimelineView.tsx           # Modified: Display with forms
│   │   └── ConflictBadge.tsx          # NEW: Conflict warning icon
│   └── [existing components]
├── hooks/
│   ├── useAttractionTime.ts           # NEW: Form logic + validation
│   ├── useTransport.ts                # NEW: Form logic + validation
│   └── useTimelineSync.ts             # NEW: Timeline update logic
├── services/
│   ├── itineraryService.ts            # Modified: Add time/transport endpoints
│   └── draftService.ts                # NEW: Auto-save draft to localStorage
├── types/
│   └── index.ts                       # Modified: Add form data types
└── utils/
    └── timeValidation.ts              # NEW: HH:MM validation, conflict detection

backend/src/
├── routes/
│   └── itineraries.ts                 # Modified: Add POST/PATCH transport endpoints
├── controllers/
│   ├── itineraryController.ts         # Modified: Add attraction time update
│   └── transportController.ts         # NEW: Transport CRUD handlers
├── services/
│   └── itineraryService.ts            # Modified: Add transport business logic
└── [existing structure]

tests/
├── unit/
│   ├── timeValidation.test.ts         # NEW: HH:MM parsing, conflict detection
│   ├── draftService.test.ts           # NEW: localStorage auto-save
│   └── [existing tests]
├── integration/
│   ├── attractionTime.test.ts         # NEW: Time form submission
│   ├── transport.test.ts              # NEW: Transport form submission
│   └── [existing tests]
└── e2e/
    ├── itinerary-timeline.spec.ts     # NEW: Playwright tests (forms, timeline, conflicts)
    └── [existing tests]
```

**Structure Decision**: Web application (frontend + backend). 
- Frontend: React components for forms, hooks for state management, service for API/localStorage
- Backend: Express controllers + services for ItineraryTransport CRUD
- Tests: Unit (validation), Integration (API), E2E (user workflows)
- Follows existing Trip Planner architecture

## Complexity Tracking

> No constitution violations. No complexity justifications needed.
