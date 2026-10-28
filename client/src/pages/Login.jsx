// ---------------------------------------------------------------------------
// Login.jsx
// Email + password form with client-side validation for CUSTOMERS: they go back
// to where they came from (or home). An admin who signs in here is signed
// straight back out with a link to the separate admin login (/admin/login), so
// the public shop never shows an admin session.
// ---------------------------------------------------------------------------
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { errorMessage } from '../utils/format.js';
import Container from '../components/ui/Container.jsx';
import Input from '../components/ui/Input.jsx';
import PasswordInput from '../components/ui/PasswordInput.jsx';
import Button from '../components/ui/Button.jsx';
import GoogleSignInButton, { GOOGLE_CLIENT_ID } from '../components/auth/GoogleSignInButton.jsx';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export default function Login() {
  const { shopper, login, logout, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;

  // useState: form values, per-field errors, a server error and a busy flag
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Already logged in as a customer? Do not show the form.
  if (shopper) return <Navigate to="/" replace />;

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  // Returns an object of { field: message } (empty object = valid)
  const validate = () => {
    const next = {};
    if (!EMAIL_REGEX.test(form.email.trim())) next.email = 'Enter a valid email address';
    if (!form.password) next.password = 'Password is required';
    return next;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    setServerError('');
    try {
      const loggedIn = await login({ email: form.email.trim(), password: form.password });
      if (loggedIn.role === 'admin') {
        logout(); // an admin must not stay signed in through the shop's door
        setServerError('admin');
        return;
      }
      navigate(from || '/', { replace: true });
    } catch (err) {
      setServerError(errorMessage(err, 'Login failed'));
    } finally {
      setSubmitting(false);
    }
  };

  // Google sign-in: the server checks the token, then we continue like a normal login
  const onGoogle = async (credential) => {
    setServerError('');
    try {
      await loginWithGoogle(credential);
      navigate(from || '/', { replace: true });
    } catch (err) {
      setServerError(errorMessage(err, 'Google sign-in failed'));
    }
  };

  return (
    <Container className="py-14 sm:py-20">
      <div className="mx-auto max-w-md border border-ivory-200 bg-white p-8 sm:p-10">
        <h1 className="text-center text-2xl uppercase tracking-luxe">Login</h1>
        <span className="gold-rule" />
        {location.state?.passwordReset && (
          <p className="mt-6 border border-gold/50 bg-gold-50 px-4 py-3 text-center text-sm" role="status">
            Your password has been updated. Sign in with your new password.
          </p>
        )}
        {GOOGLE_CLIENT_ID && (
          <div className="mt-8">
            <GoogleSignInButton onCredential={onGoogle} onError={setServerError} />
            <p className="my-6 text-center text-xs uppercase tracking-widest text-ink-muted">or</p>
          </div>
        )}
        <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
          <Input label="Email" type="email" name="email" autoComplete="email" value={form.email} onChange={onChange} error={errors.email} />
          <PasswordInput label="Password" name="password" autoComplete="current-password" value={form.password} onChange={onChange} error={errors.password} />
          <p className="-mt-3 text-right text-xs">
            <Link to="/forgot-password" className="text-ink-soft underline underline-offset-4 hover:text-maroon">Forgot password?</Link>
          </p>
          {serverError === 'admin' ? (
            <p className="text-sm text-sale" role="alert">
              This is an admin account. Admins sign in on the <Link to="/admin/login" className="underline">admin login page</Link>.
            </p>
          ) : (
            serverError && <p className="text-sm text-sale" role="alert">{serverError}</p>
          )}
          <Button type="submit" fullWidth loading={submitting}>Login</Button>
        </form>
        <p className="mt-6 text-center text-sm text-ink-soft">
          New to Heaven Apparel?{' '}
          <Link to="/signup" state={{ from }} className="border-b border-gold text-ink">Create an account</Link>
        </p>
      </div>
    </Container>
  );
}
