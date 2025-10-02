import cron from 'node-cron';
import dayjs from 'dayjs';
import { Subscription } from '../models/Subscription.js';

export function scheduleSubscriptionAlerts(io){
  // hourly check
  cron.schedule('0 * * * *', async () => {
    const soon = dayjs().add(7, 'day').toDate();
    const subs = await Subscription.find({ renewAt: { $lte: soon }, status: { $in: ['active','past_due'] } });
    subs.forEach(s => {
      io.to(`company:${s.companyId}`).emit('subscriptionExpiring', {
        type: 'subscriptionExpiring',
        companyId: s.companyId.toString(),
        subscription: { id: s._id.toString(), plan: s.plan, renewAt: s.renewAt }
      });
    });
  });
}
