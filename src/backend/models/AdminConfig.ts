import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAdminConfig extends Document {
  key: string;
  value: string;
  updatedAt: Date;
}

const AdminConfigSchema = new Schema<IAdminConfig>(
  {
    key: { type: String, required: true, unique: true, index: true },
    value: { type: String, required: true },
  },
  { timestamps: true }
);

export const AdminConfig: Model<IAdminConfig> =
  mongoose.models.AdminConfig || mongoose.model<IAdminConfig>('AdminConfig', AdminConfigSchema);

export default AdminConfig;
