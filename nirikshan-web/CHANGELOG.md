# Changelog

## 25 Dec 2026

### Reports (new feature)
- `features/reports`: MIS and History MIS with filters, chips, row selection and Excel (CSV) download.
- Rework icon on every rework tag: the MIS History column, the step tags and the PDF.
- Approval chain in the MIS History drawer marks the stages that sent work back (red badge and an "N Rework" line), with a legend.
- The MIS History tag reads "N reworks · M rounds" (no step count).
- Investor history PDF: page 1 investor details, then the history timeline with System Analysis as the first step. 3 pages for the sample investor.
- App shell: Reports is in the side nav. Investor 360 opened from Reports goes back to Reports.

### Name Screening
- **Sync records are a page:** View Records opens step `syncf` instead of a drawer. Every UID, including expanded child rows, opens the World-Check record in the side drawer, with previous / next. Overlays no longer stack.
  - `dialogs/SyncRecordsDrawer.tsx` is removed; `pages/SyncRecordsPage.tsx` replaces it.
  - `SyncRecordsTable` takes a new `onOpenUid` prop.
  - The store adds `syncRun` and `syncFrom`.
- **Hits page:**
  - The "Name Screening" H1 and its sub-text are removed.
  - The sticky header follows the Processing page layout.
  - Criteria and the IPru-investor strip moved into the first card.
- **Selection commands:** the band above the table is replaced by a bottom sticky bar, as on the Transaction Alert page.

### Shared
- Table wrappers have no corner radius: column headers are square everywhere.
- `--nk-nav-w` is set on the app shell (248px, or 84px collapsed) so bottom bars sit beside the side panel.
