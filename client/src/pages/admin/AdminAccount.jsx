// ---------------------------------------------------------------------------
// AdminAccount.jsx  (route: /admin/account)
// "My account" for any admin: who you are, and a Change password form. The
// server needs your CURRENT password and then signs out your other sessions;
// this browser stays signed in with a fresh token.
// ---------------------------------------------------------------------------
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { errorMessage } from '../../utils/format.js';
import { passwordProblem } from '../../utils/password.js';
import PasswordInput from '../../components/ui/PasswordInput.jsx';
import Button from '../../components/ui/Button.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Card from '../../components/ui/Card.jsx';

const EMPTY = { current: '', next: '', confirm: '' };

export default function AdminAccount() {
  const { user, isSuperAdmin, changePassword } = useAuth();

  // useState: the three password fields, field errors, the outcome message and busy flag
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!form.current) found.current = 'Enter your current password';
    const problem = passwordProblem(form.next);
    if (problem) found.next = problem;
    else if (form.next === form.current) found.next = 'Choose a password different from the current one';
    if (form.confirm !== form.next) found.confirm = 'Passwords do not match';
    setErrors(found);
    setMessage({ type: '', text: '' });
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      await changePassword(form.current, form.next);
      setForm(EMPTY);
      setMessage({ type: 'ok', text: 'Your password was changed. You were signed out on all other devices.' });
    } catch (err) {
      setMessage({ type: 'error', text: errorMessage(err, 'Could not change the password') });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl uppercase tracking-luxe sm:text-3xl">My account</h1>

      <div className="mt-6 grid max-w-4xl gap-6 md:grid-cols-[300px_1fr]">
        <Card className="self-start text-sm">
          <h2 className="text-sm uppercase tracking-luxe">Details</h2>
          <p className="mt-4 text-lg font-medium">{user?.name}</p>
          <p className="break-all text-ink-soft">{user?.email}</p>
          <div className="mt-3">
            {isSuperAdmin ? <Badge tone="maroon">Super admin</Badge> : <Badge tone="gold">Admin</Badge>}
          </div>
        </Card>

        <Card>
          <h2 className="text-sm uppercase tracking-luxe">Change password</h2>
          <p className="mt-2 text-sm text-ink-soft">
            Choose a password you do not use anywhere else. After the change, any other device that is signed in is signed out.
          </p>

          {message.text && (
            <p
              className={`mt-5 border px-4 py-3 text-sm ${message.type === 'error' ? 'border-sale/40 bg-red-50 text-sale' : 'border-gold/50 bg-gold-50'}`}
              role={message.type === 'error' ? 'alert' : 'status'}
            >
              {message.text}
            </p>
          )}

          <form onSubmit={onSubmit} noValidate className="mt-5 space-y-4">
            <PasswordInput label="Current password" name="current" autoComplete="current-password" value={form.current} onChange={onChange} error={errors.current} />
            <PasswordInput
              label="New password" name="next" autoComplete="new-password" value={form.next} onChange={onChange}
              error={errors.next} hint="At least 8 characters with a letter and a number"
            />
            <PasswordInput label="Confirm new password" name="confirm" autoComplete="new-password" value={form.confirm} onChange={onChange} error={errors.confirm} />
            <Button type="submit" loading={saving}>Update password</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
