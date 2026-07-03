import mongoose, { Document, Schema } from 'mongoose';

export interface ICandidate extends Document {
  jobId: mongoose.Types.ObjectId;
  hrId: mongoose.Types.ObjectId;
  name: string;
  email: string;
  phone?: string;
  resumeText?: string;
  cvUrl?: string;
  cvSource: 'upload' | 'csv' | 'json' | 'public_apply';
  skills: string[];
  experienceYears?: number;
  education?: string;
  currentRole?: string;
  location?: string;
  rawData?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const CandidateSchema = new Schema<ICandidate>(
  {
    jobId: { type: Schema.Types.ObjectId, ref: 'Job', required: true },
    hrId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String },
    resumeText: { type: String },
    cvUrl: { type: String },
    cvSource: {
      type: String,
      enum: ['upload', 'csv', 'json', 'public_apply'],
      default: 'upload',
    },
    skills: [{ type: String }],
    experienceYears: { type: Number },
    education: { type: String },
    currentRole: { type: String },
    location: { type: String },
    rawData: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

CandidateSchema.index({ jobId: 1 });
CandidateSchema.index({ hrId: 1 });
CandidateSchema.index({ email: 1, jobId: 1 }, { unique: true });

export default mongoose.model<ICandidate>('Candidate', CandidateSchema);
