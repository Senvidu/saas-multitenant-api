import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { body, param } from 'express-validator';
import { Company } from '../models/Company.js';
import { User } from '../models/User.js';
import { Client } from '../models/Client.js';
import { addActivity } from '../utils/activity.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import { enforceUserLimit } from '../middleware/planLimits.js';
import { ensureCompanyAccess } from '../middleware/tenant.js';
import { ROLES } from '../constants/roles.js';
import { validate } from '../middleware/validate.js';

export const companiesRouter = Router();

companiesRouter.post('/',
  body('name').isString().trim().notEmpty(),
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  body('plan').optional().isIn(['Basic','Pro','Enterprise']),
  validate,
  async (req,res)=>{
    const { name, email, password, plan='Basic' } = req.body;
    if (await User.findOne({ email })) return res.status(400).json({ error: 'Admin email exists' });
    const company = await Company.create({ name, plan, approved: false });
    const passwordHash = await bcrypt.hash(password, 10);
    const admin = await User.create({ email, name: name + ' Admin', passwordHash, role: ROLES.ADMIN, companyId: company._id });
    company.ownerUserId = admin._id; await company.save();
    await addActivity(company._id, 'companyCreated', { companyId: company._id, name });
    res.status(201).json(company);
});

companiesRouter.post('/:companyId/approve',
  requireAuth, requireRole(ROLES.SUPER),
  param('companyId').isMongoId(), validate,
  async (req,res)=>{
    const c = await Company.findById(req.params.companyId);
    if(!c) return res.status(404).json({ error: 'Not found' });
    c.approved = true; await c.save();
    await addActivity(c._id, 'companyApproved', { companyId: c._id });
    res.json(c);
});

companiesRouter.post('/:companyId/users/invite',
  requireAuth, requireRole(ROLES.ADMIN, ROLES.PM), ensureCompanyAccess(), enforceUserLimit(),
  param('companyId').isMongoId(),
  body('email').isEmail(),
  body('name').isString().trim().notEmpty(),
  body('role').isIn([ROLES.EMP, ROLES.PM, ROLES.CLIENT]),
  validate,
  async (req,res)=>{
    const { email, name, role } = req.body;
    const companyId = req.params.companyId;
    if (await User.findOne({ email })) return res.status(400).json({ error: 'User email exists' });
    let clientId = null;
    if (role === ROLES.CLIENT){
      const c = await Client.create({ companyId, name, email });
      clientId = c._id;
    }
    const passwordHash = await bcrypt.hash('changeme', 10);
    const user = await User.create({ email, name, role, companyId, clientId, passwordHash });
    await addActivity(companyId, 'userInvited', { userId: user._id, role });
    res.status(201).json(user);
});

companiesRouter.patch('/:companyId/users/:userId/role',
  requireAuth, requireRole(ROLES.ADMIN, ROLES.SUPER), ensureCompanyAccess(),
  param('companyId').isMongoId(), param('userId').isMongoId(),
  body('role').isIn([ROLES.EMP, ROLES.PM, ROLES.CLIENT]),
  validate,
  async (req,res)=>{
    const u = await User.findOne({ _id: req.params.userId, companyId: req.params.companyId });
    if (!u) return res.status(404).json({ error: 'User not found' });
    u.role = req.body.role; await u.save();
    res.json(u);
});

companiesRouter.get('/:companyId/users',
  requireAuth, ensureCompanyAccess(),
  param('companyId').isMongoId(), validate,
  async (req,res)=>{
    const users = await User.find({ companyId: req.params.companyId }).sort({ createdAt: -1 });
    res.json(users);
});

companiesRouter.get('/:companyId/clients',
  requireAuth, requireRole(ROLES.ADMIN, ROLES.PM), ensureCompanyAccess(),
  param('companyId').isMongoId(), validate,
  async (req,res)=>{
    const clients = await Client.find({ companyId: req.params.companyId }).sort({ createdAt: -1 });
    res.json(clients);
});
