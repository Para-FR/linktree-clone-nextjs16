import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends mongoose.Document {
  username: string;
  email: string;
  password: string;
  displayName: string;
  bio?: string;
  profileImage?: string;
  backgroundType: 'color' | 'gradient' | 'image';
  backgroundColor?: string;
  backgroundGradient?: {
    from: string;
    to: string;
    direction: string;
  };
  backgroundImage?: string;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const UserSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: /^[a-zA-Z0-9_-]+$/,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
  },
  displayName: {
    type: String,
    required: true,
  },
  bio: {
    type: String,
    maxlength: 500,
  },
  profileImage: {
    type: String,
  },
  backgroundType: {
    type: String,
    enum: ['color', 'gradient', 'image'],
    default: 'color',
  },
  backgroundColor: {
    type: String,
    default: '#ffffff',
  },
  backgroundGradient: {
    from: String,
    to: String,
    direction: {
      type: String,
      default: 'to bottom',
    },
  },
  backgroundImage: String,
}, {
  timestamps: true,
});

// Hash password before saving
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error: any) {
    next(error);
  }
});

// Compare password method
UserSchema.methods.comparePassword = async function(candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);