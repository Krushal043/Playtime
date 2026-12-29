import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICustomerViewedProduct {
  productId: string;
  productName: string;
  viewedAt: Date;
}

export interface ICustomer extends Document {
  phone: string;
  name: string;
  email?: string;
  loginCount: number;
  lastLoginAt: Date;
  viewedProducts: ICustomerViewedProduct[];
  createdAt: Date;
  updatedAt: Date;
}

const ViewedProductSchema = new Schema<ICustomerViewedProduct>(
  {
    productId: { type: String, required: true },
    productName: { type: String, required: true },
    viewedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const CustomerSchema = new Schema<ICustomer>(
  {
    phone: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, default: 'Raftaar Member' },
    email: { type: String },
    loginCount: { type: Number, default: 1 },
    lastLoginAt: { type: Date, default: Date.now },
    viewedProducts: { type: [ViewedProductSchema], default: [] },
  },
  { timestamps: true }
);

CustomerSchema.index({ lastLoginAt: -1 });
CustomerSchema.index({ email: 1 }, { sparse: true });

export const Customer: Model<ICustomer> =
  mongoose.models.Customer || mongoose.model<ICustomer>('Customer', CustomerSchema);

export default Customer;
