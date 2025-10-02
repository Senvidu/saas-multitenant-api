import { Router } from 'express';
import { Activity } from '../models/Activity.js';
import { requireAuth } from '../middleware/auth.js';

export const activityRouter = Router();
activityRouter.get('/', requireAuth, async (req,res)=>{
  const q = req.query.companyId ? { companyId: req.query.companyId } : {};
  const items = await Activity.find(q).sort({ createdAt: -1 }).limit(100);
  res.json(items);
});
