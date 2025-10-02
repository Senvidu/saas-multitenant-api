# SaaS Mongo Complete
Node + Express + Mongoose + JWT (access/refresh) + Socket.IO + Validation + Plan Limits + Reports + Cron.

## Quick start
```bash
npm install
cp .env.example .env
npm run dev      # or: npm start
```

### Seed demo data
```bash
npm run seed
```

## Roles
SuperAdmin, CompanyAdmin, ProjectManager, Employee, Client.

## Realtime
Socket.IO rooms: `company:{companyId}` and `user:{userId}`. Events: `taskAssigned`, `invoiceIssued`, `subscriptionExpiring`.
