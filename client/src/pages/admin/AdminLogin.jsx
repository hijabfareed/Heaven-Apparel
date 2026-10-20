// ---------------------------------------------------------------------------
// AdminLogin.jsx  (route: /admin/login)
// A separate sign-in page for the admin panel (no storefront header/footer).
// It uses the same auth API as customers, but only accounts with role "admin"
// are let through; a customer account is signed straight back out with a
// clear message.
// ---------------------------------------------------------------------------
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { errorMessage } from '../../utils/format.js';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export default function AdminLogin() {
  const { user, loading, isAdmin, login, logout } = useAuth();
  const navigate = useNavigate();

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
    <div className="flex min-h-screen items-center justify-center bg-jaali px-4 py-10">
      <div className="w-full max-w-md bg-ivory p-8 shadow-soft sm:p-10">
        <div className="text-center">
          <p className="font-logo text-2xl font-medium uppercase tracking-[0.18em] text-maroon">Heaven Apparel</p>
          <p className="text-[10px] uppercase tracking-[0.45em] text-gold">Admin panel</p>
        </div>
        <h1 className="mt-6 text-center text-xl uppercase tracking-luxe">Admin login</h1>
        <span className="gold-rule" />

        {user && !isAdmin && (
          <p className="mt-5 bg-gold-50 px-3 py-2 text-xs text-ink-soft">
            You are signed in as a customer ({user.email}). Sign in with an admin account to continue.
          </p>
        )}

        <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
          <Input label="Admin email" type="email" name="email" autoComplete="username" value={form.email} onChange={onChange} error={errors.email} />
          <Input label="Password" type="password" name="password" autoComplete="current-password" value={form.password} onChange={onChange} error={errors.password} />
          {serverError && <p className="text-sm text-sale" role="alert">{serverError}</p>}
          <Button type="submit" fullWidth loading={submitting}>Sign in</Button>
        </form>

        <p className="mt-6 text-center text-xs text-ink-muted">
          <Link to="/" className="underline hover:text-gold">Back to the store</Link>
        </p>
      </div>
    </div>
  );
}
