// ---------------------------------------------------------------------------
// AdminAdmins.jsx  (route: /admin/admins, SUPER admins only)
// The admin creation system: a form that creates a brand-new admin account and
// a list of everyone who has admin access, with a button to remove someone's
// access (the account stays as a normal customer). You cannot remove yourself
// or a super admin. The server enforces all of this; the page just reflects it.
// ---------------------------------------------------------------------------
import { useState } from 'react';
import { fetchAdmins, createAdminAccount, removeAdminAccess } from '../../services/adminAccountService.js';
import { useAuth } from '../../context/AuthContext.jsx';
import useFetch from '../../hooks/useFetch.js';
import { formatDate, errorMessage } from '../../utils/format.js';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Card from '../../components/ui/Card.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
const EMPTY = { name: '', email: '', password: '', confirm: '' };

export default function AdminAdmins() {
  const { user } = useAuth();

  // useState: refresh counter, the "new admin" form, field errors, messages, row being removed
  const [refresh, setRefresh] = useState(0);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [toRemove, setToRemove] = useState(null);
  const [removing, setRemoving] = useState(false);

  const { data: admins, loading, error } = useFetch(fetchAdmins, [refresh]);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Enter the full name';
    if (!EMAIL_REGEX.test(form.email.trim())) next.email = 'Enter a valid email address';
    if (form.password.length < 8) next.password = 'Use at least 8 characters';
    else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) next.password = 'Include a letter and a number';
    if (form.confirm !== form.password) next.confirm = 'Passwords do not match';
    return next;
  };

  const onCreate = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    setMessage({ type: '', text: '' });
    if (Object.keys(found).length) return;

    setCreating(true);
    try {
      const admin = await createAdminAccount({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      setMessage({ type: 'ok', text: `${admin.name} can now sign in at /admin/login with ${admin.email}. Share the password with them privately.` });
      setForm(EMPTY);
      setRefresh((n) => n + 1);
    } catch (err) {
      setMessage({ type: 'error', text: errorMessage(err, 'Could not create the admin') });
    } finally {
      setCreating(false);
    }
  };

  const confirmRemove = async () => {
    setRemoving(true);
    try {
      await removeAdminAccess(toRemove._id);
      setMessage({ type: 'ok', text: `${toRemove.name} no longer has admin access.` });
      setToRemove(null);
      setRefresh((n) => n + 1);
    } catch (err) {
      setMessage({ type: 'error', text: errorMessage(err, 'Could not remove admin access') });
      setToRemove(null);
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl uppercase tracking-luxe sm:text-3xl">Admins</h1>
      <p className="mt-1 text-sm text-ink-soft">
        Admins can manage products, orders and categories. Only a super admin (you) can add or remove admins.
      </p>

      {message.text && (
        <p
          className={`mt-5 border px-4 py-3 text-sm ${message.type === 'error' ? 'border-sale/40 bg-red-50 text-sale' : 'border-gold/50 bg-gold-50'}`}
          role={message.type === 'error' ? 'alert' : 'status'}
        >
          {message.text}
        </p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        {/* ---- Admin list ---- */}
        <Card className="overflow-x-auto !p-0">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="border-b border-ivory-200 bg-ivory-100 text-[11px] uppercase tracking-widest text-ink-muted">
              <tr>
                <th className="px-4 py-3">Admin</th>
                <th className="px-3 py-3">Role</th>
                <th className="px-3 py-3">Added</th>
                <th className="px-4 py-3 text-right">Access</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={4} className="px-4 py-3"><Skeleton className="h-14 w-full" /></td></tr>
              )}
              {error && <tr><td colSpan={4} className="px-4 py-6 text-sale">{error}</td></tr>}
              {/* admins.map: one row per admin account */}
              {!loading &&
                (admins || []).map((a) => {
                  const isMe = a._id === (user?._id || user?.id);
                  return (
                    <tr key={a._id} className="border-b border-ivory-200 last:border-0">
                      <td className="px-4 py-3">
                        <p className="font-medium">{a.name}{isMe && <span className="ml-2 text-xs text-ink-muted">(you)</span>}</p>
                        <p className="text-xs text-ink-muted">{a.email}</p>
                      </td>
                      <td className="px-3 py-3">
                        {a.isSuperAdmin ? <Badge tone="maroon">Super admin</Badge> : <Badge tone="gold">Admin</Badge>}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3">{formatDate(a.createdAt)}</td>
                      <td className="px-4 py-3 text-right">
                        {a.isSuperAdmin || isMe ? (
                          <span className="text-xs text-ink-muted">-</span>
                        ) : (
                          <button
                            onClick={() => setToRemove(a)}
                            className="text-xs uppercase tracking-widest text-ink-muted hover:text-sale"
                          >
                            Remove
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </Card>

        {/* ---- New admin form ---- */}
        <Card className="self-start">
          <h2 className="text-sm uppercase tracking-luxe">Add a new admin</h2>
          <form onSubmit={onCreate} noValidate className="mt-5 space-y-4">
            <Input label="Full name" name="name" value={form.name} onChange={onChange} error={errors.name} autoComplete="off" />
            <Input label="Email" type="email" name="email" value={form.email} onChange={onChange} error={errors.email} autoComplete="off" />
            <Input
              label="Temporary password" type="password" name="password" value={form.password} onChange={onChange}
              error={errors.password} autoComplete="new-password" hint="At least 8 characters with a letter and a number"
            />
            <Input label="Confirm password" type="password" name="confirm" value={form.confirm} onChange={onChange} error={errors.confirm} autoComplete="new-password" />
            <Button type="submit" fullWidth loading={creating}>Create admin</Button>
          </form>
          <p className="mt-4 text-xs text-ink-muted">
            The new admin signs in at <strong className="font-medium text-ink">/admin/login</strong>. They are never a super admin.
          </p>
        </Card>
      </div>

      {/* ---- Remove confirmation ---- */}
      {toRemove && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center px-4">
          <button aria-label="Cancel" onClick={() => !removing && setToRemove(null)} className="absolute inset-0 bg-black/50" />
          <div role="alertdialog" aria-modal="true" className="relative w-full max-w-sm bg-ivory p-7 text-center shadow-soft">
            <h2 className="text-xl">Remove admin access?</h2>
            <p className="mt-3 text-sm text-ink-soft">
              {toRemove.name} ({toRemove.email}) will no longer be able to open the admin panel. Their account stays as a normal customer.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Button variant="outline" size="sm" onClick={() => setToRemove(null)} disabled={removing}>Cancel</Button>
              <button
                onClick={confirmRemove}
                disabled={removing}
                className="bg-sale px-6 py-2 text-xs font-medium uppercase tracking-widest text-white transition hover:opacity-90 disabled:opacity-50"
              >
                {removing ? 'Removing...' : 'Remove access'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
