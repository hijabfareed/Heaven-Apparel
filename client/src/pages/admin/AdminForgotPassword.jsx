// ---------------------------------------------------------------------------
// AdminForgotPassword.jsx  (route: /admin/forgot-password)
// An admin who cannot sign in enters their email; the server emails a reset
// link valid for 30 minutes. The page ALWAYS shows the same confirmation, so
// it never reveals whether an address belongs to an admin.
// ---------------------------------------------------------------------------
import { useState } from 'react';
import { forgotPasswordRequest } from '../../services/authService.js';
import { errorMessage } from '../../utils/format.js';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import AdminAuthShell from '../../components/admin/AdminAuthShell.jsx';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export default function AdminForgotPassword() {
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
    <AdminAuthShell
      title="Forgot password"
      intro={sentMessage ? '' : 'Enter your admin email and we will send you a link to choose a new password.'}
      links={[{ to: '/admin/login', label: 'Back to sign in' }]}
    >
      {sentMessage ? (
        <div className="mt-6 border border-gold/50 bg-gold-50 px-4 py-4 text-center text-sm" role="status">
          <p className="font-medium">Check your email</p>
          <p className="mt-2 text-ink-soft">{sentMessage}</p>
          <p className="mt-2 text-xs text-ink-muted">Nothing arrived? Check the spam folder, or ask a super admin to reset your password.</p>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
          <Input label="Admin email" type="email" name="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} error={error} />
          <Button type="submit" fullWidth loading={sending}>Send reset link</Button>
        </form>
      )}
    </AdminAuthShell>
  );
}
