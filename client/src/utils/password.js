// ---------------------------------------------------------------------------
// password.js
// Helpers for password forms.
//   passwordProblem(pw): the same rule the server enforces (8+ characters with
//                        a letter and a number); returns a message or ''.
//   generatePassword():  a random 12-character temporary password using the
//                        browser's crypto random numbers (not Math.random).
// ---------------------------------------------------------------------------

export const passwordProblem = (pw) => {
  if (pw.length < 8) return 'Use at least 8 characters';
  if (pw.length > 72) return 'Use at most 72 characters';
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return 'Include at least one letter and one number';
  return '';
};

// No look-alike characters (0/O, 1/l/I) so a password read out loud is easy to type
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz';
const DIGITS = '23456789';

export const generatePassword = (length = 12) => {
  const all = LETTERS + DIGITS;
  const bytes = new Uint32Array(length);
  crypto.getRandomValues(bytes);
  // Array.from + map: turn each random number into one character
  const chars = Array.from(bytes, (n) => all[n % all.length]);
  // guarantee at least one letter and one digit (positions are random too)
  const pick = (set, i) => set[bytes[i] % set.length];
  chars[0] = pick(LETTERS, 0);
  chars[1] = pick(DIGITS, 1);
  // shuffle so the guaranteed characters are not always first
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
};
