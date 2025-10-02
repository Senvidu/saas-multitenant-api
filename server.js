import express from 'express';
import http from 'http';
import cors from 'cors';
import morgan from 'morgan';
import { connectMongo } from './src/config/mongo.js';
import { config } from './src/config/env.js';
import { initSocket } from './socket.js';
import { scheduleSubscriptionAlerts } from './src/cron/subscriptions.js';
import { authOptional } from './src/middleware/auth.js';
import { notFound, onError } from './src/middleware/errors.js';

import { authRouter } from './src/routes/auth.js';
import { companiesRouter } from './src/routes/companies.js';
import { projectsRouter } from './src/routes/projects.js';
import { tasksRouter } from './src/routes/tasks.js';
import { timeLogsRouter } from './src/routes/timelogs.js';
import { invoicesRouter } from './src/routes/invoices.js';
import { subscriptionsRouter } from './src/routes/subscriptions.js';
import { reportsRouter } from './src/routes/reports.js';
import { activityRouter } from './src/routes/activity.js';
import { healthRouter } from './src/routes/health.js';

const app = express();
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());
app.use(morgan('dev'));
app.use(authOptional);

// routes
app.use('/api/auth', authRouter);
app.use('/api/companies', companiesRouter);
app.use('/api/projects', projectsRouter);
app.use('/api/tasks', tasksRouter);
app.use('/api/time-logs', timeLogsRouter);
app.use('/api/invoices', invoicesRouter);
app.use('/api/subscriptions', subscriptionsRouter);
app.use('/api/reports', reportsRouter);
app.use('/api/activity', activityRouter);
app.use('/api/health', healthRouter);

app.use(notFound);
app.use(onError);

const server = http.createServer(app);
const io = initSocket(server);
app.set('io', io);
scheduleSubscriptionAlerts(io);

connectMongo().then(()=>{
  server.listen(config.port, ()=> console.log('API on http://localhost:' + config.port));
}).catch(e=>{
  console.error('Mongo connection failed', e);
  process.exit(1);
});
//Testing Nodemon
