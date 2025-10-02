import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', unique: true, required: true },
  plan: { type: String, enum: ['Basic','Pro','Enterprise'], default: 'Basic' },
  status: { type: String, enum: ['active','past_due','canceled'], default: 'active' },
  renewAt: { type: Date, required: true }
}, { timestamps: true });
export const Subscription = mongoose.model('Subscription', schema);
