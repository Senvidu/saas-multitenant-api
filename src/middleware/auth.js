import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { User } from '../models/User.js';

export async function authOptional(req,_res,next){
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return next();
  try{
    const d = jwt.verify(token, config.jwtSecret);
    req.jwt = d;
    req.user = await User.findById(d.sub);
  }catch(_e){ /* ignore */ }
  next();
}

export function requireAuth(req,res,next){
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Missing token' });
  try{
    const d = jwt.verify(token, config.jwtSecret);
    req.jwt = d;
    next();
  }catch(e){
    return res.status(401).json({ error: 'Invalid token' });
  }
}
