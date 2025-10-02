import { PLANS } from '../constants/plans.js';
import { Company } from '../models/Company.js';
import { Project } from '../models/Project.js';
import { User } from '../models/User.js';

export function enforceProjectLimit(){
  return async (req,res,next)=>{
    const companyId = req.body.companyId;
    const company = await Company.findById(companyId);
    if(!company) return res.status(404).json({ error: 'Company not found' });
    const plan = PLANS[company.plan] || PLANS.Basic;
    const count = await Project.countDocuments({ companyId });
    if (count >= plan.maxProjects) return res.status(402).json({ error: `Plan limit: maxProjects=${plan.maxProjects}` });
    next();
  };
}
export function enforceUserLimit(){
  return async (req,res,next)=>{
    const companyId = req.params.companyId || req.body.companyId;
    const company = await Company.findById(companyId);
    if(!company) return res.status(404).json({ error: 'Company not found' });
    const plan = PLANS[company.plan] || PLANS.Basic;
    const count = await User.countDocuments({ companyId });
    if (count >= plan.maxUsers) return res.status(402).json({ error: `Plan limit: maxUsers=${plan.maxUsers}` });
    next();
  };
}
