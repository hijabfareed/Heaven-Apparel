// ---------------------------------------------------------------------------
// Login.jsx
// Email + password form with client-side validation. Customers and admins
// use this same page: admins are sent to /admin, customers back to where
// they came from (or home).
// ---------------------------------------------------------------------------
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { errorMessage } from '../utils/format.js';
import Container from '../components/ui/Container.jsx';
import Input from '../components/ui/Input.jsx';
import Button from '../components/ui/Button.jsx';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;

  // useState: form values, per-field errors, a server error and a busy flag
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Already logged in? Do not show the form.
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />;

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
      navigate(loggedIn.role === 'admin' ? '/admin' : from || '/', { replace: true });
    } catch (err) {
      setServerError(errorMessage(err, 'Login failed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container className="py-14 sm:py-20">
      <div className="mx-auto max-w-md border border-ivory-200 bg-white p-8 sm:p-10">
        <h1 className="text-center text-2xl uppercase tracking-luxe">Login</h1>
        <span className="gold-rule" />
        <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
          <Input label="Email" type="email" name="email" autoComplete="email" value={form.email} onChange={onChange} error={errors.email} />
          <Input label="Password" type="password" name="password" autoComplete="current-password" value={form.password} onChange={onChange} error={errors.password} />
          {serverError && <p className="text-sm text-sale" role="alert">{serverError}</p>}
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
