// ---------------------------------------------------------------------------
// AdminContentEdit.jsx  (route: /admin/content/:key)
// The editor of ONE section of the website. The form is built from
// data/contentSchema.js (text boxes, photo uploads, bullet lines, repeating
// groups). Save sends the whole section to the server and the site shows it
// at once; "Reset to original" deletes the saved changes.
// ---------------------------------------------------------------------------
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { contentSchema } from '../../data/contentSchema.js';
import { contentDefaults } from '../../data/contentDefaults.js';
import { saveContent, resetContent } from '../../services/contentService.js';
import { fetchCategoriesWithCounts } from '../../services/adminCategoryService.js';
import { useContent, useContentState } from '../../context/ContentContext.jsx';
import { errorMessage } from '../../utils/format.js';
import { FieldEditor, checkContent, prepareContent } from '../../components/admin/ContentFields.jsx';
import Button from '../../components/ui/Button.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Card from '../../components/ui/Card.jsx';
import { Spinner } from '../../components/ui/Skeleton.jsx';

// a deep copy, so editing never touches the values the website is showing
const clone = (value) => JSON.parse(JSON.stringify(value));

// The menu photos form lists EVERY category the shop has, so it is filled from the live category list.
// A category that already has a photo keeps it; a new one gets its own card photo as the starting point.
// Categories that were deleted drop out of the list.
const withLiveCategories = (menu, categories) => {
  const saved = Object.fromEntries((menu.thumbnails || []).map((t) => [t.slug, t.image]));
  return {
    ...menu,
    thumbnails: categories.map((c) => ({ slug: c.slug, image: saved[c.slug] || c.image })),
    // a shortcut whose category has been deleted is dropped; the others stay as saved
    quickLinks: (menu.quickLinks || []).filter((q) => categories.some((c) => c.slug === q.under)),
  };
};

function Editor({ sectionKey, schema, liveCategories }) {
  const { overrides, reload } = useContentState();
  const current = useContent(sectionKey); // defaults + saved changes
  // the menu section starts from the live categories; every other section uses its own saved values
  const starting = sectionKey === 'menu' && liveCategories ? withLiveCategories(current, liveCategories) : current;
  const changed = Boolean(overrides[sectionKey]);

  // useState: the form values, the last message, busy flag and the reset confirmation
  const [data, setData] = useState(() => clone(starting));
  const [message, setMessage] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const dirty = JSON.stringify(data) !== JSON.stringify(starting);

  const onSave = async (e) => {
    e.preventDefault();
    const problem = checkContent(schema.fields, data);
    if (problem) {
      setMessage({ type: 'error', text: problem });
      return;
    }
    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      const prepared = prepareContent(schema.fields, data);
      await saveContent(sectionKey, prepared);
      await reload();
      setData(clone(prepared));
      setMessage({ type: 'ok', text: 'Saved. The website now shows this.' });
    } catch (err) {
      setMessage({ type: 'error', text: errorMessage(err, 'Could not save') });
    } finally {
      setSaving(false);
    }
  };

  const onReset = async () => {
    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      await resetContent(sectionKey);
      await reload();
      setConfirmReset(false);
      // the form goes back to the original values shipped with the website
      setData(clone(contentDefaults[sectionKey]));
      setMessage({ type: 'ok', text: 'This section is back to its original content.' });
    } catch (err) {
      setMessage({ type: 'error', text: errorMessage(err, 'Could not reset') });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSave} noValidate className="max-w-3xl">
      <Link to="/admin/content" className="text-xs uppercase tracking-widest text-ink-muted hover:text-gold">&larr; Site content</Link>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl uppercase tracking-luxe sm:text-3xl">{schema.title}</h1>
        {changed ? <Badge tone="gold">Changed</Badge> : <Badge>Original</Badge>}
        {dirty && <Badge tone="warning">Unsaved changes</Badge>}
      </div>
      <p className="mt-2 text-sm text-ink-soft">{schema.help}</p>
      <p className="mt-2 text-sm">
        <Link to={schema.path} target="_blank" className="underline hover:text-gold">Open the page to see it</Link>
      </p>

      {message.text && (
        <p
          className={`mt-5 border px-4 py-3 text-sm ${message.type === 'error' ? 'border-sale/40 bg-red-50 text-sale' : 'border-gold/50 bg-gold-50'}`}
          role={message.type === 'error' ? 'alert' : 'status'}
        >
          {message.text}
        </p>
      )}

      <Card className="mt-6 space-y-6">
        {/* schema.fields.map: the editor of each field */}
        {schema.fields.map((f) => (
          <FieldEditor key={f.name} field={f} value={data[f.name]} onChange={(v) => setData((d) => ({ ...d, [f.name]: v }))} />
        ))}
      </Card>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button type="submit" loading={saving} disabled={!dirty}>Save changes</Button>
        <Button to="/admin/content" variant="outline">Back</Button>
        {changed && !confirmReset && (
          <button type="button" onClick={() => setConfirmReset(true)} className="ml-auto text-xs uppercase tracking-widest text-ink-muted underline hover:text-sale">
            Reset to original
          </button>
        )}
      </div>

      {confirmReset && (
        <div className="mt-4 border border-sale/40 bg-red-50 px-4 py-3 text-sm" role="alertdialog">
          <p>Remove every change made to this section and go back to the original words and photos?</p>
          <div className="mt-3 flex gap-3">
            <button type="button" onClick={onReset} disabled={saving} className="bg-sale px-5 py-2 text-xs font-medium uppercase tracking-widest text-white hover:opacity-90 disabled:opacity-50">
              Yes, reset
            </button>
            <Button type="button" variant="outline" size="sm" onClick={() => setConfirmReset(false)}>Cancel</Button>
          </div>
        </div>
      )}
    </form>
  );
}

export default function AdminContentEdit() {
  const { key } = useParams();
  const { loaded } = useContentState();
  const schema = contentSchema[key];
  // useState: the live category list, needed by the menu section (null until it arrives)
  const [liveCategories, setLiveCategories] = useState(null);
  // useEffect: load the categories only when the menu section is opened
  useEffect(() => {
    if (key !== 'menu') return;
    fetchCategoriesWithCounts().then(setLiveCategories).catch(() => setLiveCategories([]));
  }, [key]);
  if (!schema) {
    return (
      <div>
        <p className="text-sale">This section does not exist.</p>
        <div className="mt-4"><Button to="/admin/content" variant="outline">Back to site content</Button></div>
      </div>
    );
  }
  // Wait until the saved changes have arrived from the server: the form starts from what the site
  // shows now, so opening it earlier would fill it with the original values and a save would overwrite
  // the changes that were already made.
  if (!loaded || (key === 'menu' && liveCategories === null)) {
    return <div className="flex min-h-[40vh] items-center justify-center"><Spinner className="h-8 w-8" /></div>;
  }
  // key={key}: opening another section starts with a fresh form
  return <Editor key={key} sectionKey={key} schema={schema} liveCategories={liveCategories} />;
}
