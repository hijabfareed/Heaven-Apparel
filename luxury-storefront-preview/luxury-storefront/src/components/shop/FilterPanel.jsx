// components/shop/FilterPanel.jsx
// PURPOSE: the filter controls on the Shop page: category, fabric, size and
// price range. The same component is shown in the desktop sidebar AND inside
// the mobile Offcanvas, so it holds no state of its own.
//
// DATA FLOW: Shop.jsx owns the "filters" object and passes it down with an
// onToggle(group, value) callback. Ticking a box calls onToggle -> Shop updates
// state -> Shop re-filters the products -> this panel re-renders with new ticks.
import { categories, priceRanges } from '../../data/collections'

export default function FilterPanel({ filters, onToggle, options, counts, showCategories }) {
  return (
    <div className="space-y-8">
      {showCategories && (
        <FilterGroup title="Category">
          {categories.map((c) => (
            <Checkbox
              key={c.slug}
              label={c.name}
              count={counts.category[c.slug] || 0}
              checked={filters.category.includes(c.slug)}
              onChange={() => onToggle('category', c.slug)}
            />
          ))}
        </FilterGroup>
      )}

      <FilterGroup title="Fabric">
        {options.fabrics.map((fabric) => (
          <Checkbox
            key={fabric}
            label={fabric}
            count={counts.fabric[fabric] || 0}
            checked={filters.fabric.includes(fabric)}
            onChange={() => onToggle('fabric', fabric)}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Size">
        <div className="flex flex-wrap gap-2">
          {options.sizes.map((size) => {
            const active = filters.size.includes(size)
            return (
              <button
                key={size}
                type="button"
                onClick={() => onToggle('size', size)}
                aria-pressed={active}
                className={`border px-3 py-1.5 text-xs transition ${active ? 'border-charcoal bg-charcoal text-ivory' : 'border-[#ddd4c4] hover:border-charcoal'}`}
              >
                {size}
              </button>
            )
          })}
        </div>
      </FilterGroup>

      <FilterGroup title="Price">
        {priceRanges.map((range) => (
          <Checkbox
            key={range.id}
            label={range.label}
            checked={filters.price.includes(range.id)}
            onChange={() => onToggle('price', range.id)}
          />
        ))}
      </FilterGroup>
    </div>
  )
}

function FilterGroup({ title, children }) {
  return (
    <fieldset>
      <legend className="mb-4 text-[11px] font-medium uppercase tracking-[0.22em]">{title}</legend>
      <div className="space-y-2.5">{children}</div>
    </fieldset>
  )
}

function Checkbox({ label, count, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm text-charcoal-muted hover:text-charcoal">
      <input type="checkbox" checked={checked} onChange={onChange} className="h-4 w-4 accent-charcoal" />
      <span className="flex-1">{label}</span>
      {/* count is undefined for price ranges, so nothing is shown there */}
      {count !== undefined && <span className="text-xs text-charcoal-muted/60">{count}</span>}
    </label>
  )
}
