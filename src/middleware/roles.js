import { User } from '../models/User.js';
export function requireRole(...roles){
  return async (req,res,next)=>{
    const id = req.jwt?.sub;
    const user = await User.findById(id);
    if(!user || !roles.includes(user.role)) return res.status(403).json({ error: 'Forbidden' });
    req.user = user;
    next();
  };
}
