export function DataTable({ columns, data, loading = false, emptyMessage = 'No records found', rowActions, pageSize = 10, className = '' }) {
  if (loading) {
    return (
      <div className={`rounded-xl border border-white/60 bg-white shadow-sm overflow-hidden ${className}`}>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key} className="h-10 px-4 text-left font-medium text-muted-foreground uppercase tracking-wider text-xs border-b border-white/30">
                  <div className="h-8 w-1/3 rounded bg-muted animate-pulse" />
                </th>
              ))}
              {rowActions && <th className="h-10 px-4 text-right border-b border-white/30" />}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/30">
            {Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} className="h-16 hover:bg-white/30 transition-colors">
                {columns.map((_, colIdx) => (
                  <td key={colIdx} className="px-4 py-3">
                    <div className="h-4 rounded bg-muted animate-pulse" style={{ width: colIdx === 0 ? '10%' : colIdx === 1 ? '30%' : '20%' }} />
                  </td>
                ))}
                {rowActions && <td className="px-4 py-3 text-right"><div className="h-4 w-12 rounded bg-muted animate-pulse" /></td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className={`rounded-xl border border-white/60 bg-white shadow-sm overflow-hidden flex flex-col items-center justify-center py-20 ${className}`}>
        <div className="flex flex-col items-center text-center">
          <p className="text-sm font-semibold text-foreground">{emptyMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`rounded-xl border border-white/60 bg-white shadow-sm overflow-hidden ${className}`}>
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-white/30">
            {columns.map((col) => (
              <th key={col.key} className="h-10 px-4 text-left font-medium text-muted-foreground uppercase tracking-wider text-xs border-b border-white/30 bg-white/30">
                {col.label}
              </th>
            ))}
            {rowActions && <th className="h-10 px-4 text-right border-b border-white/30 text-xs font-medium text-muted-foreground uppercase tracking-wider">Actions</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/30">
          {data.map((row, rowIdx) => (
            <tr key={row.id || rowIdx} className="hover:bg-white/50 transition-colors group">
              {columns.map((col) => {
                const render = col.render || ((r) => String(r[col.key] ?? ''));
                return (
                  <td key={col.key} className="px-4 py-3 text-sm text-foreground">
                    {render(row, rowIdx)}
                  </td>
                );
              })}
              {rowActions && (
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    {rowActions.map((action) => (
                      <button key={action.key} type="button" onClick={(e) => { e.stopPropagation(); action.onClick(row); }} className="p-2 rounded-lg text-muted-foreground hover:bg-white/50 hover:text-blue-600 transition-colors" title={action.label} aria-label={action.label}>
                        {action.icon ? <action.icon size={16} strokeWidth={2} /> : action.label}
                      </button>
                    ))}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder = 'Search...', className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      <input
        type="search"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="block w-full pl-10 pr-4 py-2.5 rounded-lg border border-white/60 bg-white px-3 py-2.5 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50"
      />
    </div>
  );
}

export function Pagination({ page, totalPages, onChange, className = '' }) {
  if (totalPages <= 1) return null;

  const pages = [];
  const delta = 2;
  const left = Math.max(1, page - delta);
  const right = Math.min(totalPages, page + delta);
  for (let i = left; i <= right; i++) pages.push(i);

  return (
    <div className={`flex items-center justify-between gap-2 ${className}`}>
      <button type="button" onClick={() => onChange(page - 1)} disabled={page <= 1} className="flex items-center gap-2 rounded-md border border-white/60 bg-white px-3 py-2 text-sm font-medium text-foreground hover:bg-white/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        Previous
      </button>
      <div className="flex items-center gap-1">
        {page > 1 && <span className="text-xs text-muted-foreground">Page {page}</span>}
        {pages.map((p) => (
          <button key={p} type="button" onClick={() => onChange(p)} className={`flex h-8 w-8 items-center justify-center rounded-md text-sm font-medium transition-colors ${p === page ? 'bg-blue-600 text-white' : 'bg-white text-foreground hover:bg-white/50 border border-white/60'}`}>
            {p}
          </button>
        ))}
        {page < totalPages && <span className="text-xs text-muted-foreground ml-2">of {totalPages}</span>}
      </div>
      <button type="button" onClick={() => onChange(page + 1)} disabled={page >= totalPages} className="flex items-center gap-2 rounded-md border border-white/60 bg-white px-3 py-2 text-sm font-medium text-foreground hover:bg-white/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
        Next
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
      </button>
    </div>
  );
}
