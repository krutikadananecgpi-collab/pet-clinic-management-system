import { useMemo, useState } from 'react';
import { EmptyState } from './ui';

/**
 * Generic table with client-side search and column sorting.
 * columns: [{ key, label, render?(row), sortValue?(row), sortable? }]
 */
export default function DataTable({ columns, rows, searchKeys = [], searchPlaceholder = 'Search...', toolbar, empty, pageSize = 10 }) {
  const [q, setQ] = useState('');
  const [sort, setSort] = useState({ key: null, dir: 'asc' });
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    let data = rows || [];
    if (q && searchKeys.length) {
      const t = q.toLowerCase();
      data = data.filter((r) => searchKeys.some((k) => String(typeof k === 'function' ? k(r) : r[k] ?? '').toLowerCase().includes(t)));
    }
    if (sort.key) {
      const col = columns.find((c) => c.key === sort.key);
      const val = (r) => (col?.sortValue ? col.sortValue(r) : r[sort.key]);
      data = [...data].sort((a, b) => {
        const x = val(a), y = val(b);
        if (x == null) return 1;
        if (y == null) return -1;
        const cmp = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
        return sort.dir === 'asc' ? cmp : -cmp;
      });
    }
    return data;
  }, [rows, q, sort, columns, searchKeys]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages - 1);
  const visible = filtered.slice(current * pageSize, current * pageSize + pageSize);

  const toggleSort = (c) => {
    if (c.sortable === false) return;
    setSort((s) => ({ key: c.key, dir: s.key === c.key && s.dir === 'asc' ? 'desc' : 'asc' }));
  };

  return (
    <div className="pc-card">
      {(searchKeys.length > 0 || toolbar) && (
        <div className="pc-card-header">
          {searchKeys.length > 0 ? (
            <div className="position-relative" style={{ minWidth: 240, flex: '0 1 320px' }}>
              <i className="bi bi-search position-absolute text-muted" style={{ left: 12, top: 10 }} />
              <input className="form-control ps-5" placeholder={searchPlaceholder} value={q}
                     onChange={(e) => { setQ(e.target.value); setPage(0); }} />
            </div>
          ) : <span />}
          <div className="d-flex gap-2 flex-wrap align-items-center">{toolbar}</div>
        </div>
      )}
      <div className="table-responsive">
        <table className="table pc-table">
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key} className={c.sortable === false ? '' : 'sortable'} onClick={() => toggleSort(c)}>
                  {c.label}
                  {sort.key === c.key && <i className={`bi bi-caret-${sort.dir === 'asc' ? 'up' : 'down'}-fill ms-1`} />}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((r, i) => (
              <tr key={r.id ?? i}>
                {columns.map((c) => <td key={c.key}>{c.render ? c.render(r) : r[c.key] ?? '—'}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (empty || <EmptyState title="No records found" />)}
      </div>
      {pages > 1 && (
        <div className="d-flex justify-content-between align-items-center px-3 py-2 border-top small text-muted">
          <span>{filtered.length} records</span>
          <div className="btn-group">
            <button className="btn btn-sm btn-light" disabled={current === 0} onClick={() => setPage(current - 1)}>Prev</button>
            <button className="btn btn-sm btn-light" disabled>{current + 1} / {pages}</button>
            <button className="btn btn-sm btn-light" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>Next</button>
          </div>
        </div>
      )}
    </div>
  );
}
