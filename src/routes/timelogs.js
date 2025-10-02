import { Router } from 'express';
import { body, query } from 'express-validator';
import { TimeLog } from '../models/TimeLog.js';
import { Task } from '../models/Task.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../constants/roles.js';

export const timeLogsRouter = Router();

timeLogsRouter.post('/',
  requireAuth, requireRole(ROLES.ADMIN, ROLES.PM, ROLES.EMP),
  body('taskId').isMongoId(),
  body('hours').isFloat({ gt: 0 }),
  body('notes').optional().isString(),
  validate,
  async (req,res)=>{
    const { taskId, hours, notes } = req.body;
    const tl = await TimeLog.create({ taskId, userId: req.user?._id || req.jwt.sub, hours, notes });
    res.status(201).json(tl);
});

timeLogsRouter.get('/me',
  requireAuth,
  query('projectId').optional().isMongoId(),
  validate,
  async (req,res)=>{
    const userId = req.user?._id || req.jwt.sub;
    const { projectId } = req.query;
    let filter = { userId };
    if (projectId){
      const taskIds = (await Task.find({ projectId }).select('_id')).map(t=>t._id);
      filter.taskId = { $in: taskIds };
    }
    const logs = await TimeLog.find(filter).sort({ createdAt: -1 });
    res.json(logs);
});
