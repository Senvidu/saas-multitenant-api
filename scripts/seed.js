import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectMongo } from '../src/config/mongo.js';
import { User } from '../src/models/User.js';
import { Company } from '../src/models/Company.js';
import { Client } from '../src/models/Client.js';
import { Project } from '../src/models/Project.js';
import { Task } from '../src/models/Task.js';
import { Invoice } from '../src/models/Invoice.js';
import { Subscription } from '../src/models/Subscription.js';
import { nextInvoiceNumber } from '../src/utils/invoiceNumber.js';
import { ROLES } from '../src/constants/roles.js';

async function run(){
  await connectMongo();
  await mongoose.connection.dropDatabase();

  const pw = await bcrypt.hash('Passw0rd!', 10);
  const superadmin = await User.create({ email: 'owner@platform.com', name: 'Owner', passwordHash: pw, role: ROLES.SUPER });

  const company = await Company.create({ name: 'Acme Ltd', plan: 'Pro', approved: true });
  const admin = await User.create({ email: 'admin@acme.com', name: 'Acme Admin', passwordHash: pw, role: ROLES.ADMIN, companyId: company._id });
  company.ownerUserId = admin._id; await company.save();

  const pm = await User.create({ email:'pm@acme.com', name:'Project Manager', passwordHash: pw, role: ROLES.PM, companyId: company._id });
  const emp = await User.create({ email:'dev@acme.com', name:'Employee Dev', passwordHash: pw, role: ROLES.EMP, companyId: company._id });
  const client = await Client.create({ companyId: company._id, name: 'ACME Client', email: 'client@acme.com' });
  const clientUser = await User.create({ email:'client.user@acme.com', name:'Client User', passwordHash: pw, role: ROLES.CLIENT, companyId: company._id, clientId: client._id });

  const project = await Project.create({ companyId: company._id, name: 'Website Revamp', description: 'Revamp corporate site' });
  const task = await Task.create({ projectId: project._id, title: 'Hero Section', description:'Responsive hero', assignedTo: emp._id });
  const inv = await Invoice.create({ companyId: company._id, clientId: client._id, amount: 1500, dueDate: new Date(Date.now()+10*864e5), status: 'pending', invoiceNumber: nextInvoiceNumber('INV') });
  await Subscription.create({ companyId: company._id, plan:'Pro', status:'active', renewAt: new Date(Date.now()+7*864e5) });

  console.log('Seeded demo:', { superadmin: superadmin.email, admin: admin.email, pm: pm.email, emp: emp.email, clientUser: clientUser.email, project: project.name, invoice: inv.invoiceNumber });
  process.exit(0);
}
run().catch(e=>{ console.error(e); process.exit(1); });
