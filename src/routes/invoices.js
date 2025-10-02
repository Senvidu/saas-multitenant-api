import { Router } from 'express';
import mongoose from 'mongoose';
import { body, query, param } from 'express-validator';
import { Invoice } from '../models/Invoice.js';
import { nextInvoiceNumber } from '../utils/invoiceNumber.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import { ensureCompanyAccess } from '../middleware/tenant.js';
import { ROLES } from '../constants/roles.js';
import { validate } from '../middleware/validate.js';

export const invoicesRouter = Router();

invoicesRouter.post('/',
  requireAuth, requireRole(ROLES.ADMIN, ROLES.PM), ensureCompanyAccess(),
  body('companyId').isMongoId(),
  body('clientId').isMongoId(),
  body('amount').isFloat({ gt: 0 }),
  body('dueDate').isISO8601(),
  validate,
  async (req,res)=>{
    const { companyId, clientId, amount, dueDate } = req.body;
    const inv = await Invoice.create({ companyId, clientId, amount, dueDate, status: 'pending', invoiceNumber: nextInvoiceNumber('INV') });
    const io = req.app.get('io');
    io.to(`company:${companyId}`).emit('invoiceIssued', { type: 'invoiceIssued', companyId, clientId, invoice: inv });
    res.status(201).json(inv);
});

invoicesRouter.get('/',
  requireAuth,
  query('companyId').optional().isMongoId(),
  validate,
  async (req,res)=>{
    const q = req.query.companyId ? { companyId: req.query.companyId } : {};
    const items = await Invoice.find(q).sort({ createdAt: -1 });
    res.json(items);
});

invoicesRouter.post('/:invoiceId/pay',
  requireAuth, requireRole(ROLES.ADMIN),
  param('invoiceId').isMongoId(), validate,
  async (req,res)=>{
    const inv = await Invoice.findById(req.params.invoiceId);
    if(!inv) return res.status(404).json({ error: 'Not found' });
    inv.status = 'paid'; await inv.save();
    res.json(inv);
});

invoicesRouter.get('/client/:clientId',
  requireAuth, requireRole(ROLES.CLIENT),
  param('clientId').isMongoId(), validate,
  async (req,res)=>{
    const items = await Invoice.find({ clientId: req.params.clientId }).sort({ createdAt: -1 });
    res.json(items);
});
