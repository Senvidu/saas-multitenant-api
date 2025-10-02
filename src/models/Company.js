import mongoose from 'mongoose';
import { PLANS } from '../constants/plans.js';
const schema = new mongoose.Schema({
  name: { type: String, required: true },
  plan: { type: String, enum: Object.keys(PLANS), default: 'Basic' },
  approved: { type: Boolean, default: false },
  ownerUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });
export const Company = mongoose.model('Company', schema);
