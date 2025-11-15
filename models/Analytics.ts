import mongoose from 'mongoose';

export interface IAnalytics extends mongoose.Document {
  linkId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  ipAddress?: string;
  userAgent?: string;
  referrer?: string;
  country?: string;
  device?: string;
  browser?: string;
  timestamp: Date;
}

const AnalyticsSchema = new mongoose.Schema({
  linkId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Link',
    required: true,
    index: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  ipAddress: String,
  userAgent: String,
  referrer: String,
  country: String,
  device: String,
  browser: String,
  timestamp: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

// Compound indexes for efficient analytics queries
AnalyticsSchema.index({ linkId: 1, timestamp: -1 });
AnalyticsSchema.index({ userId: 1, timestamp: -1 });

export default mongoose.models.Analytics || mongoose.model<IAnalytics>('Analytics', AnalyticsSchema);