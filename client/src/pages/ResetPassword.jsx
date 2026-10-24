// ---------------------------------------------------------------------------
// ResetPassword.jsx  (route: /reset-password/:token)
// The page a customer's emailed link opens. They choose a new password; the
// server checks the one-time token (valid 30 minutes) and saves it. On success
// they are sent to the login page with a confirmation.
// ---------------------------------------------------------------------------
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { resetPasswordRequest } from '../services/authService.js';
import { errorMessage } from '../utils/format.js';
import { passwordProblem } from '../utils/password.js';
import Container from '../components/ui/Container.jsx';
import PasswordInput from '../components/ui/PasswordInput.jsx';
import Button from '../components/ui/Button.jsx';

export default function ResetPassword() {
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
      navigate('/login', { replace: true, state: { passwordReset: true } });
    } catch (err) {
      setServerError(errorMessage(err, 'Could not reset the password'));
      setSaving(false);
    }
  };

  return (
    <Container className="py-14 sm:py-20">
      <div className="mx-auto max-w-md border border-ivory-200 bg-white p-8 sm:p-10">
        <h1 className="text-center text-2xl uppercase tracking-luxe">Choose a new password</h1>
        <span className="gold-rule" />
        <p className="mt-8 text-center text-sm text-ink-soft">Use at least 8 characters with a letter and a number.</p>

        <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
          <PasswordInput label="New password" name="password" autoComplete="new-password" value={form.password} onChange={onChange} error={errors.password} />
          <PasswordInput label="Confirm new password" name="confirm" autoComplete="new-password" value={form.confirm} onChange={onChange} error={errors.confirm} />
          {serverError && <p className="text-sm text-sale" role="alert">{serverError}</p>}
          <Button type="submit" fullWidth loading={saving}>Update password</Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-soft">
          <Link to="/forgot-password" className="border-b border-gold text-ink">Request a new link</Link>
        </p>
      </div>
    </Container>
  );
}
