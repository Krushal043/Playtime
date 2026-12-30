import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IErrorLog extends Document {
  source: 'frontend' | 'backend';
  message: string;
  stack?: string;
  url?: string;
  digest?: string;
  occurrences: number;
  resolved: boolean;
  lastSeenAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ErrorLogSchema = new Schema<IErrorLog>(
  {
    source: { type: String, enum: ['frontend', 'backend'], default: 'frontend', index: true },
    message: { type: String, required: true },
    stack: { type: String },
    url: { type: String },
    digest: { type: String },
    occurrences: { type: Number, default: 1 },
    resolved: { type: Boolean, default: false, index: true },
    lastSeenAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

ErrorLogSchema.index({ resolved: 1, lastSeenAt: -1 });

export const ErrorLog: Model<IErrorLog> =
  mongoose.models.ErrorLog || mongoose.model<IErrorLog>('ErrorLog', ErrorLogSchema);

export default ErrorLog;
