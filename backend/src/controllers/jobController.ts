import { Request, Response } from 'express';
import Job from '../models/Job';
import Subscription from '../models/Subscription';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';
import { ApiError, successResponse, paginatedResponse } from '../utils/responseHelper';

export async function createJob(req: AuthRequest, res: Response) {
  // Check job post limit
  const user = await User.findById(req.user!.id).populate('subscriptionId');
  if (!user) throw new ApiError(404, 'User not found');

  const sub = await Subscription.findById(user.subscriptionId);
  if (sub) {
    const jobCount = await Job.countDocuments({ hrId: req.user!.id });
    if (jobCount >= sub.jobPostLimit) {
      throw new ApiError(403, `Job post limit reached (${sub.jobPostLimit}). Please upgrade your plan.`);
    }
  }

  const job = await Job.create({ ...req.body, hrId: req.user!.id, company: req.body.company || user.company });
  res.status(201).json(successResponse(job, 'Job created', 201));
}

export async function getHRJobs(req: AuthRequest, res: Response) {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const status = req.query.status as string;

  const filter: Record<string, any> = { hrId: req.user!.id };
  if (status) filter.status = status;

  const [jobs, total] = await Promise.all([
    Job.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Job.countDocuments(filter),
  ]);

  res.json(paginatedResponse(jobs, total, page, limit, 'Jobs fetched'));
}

export async function getJobById(req: AuthRequest, res: Response) {
  const job = await Job.findOne({ _id: req.params.id, hrId: req.user!.id });
  if (!job) throw new ApiError(404, 'Job not found');
  res.json(successResponse(job, 'Job fetched'));
}

export async function updateJob(req: AuthRequest, res: Response) {
  const job = await Job.findOneAndUpdate(
    { _id: req.params.id, hrId: req.user!.id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!job) throw new ApiError(404, 'Job not found');
  res.json(successResponse(job, 'Job updated'));
}

export async function publishJob(req: AuthRequest, res: Response) {
  const job = await Job.findOneAndUpdate(
    { _id: req.params.id, hrId: req.user!.id },
    { status: 'published' },
    { new: true }
  );
  if (!job) throw new ApiError(404, 'Job not found');
  res.json(successResponse(job, 'Job published successfully'));
}

export async function closeJob(req: AuthRequest, res: Response) {
  const job = await Job.findOneAndUpdate(
    { _id: req.params.id, hrId: req.user!.id },
    { status: 'closed' },
    { new: true }
  );
  if (!job) throw new ApiError(404, 'Job not found');
  res.json(successResponse(job, 'Job closed'));
}

export async function deleteJob(req: AuthRequest, res: Response) {
  const job = await Job.findOneAndDelete({ _id: req.params.id, hrId: req.user!.id });
  if (!job) throw new ApiError(404, 'Job not found');
  res.json(successResponse(null, 'Job deleted'));
}

// Public endpoints
export async function getPublicJobs(req: Request, res: Response) {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 12;
  const search = req.query.search as string;
  const category = req.query.category as string;
  const type = req.query.type as string;
  const location = req.query.location as string;

  const filter: Record<string, any> = { status: 'published' };
  if (category) filter.category = { $regex: category, $options: 'i' };
  if (type) filter.type = type;
  if (location) filter.location = { $regex: location, $options: 'i' };
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { skills: { $in: [new RegExp(search, 'i')] } },
      { company: { $regex: search, $options: 'i' } },
    ];
  }

  const [jobs, total] = await Promise.all([
    Job.find(filter)
      .select('-hrId')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Job.countDocuments(filter),
  ]);

  res.json(paginatedResponse(jobs, total, page, limit, 'Public jobs fetched'));
}

export async function getPublicJobById(req: Request, res: Response) {
  const job = await Job.findOne({ _id: req.params.id, status: 'published' }).select('-hrId');
  if (!job) throw new ApiError(404, 'Job not found');
  res.json(successResponse(job, 'Job fetched'));
}
