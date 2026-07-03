import { Response } from 'express';
import Job from '../models/Job';
import Candidate from '../models/Candidate';
import ScreeningResult from '../models/ScreeningResult';
import Subscription from '../models/Subscription';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';
import { ApiError, successResponse } from '../utils/responseHelper';
import { screenCandidatesWithGemini } from '../services/geminiService';

export async function triggerScreening(req: AuthRequest, res: Response) {
  const { jobId } = req.params;

  const job = await Job.findOne({ _id: jobId, hrId: req.user!.id });
  if (!job) throw new ApiError(404, 'Job not found');

  const candidates = await Candidate.find({ jobId, hrId: req.user!.id });
  if (candidates.length === 0) throw new ApiError(400, 'No candidates found for this job');

  // Check screening limit
  const user = await User.findById(req.user!.id);
  const sub = await Subscription.findById(user?.subscriptionId);
  if (sub) {
    const usedScreenings = await ScreeningResult.countDocuments({ hrId: req.user!.id });
    if (usedScreenings >= sub.screeningLimit) {
      throw new ApiError(403, `Screening limit reached (${sub.screeningLimit}). Please upgrade your plan.`);
    }
  }

  // Create a processing record immediately
  const result = await ScreeningResult.create({
    jobId,
    hrId: req.user!.id,
    totalCandidates: candidates.length,
    status: 'processing',
  });

  // Run screening async
  screenCandidatesWithGemini(job, candidates, result._id as string).catch(console.error);

  res.json(
    successResponse(
      { resultId: result._id, totalCandidates: candidates.length },
      'Screening started. Results will be ready shortly.'
    )
  );
}

export async function getScreeningResults(req: AuthRequest, res: Response) {
  const { jobId } = req.params;

  const job = await Job.findOne({ _id: jobId, hrId: req.user!.id });
  if (!job) throw new ApiError(404, 'Job not found');

  const result = await ScreeningResult.findOne({ jobId, hrId: req.user!.id })
    .sort({ createdAt: -1 });

  if (!result) throw new ApiError(404, 'No screening results found. Run screening first.');

  res.json(successResponse({ job, result }, 'Screening results fetched'));
}

export async function getScreeningStatus(req: AuthRequest, res: Response) {
  const result = await ScreeningResult.findOne({
    _id: req.params.resultId,
    hrId: req.user!.id,
  });
  if (!result) throw new ApiError(404, 'Screening result not found');

  res.json(
    successResponse(
      { status: result.status, totalCandidates: result.totalCandidates, error: result.error },
      'Status fetched'
    )
  );
}
