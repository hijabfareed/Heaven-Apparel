// ---------------------------------------------------------------------------
// AdminAdmins.jsx  (route: /admin/admins, SUPER admins only)
// The admin creation system: a form that creates a brand-new admin account and
// a list of everyone who has admin access, with a button to remove someone's
// access (the account stays as a normal customer). You cannot remove yourself
// or a super admin. A "Reset password" button lets the super admin set a
// temporary password for an admin who is locked out. The server enforces all
// of this; the page just reflects it.
// ---------------------------------------------------------------------------
import { useState } from 'react';
import { fetchAdmins, createAdminAccount, removeAdminAccess, resetAdminPassword } from '../../services/adminAccountService.js';
import { useAuth } from '../../context/AuthContext.jsx';
import useFetch from '../../hooks/useFetch.js';
import { formatDate, errorMessage } from '../../utils/format.js';
import { passwordProblem, generatePassword } from '../../utils/password.js';
import Input from '../../components/ui/Input.jsx';
import PasswordInput from '../../components/ui/PasswordInput.jsx';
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
  // Reset-password dialog: which admin, the temporary password, its error, busy flag,
  // and `resetDone` (the password that was just set, shown once so it can be copied)
  const [toReset, setToReset] = useState(null);
  const [tempPassword, setTempPassword] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetting, setResetting] = useState(false);
  const [resetDone, setResetDone] = useState('');
  const [copied, setCopied] = useState(false);

  const { data: admins, loading, error } = useFetch(fetchAdmins, [refresh]);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Enter the full name';
    if (!EMAIL_REGEX.test(form.email.trim())) next.email = 'Enter a valid email address';
    const problem = passwordProblem(form.password);
    if (problem) next.password = problem;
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

  const openReset = (admin) => {
    setToReset(admin);
    setTempPassword('');
    setResetError('');
    setResetDone('');
    setCopied(false);
  };

  const closeReset = () => {
    if (!resetting) setToReset(null);
  };

  const confirmReset = async (e) => {
    e.preventDefault();
    const problem = passwordProblem(tempPassword);
    if (problem) {
      setResetError(problem);
      return;
    }
    setResetting(true);
    setResetError('');
    try {
      await resetAdminPassword(toReset._id, tempPassword);
      setResetDone(tempPassword);
      setMessage({ type: 'ok', text: `Password reset for ${toReset.name}. They are signed out everywhere and must use the new password.` });
    } catch (err) {
      setResetError(errorMessage(err, 'Could not reset the password'));
    } finally {
      setResetting(false);
    }
  };

  // Copies the temporary password; clipboard access can be blocked, so a failure is not fatal
  const copyPassword = async () => {
    try {
      await navigator.clipboard.writeText(resetDone);
      setCopied(true);
    } catch {
      setCopied(false);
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
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="border-b border-ivory-200 bg-ivory-100 text-[11px] uppercase tracking-widest text-ink-muted">
              <tr>
                <th className="px-4 py-3">Admin</th>
                <th className="px-3 py-3">Role</th>
                <th className="px-3 py-3">Added</th>
                <th className="px-4 py-3 text-right">Actions</th>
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
                        {isMe ? (
                          <span className="text-xs text-ink-muted">-</span>
                        ) : (
                          <div className="flex justify-end gap-4">
                            <button
                              onClick={() => openReset(a)}
                              className="text-xs uppercase tracking-widest text-ink-muted hover:text-maroon"
                            >
                              Reset password
                            </button>
                            {!a.isSuperAdmin && (
                              <button
                                onClick={() => setToRemove(a)}
                                className="text-xs uppercase tracking-widest text-ink-muted hover:text-sale"
                              >
                                Remove
                              </button>
                            )}
                          </div>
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
            <PasswordInput
              label="Temporary password" name="password" value={form.password} onChange={onChange}
              error={errors.password} autoComplete="new-password" hint="At least 8 characters with a letter and a number"
            />
            <PasswordInput label="Confirm password" name="confirm" value={form.confirm} onChange={onChange} error={errors.confirm} autoComplete="new-password" />
            <Button type="submit" fullWidth loading={creating}>Create admin</Button>
          </form>
          <p className="mt-4 text-xs text-ink-muted">
            The new admin signs in at <strong className="font-medium text-ink">/admin/login</strong>. They are never a super admin.
          </p>
        </Card>
      </div>

      {/* ---- Reset password dialog: choose a temporary password, then copy it once ---- */}
      {toReset && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center px-4">
          <button aria-label="Close" onClick={closeReset} className="absolute inset-0 bg-black/50" />
          <div role="dialog" aria-modal="true" className="relative w-full max-w-sm bg-ivory p-7 shadow-soft">
            <h2 className="text-center text-xl">Reset password</h2>
            <p className="mt-3 text-center text-sm text-ink-soft">
              {toReset.name} ({toReset.email})
            </p>

            {resetDone ? (
              <div className="mt-5">
                <p className="text-xs uppercase tracking-widest text-ink-soft">Temporary password</p>
                <p className="mt-1 break-all border border-gold/50 bg-gold-50 px-4 py-3 text-center font-mono text-base tracking-wider">{resetDone}</p>
                <p className="mt-3 text-xs text-ink-muted">
                  This is shown only once. Share it privately and ask {toReset.name} to change it under Account after signing in.
                </p>
                <div className="mt-5 flex justify-center gap-3">
                  <Button variant="outline" size="sm" onClick={copyPassword}>{copied ? 'Copied' : 'Copy'}</Button>
                  <Button size="sm" onClick={() => setToReset(null)}>Done</Button>
                </div>
              </div>
            ) : (
              <form onSubmit={confirmReset} noValidate className="mt-5 space-y-4">
                <PasswordInput
                  label="Temporary password" name="tempPassword" autoComplete="new-password"
                  value={tempPassword} onChange={(e) => setTempPassword(e.target.value)}
                  error={resetError} hint="At least 8 characters with a letter and a number"
                />
                <button
                  type="button"
                  onClick={() => setTempPassword(generatePassword())}
                  className="text-xs uppercase tracking-widest text-maroon underline hover:text-gold"
                >
                  Generate a strong password
                </button>
                <p className="text-xs text-ink-muted">
                  Their current password stops working and they are signed out on every device.
                </p>
                <div className="flex justify-center gap-3">
                  <Button type="button" variant="outline" size="sm" onClick={closeReset} disabled={resetting}>Cancel</Button>
                  <Button type="submit" size="sm" loading={resetting}>Reset password</Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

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
