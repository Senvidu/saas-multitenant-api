import { Activity } from '../models/Activity.js';
export async function addActivity(companyId, type, payload){
  return Activity.create({ companyId, type, payload });
}
