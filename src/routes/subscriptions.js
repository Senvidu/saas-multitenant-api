import { Router } from 'express';
import { body, param } from 'express-validator';
import { Subscription } from '../models/Subscription.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import { ensureCompanyAccess } from '../middleware/tenant.js';
import { ROLES } from '../constants/roles.js';
import { validate } from '../middleware/validate.js';

export const subscriptionsRouter = Router();

subscriptionsRouter.post('/',
  requireAuth, requireRole(ROLES.SUPER, ROLES.ADMIN), ensureCompanyAccess(),
  body('companyId').isMongoId(),
  body('plan').isIn(['Basic','Pro','Enterprise']),
  validate,
  async (req,res)=>{
    const { companyId, plan } = req.body;
    let sub = await Subscription.findOne({ companyId });
    if (!sub){
      sub = await Subscription.create({ companyId, plan, status: 'active', renewAt: new Date(Date.now() + 30*864e5) });
    } else {
      sub.plan = plan; await sub.save();
    }
    res.status(201).json(sub);
});

subscriptionsRouter.get('/:subscriptionId',
  requireAuth,
  param('subscriptionId').isMongoId(), validate,
  async (req,res)=>{
    const s = await Subscription.findById(req.params.subscriptionId);
    if(!s) return res.status(404).json({ error: 'Not found' });
    res.json(s);
});

subscriptionsRouter.post('/:subscriptionId/charge',
  requireAuth, requireRole(ROLES.SUPER, ROLES.ADMIN),
  param('subscriptionId').isMongoId(), validate,
  async (req,res)=>{
    const s = await Subscription.findById(req.params.subscriptionId);
    if(!s) return res.status(404).json({ error: 'Not found' });
    res.json({ ok: true, subscriptionId: s._id, chargedAt: new Date().toISOString() });
});
