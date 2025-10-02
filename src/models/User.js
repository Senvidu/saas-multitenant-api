import mongoose from 'mongoose';
import { ALL_ROLES } from '../constants/roles.js';
const schema = new mongoose.Schema({
  email: { type: String, unique: true, required: true },
  name: { type: String, required: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ALL_ROLES, required: true },
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Client' }
}, { timestamps: true });
export const User = mongoose.model('User', schema);
