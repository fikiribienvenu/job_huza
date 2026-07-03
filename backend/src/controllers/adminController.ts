import { Response } from 'express';
import User from '../models/User';
import Subscription, { PLAN_LIMITS, SubscriptionPlan } from '../models/Subscription';
import Job from '../models/Job';
import Candidate from '../models/Candidate';
import Application from '../models/Application';
import { AuthRequest } from '../middleware/auth';
import { ApiError, successResponse, paginatedResponse } from '../utils/responseHelper';

export async function getDashboardStats(_req: AuthRequest, res: Response) {
  const [totalHRs, pendingHRs, activeHRs, suspendedHRs, totalJobs, totalApplications] =
    await Promise.all([
      User.countDocuments({ role: 'hr' }),
      User.countDocuments({ role: 'hr', status: 'pending' }),
      User.countDocuments({ role: 'hr', status: 'active' }),
      User.countDocuments({ role: 'hr', status: 'suspended' }),
      Job.countDocuments(),
      Application.countDocuments(),
    ]);

  const recentHRs = await User.find({ role: 'hr' })
    .sort({ createdAt: -1 })
    .limit(5)
    .populate('subscriptionId');

  res.json(
    successResponse(
      { totalHRs, pendingHRs, activeHRs, suspendedHRs, totalJobs, totalApplications, recentHRs },
      'Dashboard stats fetched'
    )
  );
}

export async function listHRs(req: AuthRequest, res: Response) {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const status = req.query.status as string;
  const search = req.query.search as string;

  const filter: Record<string, any> = { role: 'hr' };
  if (status) filter.status = status;
  if (search) filter.$or = [
    { name: { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } },
    { company: { $regex: search, $options: 'i' } },
  ];

  const [hrs, total] = await Promise.all([
    User.find(filter)
      .populate('subscriptionId')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  res.json(paginatedResponse(hrs, total, page, limit, 'HR list fetched'));
}

export async function getHRById(req: AuthRequest, res: Response) {
  const hr = await User.findOne({ _id: req.params.id, role: 'hr' }).populate('subscriptionId');
  if (!hr) throw new ApiError(404, 'HR not found');

  const [jobCount, candidateCount] = await Promise.all([
    Job.countDocuments({ hrId: hr._id }),
    Candidate.countDocuments({ hrId: hr._id }),
  ]);

  const jobs = await Job.find({ hrId: hr._id }).sort({ createdAt: -1 }).limit(5);

  res.json(successResponse({ hr, jobCount, candidateCount, recentJobs: jobs }, 'HR details fetched'));
}

export async function approveHR(req: AuthRequest, res: Response) {
  const { plan = 'basic', paymentNote, paymentReference, durationDays = 30 } = req.body;

  const hr = await User.findOne({ _id: req.params.id, role: 'hr' });
  if (!hr) throw new ApiError(404, 'HR not found');

  const limits = PLAN_LIMITS[plan as SubscriptionPlan];
  const startDate = new Date();
  const expiryDate = new Date();
  expiryDate.setDate(expiryDate.getDate() + Number(durationDays));

  let sub = await Subscription.findById(hr.subscriptionId);
  if (!sub) {
    sub = await Subscription.create({ hrId: hr._id });
  }

  sub.plan = plan as SubscriptionPlan;
  sub.status = 'active';
  sub.startDate = startDate;
  sub.expiryDate = expiryDate;
  sub.paymentNote = paymentNote;
  sub.paymentReference = paymentReference;
  sub.approvedBy = req.user!.id as any;
  sub.approvedAt = new Date();
  sub.jobPostLimit = limits.jobPostLimit;
  sub.screeningLimit = limits.screeningLimit;
  await sub.save();

  hr.status = 'active';
  hr.subscriptionId = sub._id as any;
  await hr.save();

  res.json(successResponse({ hr, subscription: sub }, 'HR approved and subscription activated'));
}

export async function suspendHR(req: AuthRequest, res: Response) {
  const { reason } = req.body;
  const hr = await User.findOne({ _id: req.params.id, role: 'hr' });
  if (!hr) throw new ApiError(404, 'HR not found');

  hr.status = 'suspended';
  await hr.save();

  if (hr.subscriptionId) {
    await Subscription.findByIdAndUpdate(hr.subscriptionId, { status: 'cancelled' });
  }

  res.json(successResponse({ reason }, 'HR suspended'));
}

export async function reactivateHR(req: AuthRequest, res: Response) {
  const hr = await User.findOne({ _id: req.params.id, role: 'hr' });
  if (!hr) throw new ApiError(404, 'HR not found');

  hr.status = 'active';
  await hr.save();

  res.json(successResponse(hr, 'HR reactivated'));
}

export async function updateSubscription(req: AuthRequest, res: Response) {
  const { plan, durationDays, paymentNote, paymentReference } = req.body;
  const hr = await User.findOne({ _id: req.params.id, role: 'hr' });
  if (!hr) throw new ApiError(404, 'HR not found');

  const sub = await Subscription.findById(hr.subscriptionId);
  if (!sub) throw new ApiError(404, 'Subscription not found');

  if (plan) {
    const limits = PLAN_LIMITS[plan as SubscriptionPlan];
    sub.plan = plan;
    sub.jobPostLimit = limits.jobPostLimit;
    sub.screeningLimit = limits.screeningLimit;
  }
  if (durationDays) {
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + Number(durationDays));
    sub.expiryDate = expiry;
  }
  if (paymentNote) sub.paymentNote = paymentNote;
  if (paymentReference) sub.paymentReference = paymentReference;
  sub.status = 'active';
  sub.approvedBy = req.user!.id as any;
  sub.approvedAt = new Date();
  await sub.save();

  res.json(successResponse(sub, 'Subscription updated'));
}

export async function deleteHR(req: AuthRequest, res: Response) {
  const hr = await User.findOne({ _id: req.params.id, role: 'hr' });
  if (!hr) throw new ApiError(404, 'HR not found');

  await Promise.all([
    Subscription.deleteMany({ hrId: hr._id }),
    Job.deleteMany({ hrId: hr._id }),
    Candidate.deleteMany({ hrId: hr._id }),
    User.findByIdAndDelete(hr._id),
  ]);

  res.json(successResponse(null, 'HR and all associated data deleted'));
}
