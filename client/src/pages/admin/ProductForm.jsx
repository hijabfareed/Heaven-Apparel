// ---------------------------------------------------------------------------
// ProductForm.jsx  (routes: /admin/products/new and /admin/products/:id/edit)
// One form for creating AND editing a product:
//   - basic info (name, fabric, description)
//   - pricing + stock (old price turns the item into a sale item)
//   - category and seasonal collection assignment
//   - sizes and colours (toggle chips)
//   - tags (featured / new arrival / best seller)
//   - images: upload files (sent to Cloudinary by the server), add an image
//     link, remove images, the first image is the main one
// On save it sends multipart FormData to the API and returns to the list.
// ---------------------------------------------------------------------------
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createProduct, updateProduct } from '../../services/adminProductService.js';
import { fetchCategories, fetchProduct } from '../../services/productService.js';
import useFetch from '../../hooks/useFetch.js';
import { ALL_SIZES, COLOR_HEX } from '../../data/constants.js';
import { useCollections } from '../../context/ContentContext.jsx';
import { errorMessage } from '../../utils/format.js';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import { Spinner } from '../../components/ui/Skeleton.jsx';
import { CloseIcon } from '../../components/ui/Icons.jsx';

const MAX_IMAGES = 6;

// Empty form used for "Add product"
const EMPTY = {
  name: '', fabric: '', description: '', category: '', collectionSlug: '',
  price: '', oldPrice: '', stock: '10',
  sizes: [], colors: [], isFeatured: false, isNewArrival: false, isBestSeller: false,
};

const fieldClass = (error) =>
  `w-full border bg-white px-4 py-3 text-sm focus:border-maroon focus:outline-none ${error ? 'border-sale' : 'border-ivory-200'}`;

const Label = ({ children }) => (
  <span className="mb-1.5 block text-xs font-medium uppercase tracking-widest text-ink-soft">{children}</span>
);

export default function ProductForm() {
  const { list: collections } = useCollections(); // collection names come from Admin > Site content
  const { id } = useParams(); // undefined on /new
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const categories = useFetch(fetchCategories, []);
  // When editing, load the existing product by id
  const existing = useFetch(() => (isEdit ? fetchProduct(id) : Promise.resolve(null)), [id]);

  // useState: the form values, the image lists, errors and the saving flag
  const [form, setForm] = useState(EMPTY);
  const [kept, setKept] = useState([]); // image URLs already saved / added by link
  const [files, setFiles] = useState([]); // newly chosen files: { file, preview }
  const [linkText, setLinkText] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);
  // useRef: the hidden <input type="file"> so a button can open the file picker
  const fileInput = useRef(null);

  // useEffect: when the product to edit arrives, copy it into the form
  useEffect(() => {
    const p = existing.data;
    if (!p) return;
    setForm({
      name: p.name, fabric: p.fabric, description: p.description,
      category: p.category?._id || '', collectionSlug: p.collectionSlug || '',
      price: String(p.price), oldPrice: p.oldPrice ? String(p.oldPrice) : '', stock: String(p.stock),
      sizes: p.sizes || [], colors: p.colors || [],
      isFeatured: p.isFeatured, isNewArrival: p.isNewArrival, isBestSeller: p.isBestSeller,
    });
    setKept(p.images || []);
  }, [existing.data]);

  // useRef + useEffect: always know the latest chosen files, and free their temporary
  // preview URLs when the page closes
  const filesRef = useRef([]);
  filesRef.current = files;
  useEffect(() => () => filesRef.current.forEach((f) => URL.revokeObjectURL(f.preview)), []);

  const totalImages = kept.length + files.length;

  // useMemo: category choices for the <select>
  const categoryOptions = useMemo(() => categories.data || [], [categories.data]);

  const setField = (name, value) => setForm((f) => ({ ...f, [name]: value }));
  const onChange = (e) => setField(e.target.name, e.target.type === 'checkbox' ? e.target.checked : e.target.value);
  // add the value if missing, remove it if present
  const toggleIn = (key, value) =>
    setForm((f) => ({ ...f, [key]: f[key].includes(value) ? f[key].filter((v) => v !== value) : [...f[key], value] }));

  // ---------------- images ----------------
  const onPickFiles = (e) => {
    const picked = Array.from(e.target.files || []);
    e.target.value = ''; // allow choosing the same file again later
    const room = MAX_IMAGES - totalImages;
    const accepted = picked
      .filter((f) => f.type.startsWith('image/') && f.size <= 5 * 1024 * 1024)
      .slice(0, Math.max(room, 0))
      .map((file) => ({ file, preview: URL.createObjectURL(file) }));
    if (accepted.length < picked.length) {
      setErrors((er) => ({ ...er, images: `Only images up to 5 MB, ${MAX_IMAGES} in total.` }));
    } else {
      setErrors((er) => ({ ...er, images: undefined }));
    }
    setFiles((prev) => [...prev, ...accepted]);
  };

  const addLink = () => {
    const url = linkText.trim();
    if (!/^(https?:\/\/|\/assets\/)/i.test(url)) {
      setErrors((er) => ({ ...er, images: 'Enter an image link starting with https:// (or /assets/)' }));
      return;
    }
    if (totalImages >= MAX_IMAGES) return;
    setKept((k) => [...k, url]);
    setLinkText('');
    setErrors((er) => ({ ...er, images: undefined }));
  };

  const removeKept = (url) => setKept((k) => k.filter((u) => u !== url));
  const removeFile = (preview) => {
    URL.revokeObjectURL(preview);
    setFiles((fs) => fs.filter((f) => f.preview !== preview));
  };
  // move a saved image to the front so it becomes the main photo
  const makeMain = (url) => setKept((k) => [url, ...k.filter((u) => u !== url)]);

  // ---------------- validation + save ----------------
  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Enter the product name';
    if (!form.fabric.trim()) next.fabric = 'Enter the fabric (for example Cotton Lawn)';
    if (form.description.trim().length < 10) next.description = 'Write at least 10 characters';
    if (!form.category) next.category = 'Choose a category';
    const price = Number(form.price);
    if (form.price === '' || Number.isNaN(price) || price < 0) next.price = 'Enter a valid price';
    if (form.oldPrice !== '') {
      const old = Number(form.oldPrice);
      if (Number.isNaN(old) || old <= price) next.oldPrice = 'Old price must be higher than the price';
    }
    const stock = Number(form.stock);
    if (form.stock === '' || !Number.isInteger(stock) || stock < 0) next.stock = 'Stock must be 0 or more';
    if (totalImages < 1) next.images = 'Add at least one image';
    return next;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    setServerError('');
    if (Object.keys(found).length) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Build multipart form data: text fields, comma lists, tags, saved image links, new files
    const data = new FormData();
    ['name', 'fabric', 'description', 'category', 'collectionSlug', 'price', 'oldPrice', 'stock'].forEach((k) =>
      data.append(k, String(form[k]).trim())
    );
    data.append('sizes', form.sizes.join(','));
    data.append('colors', form.colors.join(','));
    ['isFeatured', 'isNewArrival', 'isBestSeller'].forEach((k) => data.append(k, String(form[k])));
    data.append('existingImages', kept.join(','));
    files.forEach((f) => data.append('images', f.file));

    setSaving(true);
    try {
      const saved = isEdit ? await updateProduct(id, data) : await createProduct(data);
      navigate('/admin/products', { state: { notice: `"${saved.name}" was ${isEdit ? 'updated' : 'created'}.` } });
    } catch (err) {
      setServerError(errorMessage(err, 'Could not save the product'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setSaving(false);
    }
  };

  // ---------------- render ----------------
  if (isEdit && existing.loading) {
    return <div className="flex min-h-[40vh] items-center justify-center"><Spinner className="h-8 w-8" /></div>;
  }
  if (isEdit && (existing.error || !existing.data)) {
    return (
      <div>
        <p className="text-sale">{existing.error || 'Product not found'}</p>
        <div className="mt-4"><Button to="/admin/products" variant="outline">Back to products</Button></div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/admin/products" className="text-xs uppercase tracking-widest text-ink-muted hover:text-gold">&larr; Products</Link>
          <h1 className="mt-2 text-2xl uppercase tracking-luxe sm:text-3xl">{isEdit ? `Edit ${existing.data.name}` : 'Add product'}</h1>
        </div>
        <div className="flex gap-3">
          <Button to="/admin/products" variant="outline">Cancel</Button>
          <Button type="submit" loading={saving}>{isEdit ? 'Save changes' : 'Create product'}</Button>
        </div>
      </div>

      {serverError && <p className="mt-5 border border-sale/40 bg-red-50 px-4 py-3 text-sm text-sale" role="alert">{serverError}</p>}
      {Object.keys(errors).length > 0 && (
        <p className="mt-5 border border-sale/40 bg-red-50 px-4 py-3 text-sm text-sale" role="alert">
          Please fix the highlighted fields.
        </p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        {/* ============ Left column ============ */}
        <div className="space-y-6">
          <Card className="space-y-5">
            <h2 className="text-sm uppercase tracking-luxe">Basic information</h2>
            <Input label="Product name" name="name" value={form.name} onChange={onChange} error={errors.name} placeholder="e.g. Sage Chiffon" />
            <Input label="Fabric" name="fabric" value={form.fabric} onChange={onChange} error={errors.fabric} placeholder="e.g. Pure Raw Silk, Cotton Lawn, Wool Blend" />
            <div>
              <label>
                <Label>Description</Label>
                <textarea
                  name="description" rows={5} value={form.description} onChange={onChange}
                  className={fieldClass(errors.description)} placeholder="Describe the fabric, the work and what is included"
                />
              </label>
              {errors.description && <p className="mt-1 text-xs text-sale" role="alert">{errors.description}</p>}
            </div>
          </Card>

          <Card className="space-y-5">
            <h2 className="text-sm uppercase tracking-luxe">Pricing and stock</h2>
            <div className="grid gap-5 sm:grid-cols-3">
              <Input label="Price (Rs.)" name="price" type="number" min="0" inputMode="numeric" value={form.price} onChange={onChange} error={errors.price} />
              <Input
                label="Old price (Rs.)" name="oldPrice" type="number" min="0" inputMode="numeric"
                value={form.oldPrice} onChange={onChange} error={errors.oldPrice} hint="Fill to mark as Sale"
              />
              <Input label="Stock" name="stock" type="number" min="0" inputMode="numeric" value={form.stock} onChange={onChange} error={errors.stock} />
            </div>
            {Number(form.price) > 90000 && (
              <p className="text-xs text-ink-soft">Above Rs. 90,000 this piece is sold by WhatsApp inquiry (no Add to Cart button).</p>
            )}
          </Card>

          <Card className="space-y-6">
            <h2 className="text-sm uppercase tracking-luxe">Sizes and colours</h2>
            <div>
              <Label>Sizes (leave empty for unstitched fabric)</Label>
              <div className="flex flex-wrap gap-2">
                {/* ALL_SIZES.map: one toggle chip per size option */}
                {ALL_SIZES.map((s) => {
                  const on = form.sizes.includes(s);
                  return (
                    <button
                      type="button" key={s} onClick={() => toggleIn('sizes', s)} aria-pressed={on}
                      className={`min-w-12 border px-4 py-2 text-sm transition-colors ${on ? 'border-maroon bg-maroon text-ivory' : 'border-ivory-200 bg-white hover:border-maroon'}`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <Label>Colours</Label>
              <div className="flex flex-wrap gap-2.5">
                {Object.entries(COLOR_HEX).map(([name, hex]) => {
                  const on = form.colors.includes(name);
                  return (
                    <button
                      type="button" key={name} title={name} aria-label={name} aria-pressed={on} onClick={() => toggleIn('colors', name)}
                      className={`h-9 w-9 rounded-full border-2 transition ${on ? 'border-gold ring-2 ring-gold/40' : 'border-ivory-200'}`}
                      style={{ backgroundColor: hex }}
                    />
                  );
                })}
              </div>
              {form.colors.length > 0 && <p className="mt-2 text-xs text-ink-soft">Selected: {form.colors.join(', ')}</p>}
            </div>
          </Card>
        </div>

        {/* ============ Right column ============ */}
        <div className="space-y-6">
          <Card className="space-y-5">
            <h2 className="text-sm uppercase tracking-luxe">Category and collection</h2>
            <div>
              <label>
                <Label>Category</Label>
                <select name="category" value={form.category} onChange={onChange} className={fieldClass(errors.category)}>
                  <option value="">Choose a category</option>
                  {categoryOptions.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </label>
              {errors.category && <p className="mt-1 text-xs text-sale" role="alert">{errors.category}</p>}
            </div>
            <label className="block">
              <Label>Seasonal collection (optional)</Label>
              <select name="collectionSlug" value={form.collectionSlug} onChange={onChange} className={fieldClass(false)}>
                <option value="">None</option>
                {collections.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select>
            </label>
            <div className="space-y-2 border-t border-ivory-200 pt-4 text-sm">
              {[
                ['isFeatured', 'Featured (shown in "Spotted")'],
                ['isNewArrival', 'New arrival (shown in New Arrivals)'],
                ['isBestSeller', 'Best seller (shown in Best Sellers)'],
              ].map(([name, label]) => (
                <label key={name} className="flex items-center gap-3">
                  <input type="checkbox" name={name} checked={form[name]} onChange={onChange} className="h-4 w-4 accent-maroon" />
                  {label}
                </label>
              ))}
            </div>
          </Card>

          <Card className="space-y-4">
            <div className="flex items-baseline justify-between">
              <h2 className="text-sm uppercase tracking-luxe">Images</h2>
              <span className="text-xs text-ink-muted">{totalImages} / {MAX_IMAGES}</span>
            </div>

            {totalImages > 0 && (
              <ul className="grid grid-cols-3 gap-2">
                {/* kept.map: saved images (the first one is the main photo) */}
                {kept.map((url, i) => (
                  <li key={url + i} className="group relative">
                    <img src={url} alt="" className="aspect-[3/4] w-full object-cover object-top" />
                    {i === 0 && <span className="absolute left-1 top-1 bg-maroon px-1.5 py-0.5 text-[9px] uppercase tracking-widest text-ivory">Main</span>}
                    <button type="button" onClick={() => removeKept(url)} aria-label="Remove image"
                      className="absolute right-1 top-1 rounded-full bg-ivory/95 p-1 text-ink hover:text-sale">
                      <CloseIcon className="h-3.5 w-3.5" />
                    </button>
                    {i > 0 && (
                      <button type="button" onClick={() => makeMain(url)}
                        className="absolute inset-x-1 bottom-1 bg-ivory/95 py-1 text-[9px] uppercase tracking-widest opacity-0 transition group-hover:opacity-100">
                        Make main
                      </button>
                    )}
                  </li>
                ))}
                {/* files.map: images chosen now, uploaded when you save */}
                {files.map((f) => (
                  <li key={f.preview} className="relative">
                    <img src={f.preview} alt="" className="aspect-[3/4] w-full object-cover object-top" />
                    <span className="absolute left-1 top-1 bg-gold px-1.5 py-0.5 text-[9px] uppercase tracking-widest text-white">
                      {kept.length === 0 && files[0] === f ? 'Main' : 'New'}
                    </span>
                    <button type="button" onClick={() => removeFile(f.preview)} aria-label="Remove image"
                      className="absolute right-1 top-1 rounded-full bg-ivory/95 p-1 text-ink hover:text-sale">
                      <CloseIcon className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <input ref={fileInput} type="file" accept="image/*" multiple onChange={onPickFiles} className="hidden" />
            <Button type="button" variant="outline" fullWidth onClick={() => fileInput.current?.click()} disabled={totalImages >= MAX_IMAGES}>
              Upload images
            </Button>
            <p className="text-xs text-ink-muted">JPG, PNG or WebP up to 5 MB. Uploads are saved in the project while developing and go to Cloudinary on a live site.</p>

            <div className="flex gap-2">
              <input
                value={linkText} onChange={(e) => setLinkText(e.target.value)} placeholder="or paste an image link"
                aria-label="Image link" className={`${fieldClass(false)} !py-2.5`}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addLink(); } }}
              />
              <Button type="button" variant="outline" size="sm" onClick={addLink}>Add</Button>
            </div>
            {errors.images && <p className="text-xs text-sale" role="alert">{errors.images}</p>}
          </Card>
        </div>
      </div>
    </form>
  );
}
