// ---------------------------------------------------------------------------
// Signup.jsx
// Account creation form. Validation mirrors the server rules (name length,
// valid email, password 8+ chars with a letter and a number, passwords match)
// so users get instant feedback; the server re-validates everything.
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

export default function Signup() {
  const { shopper: user, signup, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from;

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Enter your full name';
    if (!EMAIL_REGEX.test(form.email.trim())) next.email = 'Enter a valid email address';
    if (form.password.length < 8) next.password = 'Use at least 8 characters';
    else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
      next.password = 'Include at least one letter and one number';
    }
    if (form.confirm !== form.password) next.confirm = 'Passwords do not match';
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
      await signup({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      navigate(from || '/', { replace: true });
    } catch (err) {
      setServerError(errorMessage(err, 'Could not create the account'));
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
      <div className="mx-auto max-w-md border border-ivory-200 border-t-4 border-t-maroon bg-white p-8 shadow-soft sm:p-10">
        <p className="text-center font-script text-3xl leading-none text-gold">Welcome</p>
        <h1 className="mt-2 text-center text-2xl uppercase tracking-luxe text-maroon">Create account</h1>
        <span className="gold-rule" />
        {GOOGLE_CLIENT_ID && (
          <div className="mt-8">
            <GoogleSignInButton onCredential={onGoogle} onError={setServerError} />
            <div className="my-6 flex items-center gap-4" aria-hidden="true">
              <span className="h-px flex-1 bg-ivory-200" />
              <span className="text-[11px] uppercase tracking-[0.25em] text-ink-muted">or</span>
              <span className="h-px flex-1 bg-ivory-200" />
            </div>
          </div>
        )}
        <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
          <Input label="Full name" name="name" autoComplete="name" value={form.name} onChange={onChange} error={errors.name} />
          <Input label="Email" type="email" name="email" autoComplete="email" value={form.email} onChange={onChange} error={errors.email} />
          <PasswordInput label="Password" name="password" autoComplete="new-password" value={form.password} onChange={onChange} error={errors.password} hint="At least 8 characters with a letter and a number" />
          <PasswordInput label="Confirm password" name="confirm" autoComplete="new-password" value={form.confirm} onChange={onChange} error={errors.confirm} />
          {serverError && <p className="text-sm text-sale" role="alert">{serverError}</p>}
          <Button type="submit" fullWidth loading={submitting}>Create account</Button>
        </form>
        <p className="mt-6 text-center text-sm text-ink-soft">
          Already have an account?{' '}
          <Link to="/login" state={{ from }} className="border-b border-gold text-ink">Login</Link>
        </p>
      </div>
    </Container>
  );
}
