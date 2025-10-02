import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  type: { type: String, required: true },
  payload: mongoose.Schema.Types.Mixed
}, { timestamps: true });
export const Activity = mongoose.model('Activity', schema);
