// ---------------------------------------------------------------------------
// ContentFields.jsx
// The form pieces of Admin > Site content, all driven by data/contentSchema.js:
//   <FieldEditor field value onChange />   picks the right editor for a field type
//   ImageField   a photo: preview, "Upload photo" and a box to paste a link
//   LinesField   a list of single lines (bullet points) with add / remove
//   ListField    repeating groups of fields (slides, photos, sizes...) with
//                move up / move down / remove and "Add"
// plus two helpers used when saving:
//   checkContent(fields, data)    -> the first problem found, or ''
//   prepareContent(fields, data)  -> the data with empty bullet lines removed
// ---------------------------------------------------------------------------
import { useRef, useState } from 'react';
import { uploadContentImage } from '../../services/contentService.js';
import { errorMessage } from '../../utils/format.js';
import Input from '../ui/Input.jsx';
import Button from '../ui/Button.jsx';
import { TrashIcon } from '../ui/Icons.jsx';

const labelClass = 'mb-1.5 block text-xs font-medium uppercase tracking-widest text-ink-soft';
const boxClass = 'w-full border border-ivory-200 bg-white px-4 py-3 text-sm text-ink focus:border-maroon focus:outline-none';

const LINK_OK = /^(\/|https?:\/\/|#|mailto:|tel:)/i;
const IMAGE_OK = /^(\/|https?:\/\/)/i;

// ------------------------------------------------------------------ photo
function ImageField({ field, value, onChange }) {
  // useState: whether an upload is running and the last upload problem
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  // useRef: the hidden file input, opened by the Upload button
  const fileInput = useRef(null);

  const onPick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
      setError('Choose an image file up to 5 MB');
      return;
    }
    setBusy(true);
    setError('');
    try {
      onChange(await uploadContentImage(file));
    } catch (err) {
      setError(errorMessage(err, 'Could not upload the photo'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <span className={labelClass}>{field.label}{field.required ? ' *' : ''}</span>
      <div className="flex gap-4">
        <div className="h-28 w-20 shrink-0 overflow-hidden bg-ivory-100 ring-1 ring-ivory-200">
          {value ? (
            <img src={value} alt="" className="h-full w-full object-cover object-top" />
          ) : (
            <div className="flex h-full items-center justify-center px-2 text-center text-[11px] text-ink-muted">No photo</div>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <input ref={fileInput} type="file" accept="image/*" onChange={onPick} className="hidden" />
          <Button type="button" variant="outline" size="sm" loading={busy} onClick={() => fileInput.current?.click()}>Upload photo</Button>
          <input
            value={value || ''} onChange={(e) => onChange(e.target.value)} aria-label={`${field.label} link`}
            placeholder="or paste a photo link (https://... or /assets/...)" className={boxClass}
          />
        </div>
      </div>
      {error ? <p className="mt-1 text-xs text-sale" role="alert">{error}</p> : field.hint && <p className="mt-1 text-xs text-ink-muted">{field.hint}</p>}
    </div>
  );
}

// ------------------------------------------------------------------ bullet lines
function LinesField({ field, value, onChange }) {
  const lines = value || [];
  const set = (i, text) => onChange(lines.map((l, k) => (k === i ? text : l)));
  return (
    <div>
      <span className={labelClass}>{field.label}</span>
      <div className="space-y-2">
        {/* lines.map: one box per line with a remove button */}
        {lines.map((line, i) => (
          <div key={i} className="flex gap-2">
            <textarea
              value={line} rows={2} onChange={(e) => set(i, e.target.value)} aria-label={`${field.label} ${i + 1}`} className={boxClass}
            />
            <button
              type="button" onClick={() => onChange(lines.filter((_, k) => k !== i))} aria-label={`Remove line ${i + 1}`}
              className="self-start p-2 text-ink-muted hover:text-sale"
            >
              <TrashIcon className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
      {(!field.max || lines.length < field.max) && (
        <Button type="button" variant="ghost" size="sm" className="mt-2" onClick={() => onChange([...lines, ''])}>+ Add a line</Button>
      )}
      {field.hint && <p className="mt-1 text-xs text-ink-muted">{field.hint}</p>}
    </div>
  );
}

// ------------------------------------------------------------------ repeating groups
const blankValue = (f) => {
  if (f.default !== undefined) return f.default;
  if (f.type === 'boolean') return false;
  if (f.type === 'list' || f.type === 'lines') return [];
  return '';
};

function ListField({ field, value, onChange }) {
  const items = value || [];
  const canAdd = !field.fixed && (!field.max || items.length < field.max);
  const canRemove = !field.fixed && items.length > (field.min || 0);

  const setItem = (i, next) => onChange(items.map((it, k) => (k === i ? next : it)));
  const move = (i, step) => {
    const j = i + step;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const add = () => {
    const fresh = Object.fromEntries(field.fields.map((f) => [f.name, blankValue(f)]));
    if (field.fields.some((f) => f.name === 'id')) fresh.id = `${(field.itemLabel || 'item').toLowerCase()}-${Date.now()}`; // a unique id for new slides
    onChange([...items, fresh]);
  };

  return (
    <div>
      <span className={labelClass}>{field.label}</span>
      <div className="space-y-4">
        {/* items.map: one card per item */}
        {items.map((item, i) => (
          <div key={item.id || i} className="border border-ivory-200 bg-ivory-100/40 p-4">
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="min-w-0 truncate text-sm font-medium text-maroon">
                {field.itemLabel || 'Item'} {i + 1}{field.itemTitle && item && field.itemTitle(item) ? `: ${field.itemTitle(item)}` : ''}
              </p>
              {!field.fixed && (
                <div className="flex shrink-0 items-center gap-1 text-xs">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" className="px-2 py-1 text-ink-soft hover:text-maroon disabled:opacity-30">Up</button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move down" className="px-2 py-1 text-ink-soft hover:text-maroon disabled:opacity-30">Down</button>
                  <button
                    type="button" onClick={() => onChange(items.filter((_, k) => k !== i))} disabled={!canRemove}
                    aria-label={`Remove ${field.itemLabel || 'item'} ${i + 1}`} className="p-1.5 text-ink-muted hover:text-sale disabled:opacity-30"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
            <div className="space-y-4">
              {/* field.fields.map: the editors of this item */}
              {field.fields.filter((f) => !f.hidden).map((f) => (
                <FieldEditor key={f.name} field={f} value={item[f.name]} onChange={(v) => setItem(i, { ...item, [f.name]: v })} />
              ))}
            </div>
          </div>
        ))}
      </div>
      {canAdd && (
        <Button type="button" variant="outline" size="sm" className="mt-4" onClick={add}>+ Add {(field.itemLabel || 'item').toLowerCase()}</Button>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ one field of any type
export function FieldEditor({ field, value, onChange }) {
  if (field.hidden) return null;
  switch (field.type) {
    case 'image':
      return <ImageField field={field} value={value} onChange={onChange} />;
    case 'lines':
      return <LinesField field={field} value={value} onChange={onChange} />;
    case 'list':
      return <ListField field={field} value={value} onChange={onChange} />;
    case 'boolean':
      return (
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-maroon" />
          <span className="text-xs font-medium uppercase tracking-widest text-ink-soft">{field.label}</span>
        </label>
      );
    case 'select':
      return (
        <label className="block">
          <span className={labelClass}>{field.label}</span>
          <select value={value ?? ''} onChange={(e) => onChange(e.target.value)} className={boxClass}>
            {/* options.map: the choices */}
            {field.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </label>
      );
    case 'textarea':
      return (
        <label className="block">
          <span className={labelClass}>{field.label}</span>
          <textarea value={value ?? ''} rows={field.rows || 3} onChange={(e) => onChange(e.target.value)} className={boxClass} />
          {field.hint && <p className="mt-1 text-xs text-ink-muted">{field.hint}</p>}
        </label>
      );
    default: // text and link
      return (
        <Input
          label={`${field.label}${field.required ? ' *' : ''}`} value={value ?? ''} readOnly={field.readOnly} hint={field.hint}
          onChange={(e) => onChange(e.target.value)} className={field.readOnly ? 'opacity-60' : ''}
        />
      );
  }
}

// ------------------------------------------------------------------ checks before saving
export function checkContent(fields, data, where = '') {
  for (const f of fields) {
    const value = data?.[f.name];
    const name = `${where}${f.label || f.name}`;
    if (f.required && !f.hidden && typeof value !== 'object' && !String(value ?? '').trim()) return `${name}: this cannot be empty`;
    if (f.type === 'link' && value && !LINK_OK.test(value.trim())) return `${name}: a link must start with /, https:// or #`;
    if (f.type === 'image' && value && !IMAGE_OK.test(value.trim())) return `${name}: a photo link must start with / or https://`;
    if (f.type === 'list') {
      const items = value || [];
      if (f.min && items.length < f.min) return `${f.label}: keep at least ${f.min}`;
      for (let i = 0; i < items.length; i += 1) {
        const problem = checkContent(f.fields, items[i], `${f.itemLabel || 'Item'} ${i + 1}, `);
        if (problem) return problem;
      }
    }
  }
  return '';
}

// drop empty bullet lines; keep everything else as typed
export function prepareContent(fields, data) {
  const out = { ...data };
  fields.forEach((f) => {
    if (f.type === 'lines') out[f.name] = (data[f.name] || []).map((l) => l.trim()).filter(Boolean);
    if (f.type === 'list') out[f.name] = (data[f.name] || []).map((item) => prepareContent(f.fields, item));
  });
  return out;
}
