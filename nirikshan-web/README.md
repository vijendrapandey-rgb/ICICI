# Nirikshan · Web (Vite + React + TypeScript)

The ICICI Prudential AML platform front end. This package has four features, ported from the Claude prototype (updated 25 Dec 2026):

- **Investor 360**
- **Global Search**
- **Name Screening**
- **Reports** (MIS, History MIS and the investor history PDF)

See `CHANGELOG.md` for what changed since the first package.

All data is sample data from the prototype. Every place that needs a real service is marked in the code, and these actions currently show a toast.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # tsc -b && vite build → dist/
npm run typecheck
```

Requirements: Node 18+.

Stack:
- React 19
- TypeScript 5.7 in strict mode, with `noUnusedLocals` and `noUnusedParameters`
- Vite 6

The path alias is `@/` → `src/`.

## Structure

```
src/
  main.tsx                 entry
  app/                     AppShell: side nav, sticky header (breadcrumb · Global Search · profile), routes
  assets/                  Nirikshan logo
  shared/
    components/            Drawer, Modal, Pagination, SubHeader, icons, ui (Segmented, Toast, CheckBox, RadioMark, StatusPill…)
    styles/base.css        design tokens and shared classes, scoped under .nk
    utils/format.ts        INR, lakh/crore, dates
  features/
    investor360/           Investor360Page + components, data, utils (chart model, holdings, network)
    globalSearch/          GlobalSearch + logic (classify, search), data (search index, city master)
    nameScreening/         NameScreeningPage + pages, dialogs, components, logic (store, filters, audit), data
    reports/               ReportsPage + components (MIS History drawer, history PDF), logic (filters, Excel, PDF model), data
```

Each feature has an `index.ts` (or a default page export for Investor 360). A feature only imports from `@/shared`. The features never import each other. The app shell connects them.

## Features

### Investor 360 — `features/investor360`

`<Investor360Page arrivedFrom screeningContext stickyTop onBack onInitiateScreening onOpenCase onViewAllCases onOpenInvestor />`

Includes this week's changes:
- **Graph:** 320px tall, with Open Full View (Esc exits). The Type | Sub-Operation switch sits next to the Bar and Line icons. Date range is 1Y, 3Y, 5Y, Inception or a custom range. Graph View By is M, 3M (Q), 6M (HY) or Y. Legends sit below the graph, centred.
- **Transaction History:** 10 per page. The column header reads "Transaction Type".
- **Scheme View and Folio View:** paginated.
- **Profile:** "Bank Accounts" is renamed.
- **Text:** Title Case throughout.

### Global Search — `features/globalSearch`

`<GlobalSearch onOpenInvestor onOpenTransactionCases onOpenProfileCases initialRecent loadingMs />`

How it works:
- The analyst types a detail and picks its type (Enter, or two spaces). The detail becomes a chip.
- Up to 5 chips can be added. The analyst confirms, and the results load.
- A full PAN, a full case ID or a 10-digit folio searches straight away.
- City, PIN, gender, birth year and age range can't search on their own. They need a name or an ID.
- When nothing matches, the panel lists what each single change would find: dropping a chip, or switching its type.
- `/` focuses the search box.

The format rules live in `logic/classify.ts` → `allows()`. They decide which types appear while typing and in each chip's dropdown:

| Type | Allowed when |
|---|---|
| Folio | 4–10 digits |
| Mobile | 10 digits, starting 6–9 |
| PIN code | 6 digits, not starting with 0 |
| Birth year | 4 digits, 1900 to the current year |
| Name | letters |
| City | in the city master, or the start of a city name |
| Gender | m / male / f / female |
| PAN | up to 5 letters, 5 letters + up to 4 digits, or a full PAN. The 4th character must be one of P C H F A T B L J G |

Two more rules:
- A city word, such as Mathura, is offered as both City and Name.
- CKYC is not a search criterion.

In production, `logic/search.ts` (`runSearch`, `noResultReasons`) should call the search API. The matching rules stay on the server.

### Name Screening — `features/nameScreening`

`<NameScreeningPage onOpenInvestor360 onCrumbs initialStep />`

| Step | What it is |
|---|---|
| `landing` | Single screening form and bulk upload. **Name Screening Data Sync** table (iPru Inv. column, numbers only; View Records opens the records page). **Resolution Reviews** card. |
| `hits` | No page H1. Sticky header in the Processing page layout: Back, screened name, PAN and category, screening ID with a Resolved x / y pill, Edit Criteria and Export. Criteria and the IPru-investor strip in the first card. Tiles, review status banner, filters, resolution menu, record drawer, Outcome and Submit to Reviewer. Selecting hits shows a bottom sticky bar: N Hits Selected, Clear Selection, Mark As Positive / Possible / False. |
| `syncf` | Records of one sync file, as a page (not an overlay). Sticky sub-header with the file name and Download Excel. Added / Modified / Deleted, search, result filter, 25 per page. Every UID (parent or expanded child) opens the World-Check record in the side drawer, with previous / next. Back returns to the page that opened it. |
| `job` | Bulk job JOB-2026-118: tiles, filters, expandable multiple-hit rows, Details drawer, Not-an-IPru-investor dialog. |
| `synch` | Sticky sub-header. Full sync history with filters, 10 per page. |
| `rvall` | Sticky sub-header. All review batches, with tabs, search and pagination. |
| `history` | Sticky sub-header. Screening history. |

Dialogs:
- **World-Check record drawer:** opened from a hit or from any UID on the records page.
- **Mark-as dialogs:** reason and remark.
- **Reviewer view:** Approve or Return for Rework.
- **Returned-remark drawer:** response, then resubmit as the next round.
- **Audit report:** PDF or Excel. It unlocks only after the reviewer approves.

Breadcrumbs, reported through `onCrumbs`:
- Dashboard / Name Screening / Name Screening Data Sync
- Dashboard / Name Screening / Name Screening Data Sync / <file name>
- Dashboard / Name Screening / Hits
- Dashboard / Name Screening / Resolution Reviews

State that the pages share lives in `logic/store.tsx`, a React context: the form, resolutions, remarks, outcomes, review batches, and which review dialog or drawer is open. Each page keeps its own filters, selection and pagination.

### Reports — `features/reports`

`<ReportsPage onOpenInvestor360 userLabel />`

- **Report Format:** MIS (each transaction as it stands) or History MIS (adds the rework trail).
- **Filters:** report type (multi-select), investor PAN or name, transaction date range, and the Filter dialog (sub-operation, risk rating, case status, role). Active filters show as removable chips.
- **Table:** one row per transaction. The Alerts pill opens the alert codes. Row selection limits the download to the selected rows.
- **Excel:** `logic/reports.ts` → `toCsv()`. MIS has one row per alert. History MIS has one row per alert per history step; committee votes are one row per member.
- **MIS History column:** a tag with the rework icon and "N reworks · M rounds". It opens the **MIS History drawer**:
  - Approval chain. A stage that sent the case back carries a red rework badge and an "N Rework" line. A legend explains case level and batch level.
  - Every round: submitted analyst remarks (case status, flags, conclusion, full findings), rework and approval comments, AML Committee votes, batch hand-offs and what changed.
  - **Download All History for <PAN> (PDF)** opens the history PDF.
- **History PDF** (`components/HistoryPdf.tsx`): an A4 preview.
  - Page 1 has the investor details: identity card with summary counts, risk details, personal, contact, bank accounts and KYC.
  - The pages after it hold one continuous timeline. Each transaction has a summary, then System Analysis as the first step, then every round with comments.
  - Download PDF prints only the report sheets (Save as PDF), with A4 page numbers. The sample investor comes out at 3 pages. In production the server should render the file.
  - Only one sample investor has a full profile. The others show the fields their MIS rows hold, with a note.

## Design rules

These are applied in the CSS and components. The full system is in the project doc `claude/nirikshan-design-system-v1.md`.

- **Text:** values are 14px Bold/ExtraBold #0a192f. Labels are #5c6e89. 12px is used only for table headers, tags and meta text.
- **Spacing and sizes:** at least 8px between clickable items. Buttons and segment buttons are at least 32px tall. 24px between control sets.
- **Action columns:** the header always reads "Action".
- **Title Case:** section headers, card headers, actions, flags, statuses, stages and tabs.
- **Layout:** detail lists open in a right-side drawer. Sub-pages use a sticky header under the global header (`SubHeader`, `--nk-header-h`). Overlays never stack: a list that leads to a record drawer is a page, not an overlay.
- **Tables:** column headers have no corner radius anywhere.
- **Selection commands:** a bottom sticky bar beside the side panel (`--nk-nav-w`), never a band above the table.

## Wiring to the backend

| Where | Replace |
|---|---|
| `globalSearch/data/investors.ts`, `logic/search.ts` | Search API |
| `investor360/data/investor360Data.ts` | Investor 360 API (one investor by PAN) |
| `nameScreening/data/*` | World-Check screening, sync files, bulk jobs, review batches |
| `nameScreening/logic/store.tsx` → `submitReview`, `decide`, `resubmit` | Review workflow API |
| `reports/data/reportsData.ts` | MIS / History MIS API, investor profile API |
| `reports/logic/reports.ts` → `downloadCsv`, `components/HistoryPdf.tsx` | Server-side Excel and PDF generation |
| `onInitiateScreening`, `onOpenInvestor360`, `onOpenTransactionCases` | App routes and the rule engine |

Routing in `AppShell` is in-memory state. Replace it with your router when more modules are added.
