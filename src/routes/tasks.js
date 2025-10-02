import { Router } from 'express';
import { body, query, param } from 'express-validator';
import { Task } from '../models/Task.js';
import { Project } from '../models/Project.js';
import { User } from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import { ensureProjectAccess } from '../middleware/tenant.js';
import { ROLES } from '../constants/roles.js';
import { validate } from '../middleware/validate.js';

export const tasksRouter = Router();

tasksRouter.post('/',
  requireAuth, requireRole(ROLES.ADMIN, ROLES.PM), ensureProjectAccess(),
  body('projectId').isMongoId(),
  body('title').isString().trim().notEmpty(),
  body('description').optional().isString(),
  body('status').optional().isIn(['todo','in-progress','done']),
  body('priority').optional().isIn(['low','medium','high']),
  body('dueDate').optional().isISO8601(),
  body('assignedTo').optional().isMongoId(),
  validate,
  async (req,res)=>{
    const { projectId, title, description, status='todo', priority='medium', dueDate=null, assignedTo=null } = req.body;
    const task = await Task.create({ projectId, title, description, status, priority, dueDate, assignedTo });
    const project = await Project.findById(projectId);
    const companyId = project?.companyId?.toString();
    const io = req.app.get('io');
    if (assignedTo && companyId) io.to(`user:${assignedTo}`).emit('taskAssigned', { type: 'taskAssigned', companyId, userId: assignedTo, task });
    res.status(201).json(task);
});

tasksRouter.get('/',
  requireAuth,
  query('projectId').optional().isMongoId(),
  validate,
  async (req,res)=>{
    const items = await Task.find(req.query.projectId ? { projectId: req.query.projectId } : {}).sort({ createdAt: -1 });
    res.json(items);
});

tasksRouter.patch('/:taskId/status',
  requireAuth,
  param('taskId').isMongoId(),
  body('status').isIn(['todo','in-progress','done']),
  validate,
  async (req,res)=>{
    const t = await Task.findById(req.params.taskId);
    if(!t) return res.status(404).json({ error: 'Not found' });
    const me = req.user || await User.findById(req.jwt.sub);
    const isManager = [ROLES.ADMIN, ROLES.PM, ROLES.SUPER].includes(me.role);
    if (!isManager && String(t.assignedTo) !== String(me._id)){
      return res.status(403).json({ error: 'Employees can only update their own tasks' });
    }
    t.status = req.body.status; await t.save();
    res.json(t);
});

tasksRouter.post('/:taskId/attachments',
  requireAuth, requireRole(ROLES.ADMIN, ROLES.PM, ROLES.EMP),
  param('taskId').isMongoId(),
  body('url').isURL(),
  validate,
  async (req,res)=>{
    const t = await Task.findById(req.params.taskId);
    if(!t) return res.status(404).json({ error: 'Not found' });
    t.attachments.push(req.body.url); await t.save();
    res.json(t);
});
