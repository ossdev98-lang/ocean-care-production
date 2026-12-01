import { Plus, Trash2 } from 'lucide-react';

export default function ArrayFieldEditor({ name, label, values = [], onChange, kind = 'list' }) {
  const isSpecifications = kind === 'specifications';

  const addItem = () => {
    onChange(isSpecifications ? [...values, { label: '', value: '' }] : [...values, '']);
  };

  const updateItem = (index, field, value) => {
    onChange(values.map((item, itemIndex) => {
      if (itemIndex !== index) return item;
      return isSpecifications ? { ...item, [field]: value } : value;
    }));
  };

  const removeItem = (index) => {
    onChange(values.filter((_, itemIndex) => itemIndex !== index));
  };

  return (
    <div className="mb-5 min-w-0">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label className="text-sm font-semibold text-foreground">{label}</label>
        <button
          type="button"
          onClick={addItem}
          className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-50"
        >
          <Plus size={14} strokeWidth={2} />
          Add {isSpecifications ? 'specification' : 'item'}
        </button>
      </div>
      {values.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-200 px-3 py-3 text-xs text-muted-foreground">
          No {isSpecifications ? 'specifications' : 'items'} added yet.
        </div>
      ) : (
        <div className="space-y-2">
          {values.map((item, index) => (
            <div
              key={`${name}-${index}`}
              className={`grid gap-2 ${isSpecifications ? 'grid-cols-[minmax(0,1fr)_minmax(0,1fr)_36px]' : 'grid-cols-[minmax(0,1fr)_36px]'}`}
            >
              {isSpecifications ? (
                <>
                  <input
                    type="text"
                    aria-label={`Specification ${index + 1} name`}
                    placeholder="Name (e.g. Material)"
                    value={item.label || ''}
                    onChange={(event) => updateItem(index, 'label', event.target.value)}
                    className="min-w-0 rounded-lg border border-white/60 bg-white px-3 py-2.5 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  />
                  <input
                    type="text"
                    aria-label={`Specification ${index + 1} value`}
                    placeholder="Value (e.g. Plastic)"
                    value={item.value || ''}
                    onChange={(event) => updateItem(index, 'value', event.target.value)}
                    className="min-w-0 rounded-lg border border-white/60 bg-white px-3 py-2.5 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  />
                </>
              ) : (
                <input
                  type="text"
                  aria-label={`${label} ${index + 1}`}
                  placeholder={`${label} ${index + 1}`}
                  value={item || ''}
                  onChange={(event) => updateItem(index, null, event.target.value)}
                  className="min-w-0 rounded-lg border border-white/60 bg-white px-3 py-2.5 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                />
              )}
              <button
                type="button"
                onClick={() => removeItem(index)}
                aria-label={`Remove ${isSpecifications ? 'specification' : `${label.toLowerCase()} item`} ${index + 1}`}
                className="grid h-10 w-9 place-items-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 size={15} strokeWidth={2} />
              </button>
            </div>
          ))}
        </div>
      )}
      <p className="mt-1.5 text-xs text-muted-foreground">
        {isSpecifications ? 'Enter a name and value for each specification.' : 'Add one item per row.'}
      </p>
    </div>
  );
}
