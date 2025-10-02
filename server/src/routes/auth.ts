import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt, { type SignOptions, type Secret } from 'jsonwebtoken';
import { prisma } from '../db';
import { requireAuth, AuthReq } from '../middleware/auth';

const router = Router();

router.post('/register', async (req, res, next) => {
  try {
    const { email, password, name } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Email and password required' }});
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) return res.status(409).json({ error: { code: 'CONFLICT', message: 'Email already registered' }});
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({ data: { email, passwordHash, name } });
    const tokens = signTokens(user.id, user.email);
    setAuthCookies(res, tokens);
    res.json({ user: { id: user.id, email: user.email, name: user.name }, accessToken: tokens.accessToken });
  } catch (e) { next(e); }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Invalid credentials' }});
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Invalid credentials' }});
    const tokens = signTokens(user.id, user.email);
    setAuthCookies(res, tokens);
    res.json({ user: { id: user.id, email: user.email, name: user.name }, accessToken: tokens.accessToken });
  } catch (e) { next(e); }
});

router.post('/logout', (_req, res) => {
  res.clearCookie('accessToken', { httpOnly: true, sameSite: 'lax' });
  res.clearCookie('refreshToken', { httpOnly: true, sameSite: 'lax' });
  res.json({ ok: true });
});

router.get('/me', requireAuth, async (req: AuthReq, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user!.id }, select: { id: true, email: true, name: true } });
  res.json({ user });
});

function signTokens(sub: string, email: string) {
  const secret: Secret = (process.env.JWT_SECRET || 'dev-secret') as Secret;
  const accessOpts: SignOptions = { expiresIn: (process.env.JWT_EXPIRATION || '1h') as any };
  const refreshOpts: SignOptions = { expiresIn: (process.env.REFRESH_TOKEN_EXPIRATION || '30d') as any };
  const accessToken = jwt.sign({ email, sub }, secret, accessOpts);
  const refreshToken = jwt.sign({ email, sub, type: 'refresh' }, secret, refreshOpts);
  return { accessToken, refreshToken };
}

function setAuthCookies(res: any, tokens: { accessToken: string; refreshToken: string }) {
  res.cookie('accessToken', tokens.accessToken, { httpOnly: true, sameSite: 'lax' });
  res.cookie('refreshToken', tokens.refreshToken, { httpOnly: true, sameSite: 'lax' });
}

export default router;


