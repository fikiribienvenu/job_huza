import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User, { UserRole } from '../models/User';
import Subscription from '../models/Subscription';
import { ApiError } from '../utils/responseHelper';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: UserRole;
    status: string;
  };
}

export function authenticate(req: AuthRequest, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    throw new ApiError(401, 'No token provided');
  }

  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as {
      id: string;
      role: UserRole;
      status: string;
    };
    req.user = payload;
    next();
  } catch {
    throw new ApiError(401, 'Invalid or expired token');
  }
}

export function requireRole(...roles: UserRole[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.user) throw new ApiError(401, 'Not authenticated');
    if (!roles.includes(req.user.role)) {
      throw new ApiError(403, 'Access denied: insufficient permissions');
    }
    next();
  };
}

export async function requireActiveSubscription(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) {
  if (!req.user) throw new ApiError(401, 'Not authenticated');
  if (req.user.role === 'superadmin') return next();

  const user = await User.findById(req.user.id);
  if (!user) throw new ApiError(401, 'User not found');
  if (user.status !== 'active') {
    throw new ApiError(403, 'Your account is not active. Please contact support.');
  }

  if (!user.subscriptionId) {
    throw new ApiError(403, 'No active subscription. Please subscribe to access this feature.');
  }

  const sub = await Subscription.findById(user.subscriptionId);
  if (!sub || sub.status !== 'active') {
    throw new ApiError(403, 'Your subscription is not active. Please renew to continue.');
  }

  if (sub.expiryDate && new Date() > sub.expiryDate) {
    await Subscription.findByIdAndUpdate(sub._id, { status: 'expired' });
    throw new ApiError(403, 'Your subscription has expired. Please renew.');
  }

  next();
}
