import { Response } from 'express';
import path from 'path';
import Candidate from '../models/Candidate';
import Job from '../models/Job';
import Application from '../models/Application';
import { AuthRequest } from '../middleware/auth';
import { ApiError, successResponse, paginatedResponse } from '../utils/responseHelper';
import { parseCsvCandidates } from '../services/csvParserService';
import { extractTextFromPdf } from '../services/pdfParserService';

export async function uploadCandidates(req: AuthRequest, res: Response) {
  const { jobId } = req.body;
  if (!req.file) throw new ApiError(400, 'No file uploaded');

  const job = await Job.findOne({ _id: jobId, hrId: req.user!.id });
  if (!job) throw new ApiError(404, 'Job not found');

  const ext = path.extname(req.file.originalname).toLowerCase();
  let candidates: any[] = [];

  if (ext === '.csv') {
    candidates = await parseCsvCandidates(req.file.path);
  } else if (ext === '.json') {
    const fs = await import('fs/promises');
    const raw = await fs.readFile(req.file.path, 'utf-8');
    candidates = JSON.parse(raw);
  } else {
    throw new ApiError(400, 'Only CSV and JSON files are supported for bulk upload');
  }

  const docs = candidates.map((c: any) => ({
    jobId,
    hrId: req.user!.id,
    name: c.name || c.Name || 'Unknown',
    email: c.email || c.Email || '',
    phone: c.phone || c.Phone,
    skills: Array.isArray(c.skills) ? c.skills : (c.skills || '').split(',').map((s: string) => s.trim()).filter(Boolean),
    experienceYears: Number(c.experienceYears || c.experience_years || 0),
    education: c.education || c.Education,
    currentRole: c.currentRole || c.current_role || c.title,
    location: c.location || c.Location,
    resumeText: c.resumeText || c.Resume_str || c.resume_text || '',
    cvSource: 'csv' as const,
    rawData: c,
  }));

  // Upsert to avoid duplicates
  const results = await Promise.allSettled(
    docs.map((d) =>
      Candidate.findOneAndUpdate(
        { email: d.email, jobId: d.jobId },
        d,
        { upsert: true, new: true, setDefaultsOnInsert: true }
      )
    )
  );

  const saved = results.filter((r) => r.status === 'fulfilled').length;
  res.status(201).json(successResponse({ saved, total: docs.length }, `${saved} candidates imported`, 201));
}

export async function uploadResume(req: AuthRequest, res: Response) {
  const { jobId, name, email, phone } = req.body;
  if (!req.file) throw new ApiError(400, 'No file uploaded');

  const job = await Job.findOne({ _id: jobId, hrId: req.user!.id });
  if (!job) throw new ApiError(404, 'Job not found');

  let resumeText = '';
  const ext = path.extname(req.file.originalname).toLowerCase();
  if (ext === '.pdf') {
    resumeText = await extractTextFromPdf(req.file.path);
  }

  const cvUrl = `/uploads/${req.file.filename}`;

  const candidate = await Candidate.findOneAndUpdate(
    { email, jobId },
    { jobId, hrId: req.user!.id, name, email, phone, resumeText, cvUrl, cvSource: 'upload' },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  res.status(201).json(successResponse(candidate, 'Resume uploaded', 201));
}

export async function getCandidates(req: AuthRequest, res: Response) {
  const { jobId } = req.query;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;

  if (!jobId) throw new ApiError(400, 'jobId is required');

  const job = await Job.findOne({ _id: jobId, hrId: req.user!.id });
  if (!job) throw new ApiError(404, 'Job not found');

  const [candidates, total] = await Promise.all([
    Candidate.find({ jobId, hrId: req.user!.id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Candidate.countDocuments({ jobId, hrId: req.user!.id }),
  ]);

  res.json(paginatedResponse(candidates, total, page, limit, 'Candidates fetched'));
}

export async function deleteCandidate(req: AuthRequest, res: Response) {
  const candidate = await Candidate.findOneAndDelete({ _id: req.params.id, hrId: req.user!.id });
  if (!candidate) throw new ApiError(404, 'Candidate not found');
  res.json(successResponse(null, 'Candidate deleted'));
}

// Public: apply to a job
export async function publicApply(req: AuthRequest, res: Response) {
  const { jobId } = req.params;
  const { candidateName, candidateEmail, candidatePhone, coverLetter } = req.body;

  if (!req.file) throw new ApiError(400, 'CV file is required');

  const job = await Job.findOne({ _id: jobId, status: 'published' });
  if (!job) throw new ApiError(404, 'Job not found or no longer accepting applications');

  const existing = await Application.findOne({ jobId, candidateEmail });
  if (existing) throw new ApiError(409, 'You have already applied for this job');

  const cvUrl = `/uploads/${req.file.filename}`;

  const application = await Application.create({
    jobId,
    hrId: job.hrId,
    candidateName,
    candidateEmail,
    candidatePhone,
    coverLetter,
    cvUrl,
    cvFileName: req.file.originalname,
  });

  // Also add to candidates pool for AI screening
  await Candidate.findOneAndUpdate(
    { email: candidateEmail, jobId },
    {
      jobId,
      hrId: job.hrId,
      name: candidateName,
      email: candidateEmail,
      phone: candidatePhone,
      cvUrl,
      cvSource: 'public_apply',
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await Job.findByIdAndUpdate(jobId, { $inc: { applicantCount: 1 } });

  res.status(201).json(
    successResponse(
      { applicationId: application._id },
      'Application submitted successfully! We will review your CV and get back to you.',
      201
    )
  );
}

export async function getApplications(req: AuthRequest, res: Response) {
  const { jobId } = req.query;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;

  const filter: Record<string, any> = { hrId: req.user!.id };
  if (jobId) filter.jobId = jobId;

  const [applications, total] = await Promise.all([
    Application.find(filter)
      .populate('jobId', 'title company')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Application.countDocuments(filter),
  ]);

  res.json(paginatedResponse(applications, total, page, limit, 'Applications fetched'));
}

export async function updateApplicationStatus(req: AuthRequest, res: Response) {
  const { status, notes } = req.body;
  const app = await Application.findOneAndUpdate(
    { _id: req.params.id, hrId: req.user!.id },
    { status, notes },
    { new: true }
  );
  if (!app) throw new ApiError(404, 'Application not found');
  res.json(successResponse(app, 'Application status updated'));
}
