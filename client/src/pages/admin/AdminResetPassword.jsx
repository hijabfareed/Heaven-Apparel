// ---------------------------------------------------------------------------
// AdminResetPassword.jsx  (route: /admin/reset-password/:token)
// The page the emailed link opens. The admin chooses a new password; the
// server checks the one-time token (valid 30 minutes) and saves it. On success
// we send them to the sign-in page with a confirmation.
// ---------------------------------------------------------------------------
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { resetPasswordRequest } from '../../services/authService.js';
import { errorMessage } from '../../utils/format.js';
import { passwordProblem } from '../../utils/password.js';
import PasswordInput from '../../components/ui/PasswordInput.jsx';
import Button from '../../components/ui/Button.jsx';
import AdminAuthShell from '../../components/admin/AdminAuthShell.jsx';

export default function AdminResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({ password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    const problem = passwordProblem(form.password);
    if (problem) found.password = problem;
    if (form.confirm !== form.password) found.confirm = 'Passwords do not match';
    setErrors(found);
    setServerError('');
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      await resetPasswordRequest({ token, password: form.password });
      navigate('/admin/login', { replace: true, state: { passwordReset: true } });
    } catch (err) {
      setServerError(errorMessage(err, 'Could not reset the password'));
      setSaving(false);
    }
  };

  return (
    <AdminAuthShell
      title="Choose a new password"
      intro="Use at least 8 characters with a letter and a number."
      links={[{ to: '/admin/forgot-password', label: 'Request a new link' }, { to: '/admin/login', label: 'Back to sign in' }]}
    >
      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
        <PasswordInput label="New password" name="password" autoComplete="new-password" value={form.password} onChange={onChange} error={errors.password} />
        <PasswordInput label="Confirm new password" name="confirm" autoComplete="new-password" value={form.confirm} onChange={onChange} error={errors.confirm} />
        {serverError && <p className="text-sm text-sale" role="alert">{serverError}</p>}
        <Button type="submit" fullWidth loading={saving}>Update password</Button>
      </form>
    </AdminAuthShell>
  );
}
