import mongoose from 'mongoose';

export interface ILink extends mongoose.Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  url: string;
  description?: string;
  thumbnail?: string;
  isActive: boolean;
  clicks: number;
  order: number;
  style: {
    backgroundColor?: string;
    textColor?: string;
    borderRadius?: string;
    borderColor?: string;
    shadow?: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

const LinkSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  url: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    maxlength: 200,
  },
  thumbnail: String,
  isActive: {
    type: Boolean,
    default: true,
  },
  clicks: {
    type: Number,
    default: 0,
  },
  order: {
    type: Number,
    default: 0,
  },
  style: {
    backgroundColor: {
      type: String,
      default: '#000000',
    },
    textColor: {
      type: String,
      default: '#ffffff',
    },
    borderRadius: {
      type: String,
      default: '8px',
    },
    borderColor: String,
    shadow: {
      type: Boolean,
      default: false,
    },
  },
}, {
  timestamps: true,
});

// Create compound index for efficient queries
LinkSchema.index({ userId: 1, order: 1 });
LinkSchema.index({ userId: 1, isActive: 1 });

export default mongoose.models.Link || mongoose.model<ILink>('Link', LinkSchema);