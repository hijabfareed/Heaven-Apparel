// ---------------------------------------------------------------------------
// AdminLogin.jsx  (route: /admin/login)
// A separate sign-in page for the admin panel (no storefront header/footer).
// It uses the same auth API as customers, but only accounts with role "admin"
// are let through; a customer account is signed straight back out with a
// clear message. "Forgot password?" leads to the emailed reset link flow.
// ---------------------------------------------------------------------------
import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { errorMessage } from '../../utils/format.js';
import Input from '../../components/ui/Input.jsx';
import PasswordInput from '../../components/ui/PasswordInput.jsx';
import Button from '../../components/ui/Button.jsx';
import AdminAuthShell from '../../components/admin/AdminAuthShell.jsx';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export default function AdminLogin() {
  const { user, loading, isAdmin, login, logout } = useAuth();
  const navigate = useNavigate();
  // After a password reset we arrive here with a success flag in the router state
  const resetDone = useLocation().state?.passwordReset;

  // useState: form values, field errors, server message and busy flag
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Already an admin? Go straight to the dashboard.
  if (!loading && isAdmin) return <Navigate to="/admin" replace />;

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!EMAIL_REGEX.test(form.email.trim())) found.email = 'Enter a valid email address';
    if (!form.password) found.password = 'Password is required';
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    setServerError('');
    try {
      const loggedIn = await login({ email: form.email.trim(), password: form.password });
      if (loggedIn.role !== 'admin') {
        logout(); // a customer must not stay signed in through the admin door
        setServerError('This account does not have admin access.');
        return;
      }
      navigate('/admin', { replace: true });
    } catch (err) {
      setServerError(errorMessage(err, 'Login failed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminAuthShell
      title="Admin login"
      links={[{ to: '/admin/forgot-password', label: 'Forgot password?' }, { to: '/', label: 'Back to the store' }]}
    >
      {resetDone && (
        <p className="mt-5 bg-gold-50 px-3 py-2 text-xs text-ink-soft" role="status">
          Your password was updated. Sign in with the new password.
        </p>
      )}
      {user && !isAdmin && (
        <p className="mt-5 bg-gold-50 px-3 py-2 text-xs text-ink-soft">
          You are signed in as a customer ({user.email}). Sign in with an admin account to continue.
        </p>
      )}

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
        <Input label="Admin email" type="email" name="email" autoComplete="username" value={form.email} onChange={onChange} error={errors.email} />
        <PasswordInput label="Password" name="password" autoComplete="current-password" value={form.password} onChange={onChange} error={errors.password} />
        {serverError && <p className="text-sm text-sale" role="alert">{serverError}</p>}
        <Button type="submit" fullWidth loading={submitting}>Sign in</Button>
      </form>
    </AdminAuthShell>
  );
}
