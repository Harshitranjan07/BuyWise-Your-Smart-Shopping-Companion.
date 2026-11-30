import type { NextFunction, Request, Response } from 'express';
import { isSupabaseConfigured } from '../config/env.js';
import { getSupabaseAdmin } from '../config/supabase.js';
import { storageService } from '../services/storageService.js';
import type { AuthUser } from '../types/index.js';

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

async function resolveUserFromToken(token: string): Promise<AuthUser | null> {
  if (!token) return null;

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb.auth.getUser(token);
      if (!error && data?.user) {
        return {
          id: data.user.id,
          email: data.user.email || '',
          fullName:
            (data.user.user_metadata?.full_name as string | undefined) ||
            data.user.email?.split('@')[0] ||
            'User',
        };
      }
    }
  }

  const localSession = await storageService.getLocalSession(token);
  if (localSession) {
    return {
      id: localSession.userId,
      email: localSession.email,
      fullName: localSession.fullName,
      isDevUser: true,
    };
  }
  return null;
}

export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) {
    const token = header.slice(7).trim();
    const user = await resolveUserFromToken(token);
    if (user) req.user = user;
  }
  next();
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in to continue.' });
    return;
  }
  const token = header.slice(7).trim();
  const user = await resolveUserFromToken(token);
  if (!user) {
    res.status(401).json({ error: 'Invalid or expired session. Please sign in again.' });
    return;
  }
  req.user = user;
  next();
}
