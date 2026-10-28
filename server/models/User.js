// ---------------------------------------------------------------------------
// User.js (Mongoose model)
// A customer or an admin. Passwords are NEVER stored in plain text: a
// pre-save hook hashes them with bcrypt, and the field is hidden from queries
// and JSON output by default.
// ---------------------------------------------------------------------------
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 60 },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true, // creates a unique index: no two accounts share an email
      lowercase: true,
      trim: true,
    },
    // select:false means queries do NOT return the hash unless asked with .select('+password')
    // Required unless the account was created with Google (those have no password)
    password: {
      type: String,
      required: [function requiredWithoutGoogle() { return !this.googleId; }, 'Password is required'],
      minlength: 8,
      select: false,
    },
    // Google account id (the token's 'sub'). Sparse: most accounts have none.
    googleId: { type: String, unique: true, sparse: true, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    // A super admin is an admin who may also create and remove other admins (Day 20)
    isSuperAdmin: { type: Boolean, default: false },
    // Set whenever the password changes. Login tokens issued BEFORE this moment stop working,
    // so changing a password signs out every other session.
    passwordChangedAt: { type: Date },
    // "Forgot password": we store only a HASH of the emailed token, plus when it expires
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
  },
  { timestamps: true } // adds createdAt / updatedAt automatically
);

// Hash the password before saving, but only when it was set or changed
userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12); // 12 = cost factor (salt rounds)
  if (!this.isNew) this.passwordChangedAt = new Date(); // an existing account got a new password
});

// Compare a plain password with the stored hash (used at login)
userSchema.methods.comparePassword = function comparePassword(plain) {
  // Google-only accounts have no password, so they can never match a typed one
  if (!this.password) return false;
  return bcrypt.compare(plain, this.password);
};

// Make sure the password hash can never leak through res.json(user)
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.resetPasswordToken;
    delete ret.resetPasswordExpires;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('User', userSchema);
