// Pagination used by every list: "Showing 11–20 of 60 …" on the left, ‹ 1 2 3 › on the right.
// Buttons are 32px with 8px gaps (design rule). The page window shows up to five numbers.
export interface PageSlice<T> {
  rows: T[];
  page: number;
  pageCount: number;
  from: number;
  to: number;
  total: number;
}

/** Cuts one page out of a list. Clamps the page, so a list that shrinks under a filter never shows an empty page. */
export function paginate<T>(items: T[], page: number, pageSize = 10): PageSlice<T> {
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const p = Math.min(Math.max(1, page), pageCount);
  const start = (p - 1) * pageSize;
  return { rows: items.slice(start, start + pageSize), page: p, pageCount, from: total ? start + 1 : 0, to: Math.min(total, start + pageSize), total };
}

export function Pagination<T>({
  slice, onPage, unit, ariaLabel = 'Pages', summarySuffix,
}: {
  slice: PageSlice<T>;
  onPage: (page: number) => void;
  /** Plural noun for the summary, e.g. "transactions". */
  unit: string;
  ariaLabel?: string;
  /** Extra text after the unit, e.g. "since inception". */
  summarySuffix?: string;
}) {
  const { page, pageCount, from, to, total } = slice;
  if (!total) return null;
  const pages: number[] = [];
  for (let x = Math.max(1, page - 2); x <= Math.min(pageCount, page + 2); x++) pages.push(x);
  return (
    <div className="pager">
      <span className="pager-sum">Showing {from}–{to} of {total} {unit}{summarySuffix ? ' ' + summarySuffix : ''}</span>
      {pageCount > 1 ? (
        <nav aria-label={ariaLabel} className="pager-nav">
          <button type="button" className="pg-b" aria-label="Previous page" disabled={page <= 1} onClick={() => onPage(page - 1)}>‹</button>
          {pages.map((x) => (
            <button key={x} type="button" className={'pg-b' + (x === page ? ' on' : '')} aria-current={x === page ? 'page' : undefined} onClick={() => onPage(x)}>{x}</button>
          ))}
          <button type="button" className="pg-b" aria-label="Next page" disabled={page >= pageCount} onClick={() => onPage(page + 1)}>›</button>
        </nav>
      ) : null}
    </div>
  );
}
