# Roster & Statistics Polish: Midnight Navy Glass & Dynamic Data Filtering

A targeted visual and functional refinement to remove empty zero-count rows from Statistics tables, replace the dark theme with an eye-comfort Deep Midnight Navy palette, redesign shift containers into modern glass tiles with glowing time badges, and enhance grid contrast with double-line weekly boundaries.

## User Review & Critical Decisions

> [!IMPORTANT]
> The following design and architectural choices were confirmed with the user in Phase 1:
> - **Theme Atmosphere**: Deep Midnight Navy with soft frosted glass panels (avoiding pure black and high-glare surfaces).
> - **Shift Container Style**: Modern glass tiles with bold glowing time badges for optimal legibility in both light and dark modes.
> - **Weekly Grid Separation**: Subtle double-line separator after each Saturday (`border-r-4 border-double`) alongside clean single-border column lines between dates.
> - **Statistics Row Filtering**: Dynamic month-level filtering that automatically hides any shift or leave row where the sum across all dates is zero, while always retaining the bottom `Scheduled Agents` summary row.

---

## 1. Overview & Core Concept

- **What It Does**:
  1. **Dynamic Statistics Filtering**: Automatically filters out unused shift codes (e.g. `14:00:00`, `16:00:00`, `17:00:00`, `PH`, `Casual` when inactive) in both Table 1 (Operational Shifts & Leaves) and Table 2 (InfoPiP Dedicated Shifts), showing only rows with real operational data plus the `Scheduled Agents` count.
  2. **Deep Midnight Navy Palette**: Upgrades the dark mode from stark black to a calibrated midnight navy (`#0b1329` / `#0f172a` / `#1e293b`) with frosted translucent surfaces, soft specular borders, and anti-glare typography.
  3. **Modern Glass Shift Tiles**: Replaces plain color boxes with modern glass tiles featuring glowing colored badges, crisp monospace tabular numerals, and high contrast against both light and dark backgrounds.
  4. **Calendar Grid Structure**: Enhances daily column borders for sharp visual separation, with a distinct double-line boundary after each Saturday to structure the month week-by-week.

- **Target Audience / Persona**: Operations managers, shift supervisors, and team members monitoring daily staffing coverage and scheduling integrity.
- **Key Value**: Clean, clutter-free statistics focused solely on active shifts, paired with a restful, modern aesthetic that eliminates eye strain during extended roster reviews.

---

## 2. User Experience & Visual Design

### Key User Flows
1. **Navigating to Statistics**: Opening the Statistics tab immediately presents compact, dense tables where only active shifts are listed. Zero-activity shift rows are pruned away, eliminating the need to scroll past empty `0` rows.
2. **Switching Between Themes**: Toggling Dark/Light mode smoothly shifts between a clean daylight glass appearance (soft porcelain backgrounds with saturated text badges) and a deep midnight navy posture (subtle frosted borders, glowing shift badges, no eye strain).
3. **Scanning Across Weeks**: Reading left-to-right across the roster table, each day is neatly outlined with a crisp hairline border, and every Saturday concludes with an eye-catching double-line separator that groups each 7-day work cycle.

### Visual Identity & Theme
- **Color Palette & Mood**:
  - *Dark Canvas*: Deep Midnight Navy (`#080e1e` body, `#0d172e` card surface, `#142244` borders).
  - *Light Canvas*: Crisp soft slate (`#f8fafc` body, `#ffffff` card surface, `#e2e8f0` borders).
  - *Shifts Color System*:
    - **07:00 / 08:00**: Morning Emerald & Sky (`emerald-500` / `sky-500` glow)
    - **10:00 / 12:00**: Midday Cyan & Teal (`teal-500` / `cyan-500` glow)
    - **15:00**: Afternoon Amber (`amber-500` glow)
    - **23:00**: Night Rose (`rose-500` glow)
    - **OFF**: Quiet muted slate glass with soft contrast (`slate-400` dark, `slate-600` light)
- **Typography & Hierarchy**:
  - Font families: `Plus Jakarta Sans` for headers and UI controls, `JetBrains Mono` with `tabular-nums` for shift times, counts, and SF IDs.
  - Optical compensation: Bold weights for shift times (`font-bold` / `font-black`) to ensure readability on high-DPI screens.
- **Component Styling & Layout**:
  - Shifts rendered as rounded-sm glass tiles with border highlights and subtle inner illumination.
  - Saturday column delimiters styled with `border-r-4 border-double border-indigo-400 dark:border-indigo-500/80` for clear weekly demarcation.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Client-Side Zero-Row Pruning in Statistics**:
  - *Chosen Approach*: Compute `sum(counts)` for each shift/leave code across all dates in the active month. If `sum === 0`, omit the row. Always render `Scheduled Agents` row regardless of sum.
  - *Why*: Eliminates clutter from unused shift codes (e.g., shifts that only occur in other months) without requiring changes to backend Google Apps Script payloads.
  - *Alternatives Considered*: Hardcoding a fixed list of active shifts (rejected because active shifts vary between months).

- **Decision 2: Midnight Navy Rather Than Pitch Black**:
  - *Chosen Approach*: Replace `#000000` / `#040814` pitch black with layered dark navy tints (`#080e1e` / `#0d172e`).
  - *Why*: True black (#000000) causes intense halation and eye fatigue with bright colored text; deep midnight navy provides soft specular depth, pleasant glass transparency, and superior WCAG AA contrast.

- **Decision 3: Subtle Double-Line Saturday Separator**:
  - *Chosen Approach*: Use CSS `border-double` with `border-r-4` tinted in indigo to visually distinguish full weeks without disrupting table cell geometry.
  - *Why*: Meets the user's explicit request for a bigger, clearer separator between weeks while preserving the compact layout.

---

## 4. Technical Architecture & Data Strategy

```
┌────────────────────────────────────────────────────────────────────────┐
│                          App Container                                 │
│  State: isDarkMode, viewMode ('roster' | 'stats' | 'tl'), activeMonth  │
└───────────────────┬─────────────────────────────────┬──────────────────┘
                    │                                 │
                    ▼                                 ▼
┌───────────────────────────────────────┐ ┌──────────────────────────────┐
│            RosterTable                │ │        StatisticsView        │
│ - Compact Sticky SFID / Name / Profile│ │ - Dynamic Row Filter:        │
│ - Date Borders: border-r hairline     │ │   sum(counts) > 0 for shifts │
│ - Saturday: border-r-4 border-double  │ │   and leaves                 │
│ - Modern Glass Tiles (getStatusStyle) │ │ - Always-on Scheduled Agents │
└───────────────────┬───────────────────┘ └──────────────┬───────────────┘
                    │                                    │
                    ▼                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                   rosterUtils.ts & index.css                           │
│ - getStatusStyle: Modern glowing glass tiles (Light & Midnight Navy)   │
│ - Global CSS: Deep Midnight Navy background and sticky header classes  │
└────────────────────────────────────────────────────────────────────────┘
```

### File Modification Plan
1. **`src/components/StatisticsView.tsx`**:
   - Add filter predicate: `activeShifts = TABLE_1_SHIFTS.filter(s => table1TotalForShift(s) > 0)`.
   - Add filter predicate for leaves: `activeLeaves = TABLE_1_LEAVES.filter(l => table1TotalForLeave(l) > 0)`.
   - Add filter predicate for Table 2: `activeTable2Shifts = TABLE_2_SHIFTS.filter(s => table2TotalForShift(s) > 0)`.
   - Update table styling to match Midnight Navy glass surfaces and double-line Saturday week dividers.
2. **`src/utils/rosterUtils.ts`**:
   - Redesign `getStatusStyle` with modern glass tile styles, glowing colored badges, and high legibility text.
3. **`src/components/RosterTable.tsx`**:
   - Update header and cell column boundaries: `border-r border-slate-200 dark:border-slate-800` for dates, and `border-r-4 border-double border-indigo-400 dark:border-indigo-500/80` after every Saturday.
   - Refine shift tile rendering for high luster.
4. **`src/index.css`**:
   - Update `.dark` sticky column colors to Deep Midnight Navy (`#080e1e` / `#0d172e`).
   - Enhance table borders and scrollbar contrast.
