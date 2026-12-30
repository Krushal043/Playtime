import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAbandonedCart extends Document {
  phone: string;
  email?: string;
  name?: string;
  items: Array<{
    productId: string;
    productName: string;
    packLabel: string;
    quantity: number;
    price: number;
  }>;
  subtotal: number;
  status: 'abandoned' | 'recovered';
  createdAt: Date;
  updatedAt: Date;
}

const AbandonedCartSchema = new Schema<IAbandonedCart>(
  {
    phone: { type: String, required: true, unique: true, index: true },
    email: { type: String },
    name: { type: String },
    items: [
      {
        productId: { type: String, required: true },
        productName: { type: String, required: true },
        packLabel: { type: String, required: true },
        quantity: { type: Number, required: true },
        price: { type: Number, required: true },
      },
    ],
    subtotal: { type: Number, default: 0 },
    status: { type: String, enum: ['abandoned', 'recovered'], default: 'abandoned', index: true },
  },
  { timestamps: true }
);

AbandonedCartSchema.index({ updatedAt: -1 });

export const AbandonedCart: Model<IAbandonedCart> =
  mongoose.models.AbandonedCart ||
  mongoose.model<IAbandonedCart>('AbandonedCart', AbandonedCartSchema);

export default AbandonedCart;
