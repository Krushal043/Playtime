import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IDeadLetterJob extends Document {
  job: string;
  data: Record<string, unknown>;
  error: string;
  attempts: number;
  status: 'failed' | 'replayed';
  createdAt: Date;
  updatedAt: Date;
}

const DeadLetterJobSchema = new Schema<IDeadLetterJob>(
  {
    job: { type: String, required: true, index: true },
    data: { type: Schema.Types.Mixed, default: {} },
    error: { type: String, required: true },
    attempts: { type: Number, default: 1 },
    status: { type: String, enum: ['failed', 'replayed'], default: 'failed', index: true },
  },
  { timestamps: true }
);

DeadLetterJobSchema.index({ status: 1, createdAt: -1 });

export const DeadLetterJob: Model<IDeadLetterJob> =
  mongoose.models.DeadLetterJob ||
  mongoose.model<IDeadLetterJob>('DeadLetterJob', DeadLetterJobSchema);

export default DeadLetterJob;
