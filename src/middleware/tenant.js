import mongoose from 'mongoose';
import { ROLES } from '../constants/roles.js';
import { User } from '../models/User.js';
import { Project } from '../models/Project.js';
import { Task } from '../models/Task.js';

export function ensureCompanyAccess(){
  return async (req,res,next)=>{
    const user = req.user || await User.findById(req.jwt?.sub);
    if(!user) return res.status(401).json({ error: 'Unauthorized' });
    if (user.role === ROLES.SUPER) return next();
    const companyId = req.params.companyId || req.body.companyId || req.query.companyId;
    if (!companyId) return res.status(400).json({ error: 'companyId required' });
    if (String(user.companyId) !== String(companyId)) return res.status(403).json({ error: 'Cross-tenant access denied' });
    next();
  };
}

export function ensureProjectAccess(){
  return async (req,res,next)=>{
    const user = req.user || await User.findById(req.jwt?.sub);
    if(!user) return res.status(401).json({ error: 'Unauthorized' });
    if (user.role === ROLES.SUPER) return next();
    const projectId = req.params.projectId || req.body.projectId || req.query.projectId;
    if (!projectId) return res.status(400).json({ error: 'projectId required' });
    const p = await Project.findById(projectId);
    if(!p) return res.status(404).json({ error: 'Project not found' });
    if (String(p.companyId) !== String(user.companyId)) return res.status(403).json({ error: 'Cross-tenant access denied' });
    next();
  };
}

export function ensureTaskAccess(){
  return async (req,res,next)=>{
    const user = req.user || await User.findById(req.jwt?.sub);
    if(!user) return res.status(401).json({ error: 'Unauthorized' });
    if (user.role === ROLES.SUPER) return next();
    const taskId = req.params.taskId || req.body.taskId;
    if (!taskId) return res.status(400).json({ error: 'taskId required' });
    const t = await Task.findById(taskId).populate('projectId');
    if(!t) return res.status(404).json({ error: 'Task not found' });
    if (String(t.projectId.companyId) !== String(user.companyId)) return res.status(403).json({ error: 'Cross-tenant access denied' });
    next();
  };
}
