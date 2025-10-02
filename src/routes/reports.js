import { Router } from 'express';
import mongoose from 'mongoose';
import dayjs from 'dayjs';
import { Project } from '../models/Project.js';
import { Task } from '../models/Task.js';
import { Invoice } from '../models/Invoice.js';
import { TimeLog } from '../models/TimeLog.js';
import { Subscription } from '../models/Subscription.js';
import { Company } from '../models/Company.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import { ROLES } from '../constants/roles.js';

const oid = (id) => new mongoose.Types.ObjectId(id);

export const reportsRouter = Router();

reportsRouter.get('/company/:companyId', requireAuth, async (req,res)=>{
  const companyId = req.params.companyId;
  const companyObjId = oid(companyId);

  const projects = await Project.countDocuments({ companyId: companyObjId });
  const projectIds = (await Project.find({ companyId: companyObjId }).select('_id')).map(p=>p._id);
  const totalTasks = await Task.countDocuments({ projectId: { $in: projectIds } });
  const doneTasks = await Task.countDocuments({ projectId: { $in: projectIds }, status: 'done' });
  const completionRate = totalTasks ? +(doneTasks * 100 / totalTasks).toFixed(2) : 0;

  const topEmployees = await TimeLog.aggregate([
    { $match: { taskId: { $exists: true } } },
    { $group: { _id: '$userId', hours: { $sum: '$hours' } } },
    { $sort: { hours: -1 } },
    { $limit: 5 }
  ]);

  const start = dayjs().subtract(5, 'month').startOf('month').toDate();
  const monthlyRevenue = await Invoice.aggregate([
    { $match: { companyId: companyObjId, status:'paid', createdAt: { $gte: start } } },
    { $group: { _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } }, total: { $sum: '$amount' } } },
    { $sort: { '_id.y':1, '_id.m':1 } }
  ]);

  const outstanding = await Invoice.aggregate([
    { $match: { companyId: companyObjId, status: 'pending' } },
    { $group: { _id: null, count: { $sum: 1 }, total: { $sum: '$amount' } } }
  ]);

  res.json({
    projects,
    tasks: { total: totalTasks, done: doneTasks, completionRate },
    topEmployees,
    monthlyRevenue,
    outstanding: outstanding[0] || { count: 0, total: 0 }
  });
});

reportsRouter.get('/platform', requireAuth, requireRole(ROLES.SUPER), async (_req,res)=>{
  const companies = await Company.countDocuments({});
  const subs = await Subscription.aggregate([ { $group: { _id: '$status', count: { $sum: 1 } } } ]);
  const revenue = await Invoice.aggregate([ { $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' } } } ]);
  res.json({ companies, subscriptions: subs, revenue: revenue[0]?.total || 0 });
});
