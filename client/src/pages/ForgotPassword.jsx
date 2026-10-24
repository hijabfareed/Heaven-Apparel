// ---------------------------------------------------------------------------
// ForgotPassword.jsx  (route: /forgot-password)
// A customer who cannot log in enters their email; the server emails a reset
// link valid for 30 minutes. The page ALWAYS shows the same confirmation, so
// it never reveals whether an address has an account.
// ---------------------------------------------------------------------------
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { forgotPasswordRequest } from '../services/authService.js';
import { errorMessage } from '../utils/format.js';
import Container from '../components/ui/Container.jsx';
import Input from '../components/ui/Input.jsx';
import Button from '../components/ui/Button.jsx';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export default function ForgotPassword() {
  // useState: the typed email, an error, busy flag and the confirmation text
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [sentMessage, setSentMessage] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!EMAIL_REGEX.test(email.trim())) {
      setError('Enter a valid email address');
      return;
    }
    setError('');
    setSending(true);
    try {
      setSentMessage(await forgotPasswordRequest(email.trim()));
    } catch (err) {
      setError(errorMessage(err, 'Could not send the reset link'));
    } finally {
      setSending(false);
    }
  };

  return (
    <Container className="py-14 sm:py-20">
      <div className="mx-auto max-w-md border border-ivory-200 bg-white p-8 sm:p-10">
        <h1 className="text-center text-2xl uppercase tracking-luxe">Forgot password</h1>
        <span className="gold-rule" />

        {sentMessage ? (
          <div className="mt-8 border border-gold/50 bg-gold-50 px-4 py-4 text-center text-sm" role="status">
            <p className="font-medium">Check your email</p>
            <p className="mt-2 text-ink-soft">{sentMessage}</p>
            <p className="mt-2 text-xs text-ink-muted">Nothing arrived? Check the spam folder and try again.</p>
          </div>
        ) : (
          <>
            <p className="mt-8 text-center text-sm text-ink-soft">
              Enter the email you signed up with and we will send you a link to choose a new password.
            </p>
            <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
              <Input label="Email" type="email" name="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={error} />
              <Button type="submit" fullWidth loading={sending}>Send reset link</Button>
            </form>
          </>
        )}

        <p className="mt-6 text-center text-sm text-ink-soft">
          <Link to="/login" className="border-b border-gold text-ink">Back to login</Link>
        </p>
      </div>
    </Container>
  );
}
