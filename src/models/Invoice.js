import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
  invoiceNumber: { type: String, index: true },
  amount: { type: Number, required: true, min: 0.01 },
  dueDate: { type: Date, required: true },
  status: { type: String, enum: ['pending','paid'], default: 'pending' }
}, { timestamps: true });
export const Invoice = mongoose.model('Invoice', schema);
