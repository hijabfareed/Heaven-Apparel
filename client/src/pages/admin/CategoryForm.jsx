// ---------------------------------------------------------------------------
// CategoryForm.jsx  (routes: /admin/categories/new and /admin/categories/:id/edit)
// Create or edit a category: name, description, display order in the menu, an
// optional parent (makes it a sub-category) and an image (upload a file, or
// paste a link). The URL slug is created from the
// name when the category is made and never changes afterwards, so links keep
// working even if you rename it.
// ---------------------------------------------------------------------------
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createCategory, updateCategory } from '../../services/adminCategoryService.js';
import { fetchCategoriesWithCounts } from '../../services/adminCategoryService.js';
import { useCategories } from '../../context/CategoriesContext.jsx';
import useFetch from '../../hooks/useFetch.js';
import { errorMessage } from '../../utils/format.js';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import { Spinner } from '../../components/ui/Skeleton.jsx';

export default function CategoryForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { reload: reloadMenu } = useCategories();

  // Load all categories (with counts): to pick the one being edited and to offer parents
  const all = useFetch(() => fetchCategoriesWithCounts(), [id]);
  const existing = isEdit ? (all.data || []).find((c) => c._id === id) : null;
  // A parent must be a top-level category that is not built-in; a category that already has
  // sub-categories cannot itself become a sub-category.
  const hasChildren = Boolean(existing && (all.data || []).some((c) => c.parent?._id === existing._id));
  const parentOptions = (all.data || []).filter((c) => !c.parent && c.filter === 'none' && c._id !== id);

  // useState: the form values, the image (saved link / new file / preview), errors, saving
  const [form, setForm] = useState({ name: '', description: '', order: '0', parent: '' });
  const [imageUrl, setImageUrl] = useState(''); // saved image or pasted link
  const [file, setFile] = useState(null); // newly chosen file: { file, preview }
  const [linkText, setLinkText] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);
  // useRef: the hidden file input, opened by a button
  const fileInput = useRef(null);

  // useEffect: when the category to edit is known, fill the form
  useEffect(() => {
    if (!existing) return;
    setForm({
      name: existing.name,
      description: existing.description || '',
      order: String(existing.order ?? 0),
      parent: existing.parent?._id || '',
    });
    setImageUrl(existing.image || '');
  }, [existing?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  // useEffect: release the temporary preview URL when it changes / the page closes
  useEffect(() => () => file && URL.revokeObjectURL(file.preview), [file]);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const preview = file?.preview || imageUrl;

  const onPickFile = (e) => {
    const picked = e.target.files?.[0];
    e.target.value = '';
    if (!picked) return;
    if (!picked.type.startsWith('image/') || picked.size > 5 * 1024 * 1024) {
      setErrors((er) => ({ ...er, image: 'Choose an image file up to 5 MB' }));
      return;
    }
    setErrors((er) => ({ ...er, image: undefined }));
    setFile({ file: picked, preview: URL.createObjectURL(picked) });
  };

  const useLink = () => {
    const url = linkText.trim();
    if (!/^(https?:\/\/|\/assets\/)/i.test(url)) {
      setErrors((er) => ({ ...er, image: 'Enter an image link starting with https:// (or /assets/)' }));
      return;
    }
    setFile(null);
    setImageUrl(url);
    setLinkText('');
    setErrors((er) => ({ ...er, image: undefined }));
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Enter the category name (2 to 40 characters)';
    if (form.name.trim().length > 40) next.name = 'Keep the name under 40 characters';
    if (form.description.length > 200) next.description = 'Keep the description under 200 characters';
    const order = Number(form.order);
    if (form.order === '' || !Number.isInteger(order) || order < 0 || order > 99) next.order = 'Use a whole number from 0 to 99';
    if (!file && !imageUrl) next.image = 'Add an image (upload one or paste a link)';
    return next;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    setServerError('');
    if (Object.keys(found).length) return;

    const data = new FormData();
    data.append('name', form.name.trim());
    data.append('description', form.description.trim());
    data.append('order', form.order);
    data.append('parent', form.parent); // empty = top-level category
    if (file) data.append('image', file.file);
    else data.append('imageUrl', imageUrl);

    setSaving(true);
    try {
      const saved = isEdit ? await updateCategory(id, data) : await createCategory(data);
      reloadMenu(); // the shop menu picks the change up straight away
      navigate('/admin/categories', { state: { notice: `"${saved.name}" was ${isEdit ? 'updated' : 'created'}.` } });
    } catch (err) {
      setServerError(errorMessage(err, 'Could not save the category'));
      setSaving(false);
    }
  };

  if (isEdit && all.loading) return <div className="flex min-h-[40vh] items-center justify-center"><Spinner className="h-8 w-8" /></div>;
  if (isEdit && !existing) {
    return (
      <div>
        <p className="text-sale">Category not found</p>
        <div className="mt-4"><Button to="/admin/categories" variant="outline">Back to categories</Button></div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="max-w-3xl">
      <Link to="/admin/categories" className="text-xs uppercase tracking-widest text-ink-muted hover:text-gold">&larr; Categories</Link>
      <h1 className="mt-2 text-2xl uppercase tracking-luxe sm:text-3xl">{isEdit ? `Edit ${existing.name}` : 'Add category'}</h1>

      {serverError && <p className="mt-5 border border-sale/40 bg-red-50 px-4 py-3 text-sm text-sale" role="alert">{serverError}</p>}

      <div className="mt-6 grid gap-6 md:grid-cols-[1fr_260px]">
        <Card className="space-y-5">
          <Input label="Category name" name="name" value={form.name} onChange={onChange} error={errors.name} placeholder="e.g. Bridal Accessories" />
          <div>
            <label>
              <span className="mb-1.5 block text-xs font-medium uppercase tracking-widest text-ink-soft">Description (optional)</span>
              <textarea
                name="description" rows={3} value={form.description} onChange={onChange}
                placeholder="A short line shown under the category title"
                className={`w-full border bg-white px-4 py-3 text-sm focus:border-maroon focus:outline-none ${errors.description ? 'border-sale' : 'border-ivory-200'}`}
              />
            </label>
            {errors.description && <p className="mt-1 text-xs text-sale" role="alert">{errors.description}</p>}
            <p className="mt-1 text-right text-xs text-ink-muted">{form.description.length} / 200</p>
          </div>
          <Input
            label="Position in the menu" name="order" type="number" min="0" max="99" inputMode="numeric"
            value={form.order} onChange={onChange} error={errors.order} hint="Smaller numbers appear first"
          />
          <div>
            <label>
              <span className="mb-1.5 block text-xs font-medium uppercase tracking-widest text-ink-soft">Sub-category of (optional)</span>
              <select
                name="parent" value={form.parent} onChange={onChange} disabled={hasChildren}
                className="w-full border border-ivory-200 bg-white px-4 py-3 text-sm focus:border-maroon focus:outline-none disabled:bg-ivory-100"
              >
                <option value="">None: a main category</option>
                {/* parentOptions.map: the main categories that can have sub-categories */}
                {parentOptions.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </label>
            <p className="mt-1 text-xs text-ink-muted">
              {hasChildren
                ? 'This category has sub-categories, so it stays a main category.'
                : 'A sub-category is left out of the home-page tiles. It shows on the page of its parent category and in the menu.'}
            </p>
          </div>
          {isEdit && (
            <p className="border-t border-ivory-200 pt-4 text-xs text-ink-muted">
              Web address: <strong className="font-medium text-ink">/category/{existing.slug}</strong> (stays the same even if you rename the category)
            </p>
          )}
        </Card>

        <Card className="space-y-4 self-start">
          <h2 className="text-sm uppercase tracking-luxe">Image</h2>
          <div className="aspect-[3/4] w-full overflow-hidden bg-ivory-100">
            {preview ? (
              <img src={preview} alt="Category preview" className="h-full w-full object-cover object-top" />
            ) : (
              <div className="flex h-full items-center justify-center px-4 text-center text-xs text-ink-muted">No image yet</div>
            )}
          </div>
          <input ref={fileInput} type="file" accept="image/*" onChange={onPickFile} className="hidden" />
          <Button type="button" variant="outline" fullWidth onClick={() => fileInput.current?.click()}>Upload image</Button>
          <div className="flex gap-2">
            <input
              value={linkText} onChange={(e) => setLinkText(e.target.value)} placeholder="or paste an image link"
              aria-label="Image link"
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); useLink(); } }}
              className="w-full border border-ivory-200 bg-white px-3 py-2.5 text-sm focus:border-maroon focus:outline-none"
            />
            <Button type="button" variant="outline" size="sm" onClick={useLink}>Use</Button>
          </div>
          <p className="text-xs text-ink-muted">Shown as the category tile on the home page (main categories only). Uploads are saved in the project while developing; a live site needs Cloudinary keys.</p>
          {errors.image && <p className="text-xs text-sale" role="alert">{errors.image}</p>}
        </Card>
      </div>

      <div className="mt-6 flex gap-3">
        <Button type="submit" loading={saving}>{isEdit ? 'Save changes' : 'Create category'}</Button>
        <Button to="/admin/categories" variant="outline">Cancel</Button>
      </div>
    </form>
  );
}
