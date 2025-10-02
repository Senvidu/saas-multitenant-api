import { Router } from 'express';
import { body, query, param } from 'express-validator';
import { Project } from '../models/Project.js';
import { addActivity } from '../utils/activity.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import { enforceProjectLimit } from '../middleware/planLimits.js';
import { ensureCompanyAccess } from '../middleware/tenant.js';
import { ROLES } from '../constants/roles.js';
import { validate } from '../middleware/validate.js';

export const projectsRouter = Router();

projectsRouter.post('/',
  requireAuth, requireRole(ROLES.ADMIN, ROLES.PM), enforceProjectLimit(), ensureCompanyAccess(),
  body('companyId').isMongoId(),
  body('name').isString().trim().notEmpty(),
  body('description').optional().isString(),
  validate,
  async (req,res)=>{
    const { companyId, name, description } = req.body;
    const project = await Project.create({ companyId, name, description });
    await addActivity(companyId, 'projectCreated', { projectId: project._id, name });
    res.status(201).json(project);
});

projectsRouter.get('/',
  requireAuth,
  query('companyId').optional().isMongoId(),
  validate,
  async (req,res)=>{
    const q = req.query.companyId ? { companyId: req.query.companyId } : {};
    const items = await Project.find(q).sort({ createdAt: -1 });
    res.json(items);
});

projectsRouter.get('/:projectId',
  requireAuth,
  param('projectId').isMongoId(),
  validate,
  async (req,res)=>{
    const p = await Project.findById(req.params.projectId);
    if(!p) return res.status(404).json({ error: 'Not found' });
    res.json(p);
});
