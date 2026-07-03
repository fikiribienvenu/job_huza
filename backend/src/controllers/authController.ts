import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import Subscription from '../models/Subscription';
import { successResponse, ApiError } from '../utils/responseHelper';
import { AuthRequest } from '../middleware/auth';

function signToken(id: string, role: string, status: string) {
  return jwt.sign({ id, role, status }, process.env.JWT_SECRET!, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  } as jwt.SignOptions);
}

export async function register(req: Request, res: Response) {
  const { name, email, password, company, phone } = req.body;

  const exists = await User.findOne({ email });
  if (exists) throw new ApiError(409, 'Email already registered');

  const user = await User.create({
    name, email, password, company, phone,
    role: 'hr',
    status: 'pending',
  });

  // Create a pending subscription record
  const sub = await Subscription.create({ hrId: user._id, status: 'pending_payment' });
  user.subscriptionId = sub._id as any;
  await user.save();

  res.status(201).json(
    successResponse(
      { id: user._id, name: user.name, email: user.email, status: user.status },
      'Registration successful. Awaiting admin approval after payment.',
      201
    )
  );
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) throw new ApiError(401, 'Invalid email or password');

  const valid = await user.comparePassword(password);
  if (!valid) throw new ApiError(401, 'Invalid email or password');

  if (user.role === 'hr' && user.status === 'pending') {
    throw new ApiError(403, 'Your account is pending admin approval.');
  }
  if (user.status === 'suspended') {
    throw new ApiError(403, 'Your account has been suspended. Contact support.');
  }

  const token = signToken(String(user._id), user.role, user.status);

  let subscription = null;
  if (user.subscriptionId) {
    subscription = await Subscription.findById(user.subscriptionId);
  }

  res.json(
    successResponse(
      {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status,
          company: user.company,
          avatar: user.avatar,
        },
        subscription: subscription
          ? { plan: subscription.plan, status: subscription.status, expiryDate: subscription.expiryDate }
          : null,
      },
      'Login successful'
    )
  );
}

export async function getMe(req: AuthRequest, res: Response) {
  const user = await User.findById(req.user!.id).populate('subscriptionId');
  if (!user) throw new ApiError(404, 'User not found');
  res.json(successResponse(user, 'Profile fetched'));
}

export async function updateProfile(req: AuthRequest, res: Response) {
  const { name, company, phone } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user!.id,
    { name, company, phone },
    { new: true, runValidators: true }
  );
  res.json(successResponse(user, 'Profile updated'));
}

export async function changePassword(req: AuthRequest, res: Response) {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user!.id).select('+password');
  if (!user) throw new ApiError(404, 'User not found');

  const valid = await user.comparePassword(currentPassword);
  if (!valid) throw new ApiError(400, 'Current password is incorrect');

  user.password = newPassword;
  await user.save();
  res.json(successResponse(null, 'Password changed successfully'));
}
