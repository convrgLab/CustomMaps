import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthReq extends Request {
  user?: { id: string; email: string };
}

export function requireAuth(req: AuthReq, res: Response, next: NextFunction) {
  // Dev mode: bypass auth for testing
  if (process.env.NODE_ENV === 'development') {
    req.user = { id: 'dev-user', email: 'dev@example.com' };
    return next();
  }
  
  const token = (req.cookies && req.cookies.accessToken) || (req.headers.authorization?.split(' ')[1]);
  if (!token) return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'No token' } });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET as string) as any;
    req.user = { id: payload.sub, email: payload.email };
    next();
  } catch {
    return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Invalid token' } });
  }
}


