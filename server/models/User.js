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
    password: { type: String, required: [true, 'Password is required'], minlength: 8, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    // A super admin is an admin who may also create and remove other admins (Day 20)
    isSuperAdmin: { type: Boolean, default: false },
  },
  { timestamps: true } // adds createdAt / updatedAt automatically
);

// Hash the password before saving, but only when it was set or changed
userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12); // 12 = cost factor (salt rounds)
});

// Compare a plain password with the stored hash (used at login)
userSchema.methods.comparePassword = function comparePassword(plain) {
  return bcrypt.compare(plain, this.password);
};

// Make sure the password hash can never leak through res.json(user)
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('User', userSchema);
