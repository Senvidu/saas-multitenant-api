import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  hours: { type: Number, required: true, min: 0.1 },
  notes: { type: String }
}, { timestamps: true });
export const TimeLog = mongoose.model('TimeLog', schema);
