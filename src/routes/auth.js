import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body } from 'express-validator';
import { config } from '../config/env.js';
import { User } from '../models/User.js';
import { ROLES } from '../constants/roles.js';
import { validate } from '../middleware/validate.js';

export const authRouter = Router();

const sign = (user) => {
  const accessToken = jwt.sign({ sub: user._id.toString(), role: user.role, companyId: user.companyId || null, clientId: user.clientId || null }, config.jwtSecret, { expiresIn: config.accessExpiry });
  const refreshToken = jwt.sign({ sub: user._id.toString(), typ: 'refresh' }, config.jwtSecret, { expiresIn: config.refreshExpiry });
  return { accessToken, refreshToken };
};

authRouter.post('/register-superadmin',
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  body('name').isString().trim().notEmpty(),
  validate,
  async (req,res)=>{
    const { email, password, name } = req.body;
    if (await User.findOne({ email })) return res.status(400).json({ error: 'Email already exists' });
    const passwordHash = await bcrypt.hash(password, 10);
    const u = await User.create({ email, name, passwordHash, role: ROLES.SUPER });
    res.status(201).json({ id: u._id, email: u.email, role: u.role });
});

authRouter.post('/login',
  body('email').isEmail(),
  body('password').isString(),
  validate,
  async (req,res)=>{
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if(!user) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.passwordHash || '');
    if(!ok) return res.status(401).json({ error: 'Invalid credentials' });
    res.json({ ...sign(user), user: { id: user._id, email: user.email, role: user.role, companyId: user.companyId || null, clientId: user.clientId || null } });
});

authRouter.post('/refresh',
  body('refreshToken').isString(),
  validate,
  async (req,res)=>{
    try{
      const decoded = jwt.verify(req.body.refreshToken, config.jwtSecret);
      const user = await User.findById(decoded.sub);
      if(!user) return res.status(401).json({ error: 'Invalid user' });
      res.json(sign(user));
    }catch(e){
      return res.status(401).json({ error: 'Invalid refresh token' });
    }
});

authRouter.get('/me', async (req,res)=>{
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Missing token' });
  try{
    const d = jwt.verify(token, config.jwtSecret);
    const user = await User.findById(d.sub);
    if(!user) return res.status(401).json({ error: 'Invalid user' });
    const { _id:id, email, role, companyId, name, clientId } = user;
    res.json({ id, email, role, companyId: companyId || null, name, clientId: clientId || null });
  }catch(e){
    return res.status(401).json({ error: 'Invalid token' });
  }
});
